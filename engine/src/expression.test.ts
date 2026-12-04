import cases from "../../schema/fixtures/expression-cases.json";
import { ExpressionError, evaluate, parseExpression, roundHalfAway } from "./expression";

// Engines may differ in the last bit of pow and log, so numbers agree to a relative 1e-12.
const RELATIVE_TOLERANCE = 1e-12;

describe("evaluate, against the Python reference fixture", () => {
  it.each(cases.expressions.filter((entry) => entry.expected !== null))("$expression", (entry) => {
    const value = evaluate(entry.expression, entry.variables as Record<string, number>);
    const expected = entry.expected ?? Number.NaN;
    expect(Math.abs(value - expected)).toBeLessThanOrEqual(RELATIVE_TOLERANCE * Math.max(1, Math.abs(expected)));
  });

  it.each(cases.expressions.filter((entry) => entry.expected === null))("$expression has no value", (entry) => {
    expect(() => evaluate(entry.expression, entry.variables as Record<string, number>)).toThrow(ExpressionError);
  });

  it.each(cases.rejected)("$expression is refused at parse time", (entry) => {
    expect(() => parseExpression(entry.expression)).toThrow(ExpressionError);
  });
});

describe("parseExpression", () => {
  it("allows the unary minus forms that both languages read the same way", () => {
    for (const source of ["(-x) ** 2", "-(x ** 2)", "2 ** -x", "- -x", "-x * 2"]) {
      expect(() => parseExpression(source)).not.toThrow();
    }
  });

  it("refuses a unary minus as the base of a power anywhere", () => {
    for (const source of ["2 ** -x ** 2", "- -x ** 2", "-(x) ** 2 + 1"]) {
      expect(() => parseExpression(source)).toThrow(ExpressionError);
    }
  });

  it("reads ** as right associative and binding tighter than unary minus on its right", () => {
    expect(evaluate("2 ** 3 ** 2", {})).toBe(512);
    expect(evaluate("2 ** -1", {})).toBe(0.5);
  });
});

describe("evaluate", () => {
  it("refuses an overflow even when later steps would make it finite", () => {
    expect(() => evaluate("1 / 10 ** 400", {})).toThrow(ExpressionError);
  });

  it("checks the number of arguments", () => {
    expect(() => evaluate("sqrt(1, 2)", {})).toThrow(ExpressionError);
    expect(() => evaluate("min()", {})).toThrow(ExpressionError);
  });

  it("does not read names off the object prototype", () => {
    expect(() => evaluate("constructor + 1", {})).toThrow(ExpressionError);
  });
});

describe("roundHalfAway", () => {
  it("rounds halves away from zero on both sides", () => {
    expect(roundHalfAway(2.5)).toBe(3);
    expect(roundHalfAway(-2.5)).toBe(-3);
    expect(roundHalfAway(1.005, 2)).toBe(1.01);
  });

  it("refuses a fractional number of digits", () => {
    expect(() => roundHalfAway(1, 0.5)).toThrow(ExpressionError);
  });
});
