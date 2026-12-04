import cases from "../../schema/fixtures/expression-cases.json";
import { ExpressionError } from "./expression";
import { drawParam, drawValues, formatValue, renderText } from "./template";

/** A fixed sequence of "random" numbers, repeated, so draws are predictable. */
function sequence(...numbers: number[]) {
  let index = 0;
  return () => numbers[index++ % numbers.length] ?? 0;
}

describe("renderText, against the Python reference fixture", () => {
  it.each(cases.renders)("$template with $values", (entry) => {
    expect(renderText(entry.template, entry.values as Record<string, number>)).toBe(entry.expected);
  });
});

describe("renderText", () => {
  it("refuses unknown names, unknown formats and stray braces", () => {
    expect(() => renderText("{y}", { x: 1 })).toThrow(ExpressionError);
    expect(() => renderText("{x:eur}", { x: 1 })).toThrow(ExpressionError);
    expect(() => renderText("{X}", { X: 1 })).toThrow(ExpressionError);
  });
});

describe("formatValue", () => {
  it("rounds kr half away from zero", () => {
    expect(formatValue(2.5, "kr")).toBe("3 kr");
    expect(formatValue(-2.5, "kr")).toBe("-3 kr");
  });
});

describe("drawParam", () => {
  it("draws every step of a range, both ends included", () => {
    const range = { min: 0.1, max: 0.3, step: 0.1 };
    expect([0, 0.4, 0.99].map((value) => drawParam(range, sequence(value)))).toEqual([0.1, 0.2, 0.3]);
  });

  it("picks from a list of values", () => {
    expect(drawParam({ values: [3, 5, 7] }, sequence(0.5))).toBe(5);
  });
});

describe("drawValues", () => {
  it("computes derived values in order from the drawn parameters", () => {
    const values = drawValues(
      { pv: { min: 10000, max: 10000, step: 5000 }, r: { values: [0.05] }, n: { min: 10, max: 10, step: 1 } },
      { fv: "pv * (1 + r) ** n", gain: "fv - pv" },
      sequence(0),
    );
    expect(values.fv).toBeCloseTo(16288.946, 3);
    expect(values.gain).toBeCloseTo(6288.946, 3);
  });
});
