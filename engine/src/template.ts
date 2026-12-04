import { ExpressionError, evaluate, roundHalfAway } from "./expression";

/** A parameter drawn as `min + k * step` for a whole `k` chosen uniformly. */
export type RangeParam = { readonly min: number; readonly max: number; readonly step: number };
/** A parameter drawn uniformly from a list. */
export type ValuesParam = { readonly values: readonly number[] };
export type TemplateParam = RangeParam | ValuesParam;

/** A source of uniform numbers in [0, 1), such as `Math.random`. Passed in so tests and replays are repeatable. */
export type Random = () => number;

/** Slack on the number of steps in a range, so (0.3 - 0.1) / 0.1 = 1.9999999999999998 still counts as 2. */
const STEP_COUNT_SLACK = 1e-9;

const PLACEHOLDER = /\{([a-z][a-z0-9_]*)(?::([a-z0-9]+))?\}/g;

/** Decimals in a step as Python's repr writes it; exponent notation counts as 0, as in the reference. */
function decimalsOf(step: number): number {
  const text = String(step);
  return text.includes(".") && !/e/i.test(text) ? (text.split(".")[1] ?? "").length : 0;
}

function uniformIndex(count: number, random: Random): number {
  return Math.min(Math.floor(random() * count), count - 1);
}

/** Draw one parameter value. */
export function drawParam(param: TemplateParam, random: Random): number {
  if ("values" in param) {
    const value = param.values[uniformIndex(param.values.length, random)];
    if (value === undefined) {
      throw new ExpressionError("a values parameter needs at least one value");
    }
    return value;
  }
  const steps = Math.floor((param.max - param.min) / param.step + STEP_COUNT_SLACK);
  const value = param.min + uniformIndex(steps + 1, random) * param.step;
  return Number(value.toFixed(decimalsOf(param.step)));
}

/** Draw every parameter, then compute the derived values in the order they are written. */
export function drawValues(
  params: Readonly<Record<string, TemplateParam>> | undefined,
  derived: Readonly<Record<string, string>> | undefined,
  random: Random,
): Record<string, number> {
  const values: Record<string, number> = {};
  for (const [name, param] of Object.entries(params ?? {})) {
    values[name] = drawParam(param, random);
  }
  for (const [name, expression] of Object.entries(derived ?? {})) {
    values[name] = evaluate(expression, values);
  }
  return values;
}

/** Round half away from zero, then write with comma thousands separators and exactly `decimals` decimals. */
function grouped(value: number, decimals: number): string {
  const [whole = "", fraction] = Math.abs(roundHalfAway(value, decimals)).toFixed(decimals).split(".");
  const sign = roundHalfAway(value, decimals) < 0 ? "-" : "";
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction === undefined ? `${sign}${withCommas}` : `${sign}${withCommas}.${fraction}`;
}

/** Like `grouped`, then drop trailing zeros and a bare decimal point. */
function trimmed(value: number, maxDecimals: number): string {
  const text = grouped(value, maxDecimals);
  return text.includes(".") ? text.replace(/0+$/, "").replace(/\.$/, "") : text;
}

/** Show a number the way a placeholder format asks for (docs/content-format.md). */
export function formatValue(value: number, format: string | undefined): string {
  switch (format) {
    case undefined:
      return trimmed(value, 2);
    case "kr":
      return `${grouped(value, 0)} kr`;
    case "int":
      return grouped(value, 0);
    case "pct":
      return `${trimmed(value * 100, 2)}%`;
    case "pct1":
    case "pct2":
      return `${grouped(value * 100, Number(format.slice(-1)))}%`;
    case "d1":
    case "d2":
    case "d3":
    case "d4":
      return grouped(value, Number(format.slice(-1)));
    default:
      throw new ExpressionError(`unknown placeholder format ${JSON.stringify(format)}`);
  }
}

/**
 * Replace every `{name}` or `{name:format}` placeholder in a template's text.
 *
 * @throws ExpressionError On an unknown name or format, or a stray brace left after replacing.
 */
export function renderText(template: string, values: Readonly<Record<string, number>>): string {
  const rendered = template.replace(PLACEHOLDER, (_, name: string, format: string | undefined) => {
    const value = Object.hasOwn(values, name) ? values[name] : undefined;
    if (value === undefined) {
      throw new ExpressionError(`unknown placeholder {${name}}`);
    }
    return formatValue(value, format);
  });
  if (rendered.includes("{") || rendered.includes("}")) {
    throw new ExpressionError(`stray brace in ${JSON.stringify(template)}`);
  }
  return rendered;
}
