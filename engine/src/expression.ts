/**
 * Evaluate the arithmetic in question templates, the same way the Python checker in `src/app/lib/content/` does.
 *
 * The grammar is the subset that Python and JavaScript read identically (docs/content/format.md): numbers, names,
 * `+ - * /`, `**` (right associative), parentheses, unary minus, and a fixed list of functions. Anything else fails at
 * parse time, and an expression with no finite real value fails at evaluation. The cases in
 * `schema/fixtures/expression-cases.json`, written by the Python reference, are the test of agreement.
 */

/** An expression outside the shared grammar, or one with no finite value for the given inputs. */
export class ExpressionError extends Error {
  override name = "ExpressionError";
}

/** The relative nudge that absorbs binary noise before rounding, such as 1.005 * 100 = 100.49999999999999. */
const ROUND_NUDGE = 1e-12;

/**
 * Round half away from zero to `digits` decimals (negative digits round to tens, hundreds, ...). Unlike Python's
 * `round` (half to even) and JavaScript's `Math.round` (half up, so -2.5 becomes -2).
 */
export function roundHalfAway(value: number, digits = 0): number {
  if (!Number.isInteger(digits)) {
    throw new ExpressionError(`round() needs a whole number of digits, got ${digits}`);
  }
  const scale = 10 ** digits;
  const shifted = Math.abs(value) * scale * (1 + ROUND_NUDGE);
  const magnitude = Math.floor(shifted + 0.5) / scale;
  return value < 0 || Object.is(value, -0) ? -magnitude : magnitude;
}

type Arity = { readonly min: number; readonly max: number };
type MathFunction = { readonly arity: Arity; readonly apply: (args: readonly number[]) => number };

const one = (apply: (x: number) => number): MathFunction => ({
  arity: { min: 1, max: 1 },
  apply: ([x = Number.NaN]) => apply(x),
});
const many = (apply: (...xs: number[]) => number): MathFunction => ({
  arity: { min: 1, max: Number.POSITIVE_INFINITY },
  apply: (args) => apply(...args),
});

/** The functions an expression may call, the same list as the Python reference. */
const FUNCTIONS: ReadonlyMap<string, MathFunction> = new Map([
  ["ln", one(Math.log)],
  ["log10", one(Math.log10)],
  ["exp", one(Math.exp)],
  ["sqrt", one(Math.sqrt)],
  ["abs", one(Math.abs)],
  ["min", many(Math.min)],
  ["max", many(Math.max)],
  ["floor", one(Math.floor)],
  ["ceil", one(Math.ceil)],
  ["round", { arity: { min: 1, max: 2 }, apply: ([x = Number.NaN, digits = 0]) => roundHalfAway(x, digits) }],
]);

/** Python constants that would be names here; refused so the two sides agree. */
const RESERVED_NAMES = new Set(["True", "False", "None"]);

/** A parsed expression. */
export type Expression =
  | { readonly kind: "number"; readonly value: number }
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "negate"; readonly operand: Expression }
  | {
      readonly kind: "binary";
      readonly operator: "+" | "-" | "*" | "/" | "**";
      readonly left: Expression;
      readonly right: Expression;
    }
  | { readonly kind: "call"; readonly name: string; readonly args: readonly Expression[] };

type Token = { readonly kind: "number" | "name" | "operator"; readonly text: string };

const TOKEN =
  /\s*(?:(\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(\*\*|[-+*/(),]))/y;

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  TOKEN.lastIndex = 0;
  while (source.slice(TOKEN.lastIndex).trim() !== "") {
    const start = TOKEN.lastIndex;
    const match = TOKEN.exec(source);
    if (!match) {
      throw new ExpressionError(`cannot parse ${JSON.stringify(source)} at position ${start}`);
    }
    const [, number, name, operator] = match;
    if (number !== undefined) {
      tokens.push({ kind: "number", text: number });
    } else if (name !== undefined) {
      tokens.push({ kind: "name", text: name });
    } else if (operator !== undefined) {
      tokens.push({ kind: "operator", text: operator });
    }
  }
  return tokens;
}

/** Recursive descent over Python's precedence: sum, product, unary minus, power (right associative), primary. */
class Parser {
  private index = 0;

  constructor(
    private readonly tokens: readonly Token[],
    private readonly source: string,
  ) {}

  parse(): Expression {
    const expression = this.sum();
    const extra = this.peek();
    if (extra) {
      this.fail(`unexpected ${JSON.stringify(extra.text)}`);
    }
    return expression;
  }

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  private accept(text: string): boolean {
    if (this.peek()?.kind === "operator" && this.peek()?.text === text) {
      this.index += 1;
      return true;
    }
    return false;
  }

  private fail(reason: string): never {
    throw new ExpressionError(`cannot parse ${JSON.stringify(this.source)}: ${reason}`);
  }

  private sum(): Expression {
    let left = this.product();
    for (;;) {
      const operator = this.accept("+") ? "+" : this.accept("-") ? "-" : undefined;
      if (!operator) {
        return left;
      }
      left = { kind: "binary", operator, left, right: this.product() };
    }
  }

  private product(): Expression {
    let left = this.unary();
    for (;;) {
      const operator = this.accept("*") ? "*" : this.accept("/") ? "/" : undefined;
      if (!operator) {
        return left;
      }
      if (this.peek()?.text === "/") {
        this.fail("// is not allowed");
      }
      left = { kind: "binary", operator, left, right: this.unary() };
    }
  }

  private unary(): Expression {
    if (!this.accept("-")) {
      return this.power();
    }
    // Python reads -x ** y as -(x ** y) and JavaScript refuses it, so the grammar refuses it too.
    const startsWithPrimary = this.peek()?.text !== "-";
    const operand = this.unary();
    if (startsWithPrimary && operand.kind === "binary" && operand.operator === "**" && !this.wrapped.has(operand)) {
      this.fail("write (-x) ** y or -(x ** y), not -x ** y");
    }
    return { kind: "negate", operand };
  }

  /** Power nodes that came from inside parentheses, so -(x ** 2) is told apart from -x ** 2. */
  private readonly wrapped = new WeakSet<Expression>();

  private power(): Expression {
    const base = this.primary();
    return this.accept("**") ? { kind: "binary", operator: "**", left: base, right: this.unary() } : base;
  }

  private primary(): Expression {
    const token = this.peek();
    if (!token) {
      return this.fail("unexpected end");
    }
    this.index += 1;
    if (token.kind === "number") {
      return { kind: "number", value: Number(token.text) };
    }
    if (token.kind === "name") {
      if (RESERVED_NAMES.has(token.text)) {
        this.fail(`${token.text} is not allowed`);
      }
      return this.accept("(") ? this.call(token.text) : { kind: "name", name: token.text };
    }
    if (token.text === "(") {
      const inner = this.sum();
      if (!this.accept(")")) {
        this.fail("missing )");
      }
      this.wrapped.add(inner);
      return inner;
    }
    return this.fail(`unexpected ${JSON.stringify(token.text)}`);
  }

  private call(name: string): Expression {
    if (!FUNCTIONS.has(name)) {
      this.fail(`unknown function ${name}`);
    }
    const args: Expression[] = [];
    if (!this.accept(")")) {
      do {
        args.push(this.sum());
      } while (this.accept(","));
      if (!this.accept(")")) {
        this.fail("missing ) after arguments");
      }
    }
    return { kind: "call", name, args };
  }
}

/** Parse an expression, refusing anything outside the shared grammar. */
export function parseExpression(source: string): Expression {
  return new Parser(tokenize(source), source).parse();
}

function finite(value: number, source: string): number {
  if (!Number.isFinite(value)) {
    throw new ExpressionError(`${JSON.stringify(source)} has no finite real value here`);
  }
  return value;
}

function evaluateNode(node: Expression, variables: Readonly<Record<string, number>>, source: string): number {
  switch (node.kind) {
    case "number":
      return node.value;
    case "name": {
      const value = Object.hasOwn(variables, node.name) ? variables[node.name] : undefined;
      if (value === undefined) {
        throw new ExpressionError(`unknown name ${JSON.stringify(node.name)}`);
      }
      return value;
    }
    case "negate":
      return -evaluateNode(node.operand, variables, source);
    case "binary": {
      const left = evaluateNode(node.left, variables, source);
      const right = evaluateNode(node.right, variables, source);
      if (node.operator === "/" && right === 0) {
        throw new ExpressionError(`${JSON.stringify(source)} divides by zero`);
      }
      const results = {
        "+": left + right,
        "-": left - right,
        "*": left * right,
        "/": left / right,
        "**": left ** right,
      };
      // Every step must stay finite: Python raises on overflow, where JavaScript would carry Infinity onwards.
      return finite(results[node.operator], source);
    }
    case "call": {
      const fn = FUNCTIONS.get(node.name);
      if (!fn || node.args.length < fn.arity.min || node.args.length > fn.arity.max) {
        throw new ExpressionError(`wrong number of arguments to ${node.name} in ${JSON.stringify(source)}`);
      }
      return finite(fn.apply(node.args.map((arg) => evaluateNode(arg, variables, source))), source);
    }
  }
}

/**
 * Evaluate an expression over named numbers.
 *
 * @throws ExpressionError When the expression is outside the grammar, reads an unknown name, divides by zero, or has no
 *   finite real value (a log of a negative number, a negative base to a fractional power, an overflow).
 */
export function evaluate(source: string, variables: Readonly<Record<string, number>>): number {
  return finite(evaluateNode(parseExpression(source), variables, source), source);
}
