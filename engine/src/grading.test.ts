import { isNumberCorrect, isOrderCorrect } from "./grading";

describe("isNumberCorrect", () => {
  it("accepts a value inside an absolute tolerance on either side", () => {
    expect(isNumberCorrect(11024, 11025, { absolute: 1 })).toBe(true);
    expect(isNumberCorrect(11026, 11025, { absolute: 1 })).toBe(true);
  });

  it("rejects a value just outside an absolute tolerance", () => {
    expect(isNumberCorrect(11023, 11025, { absolute: 1 })).toBe(false);
  });

  it("scales a relative tolerance with the expected value", () => {
    expect(isNumberCorrect(11080, 11025, { relative: 0.005 })).toBe(true);
    expect(isNumberCorrect(11090, 11025, { relative: 0.005 })).toBe(false);
  });

  it("handles a negative expected value with a relative tolerance", () => {
    expect(isNumberCorrect(-101, -100, { relative: 0.01 })).toBe(true);
  });

  it("ignores float noise", () => {
    expect(isNumberCorrect(0.1 + 0.2, 0.3, { absolute: 1e-12 })).toBe(true);
  });

  it("rejects a value that is not a number", () => {
    expect(isNumberCorrect(Number.NaN, 0, { absolute: 1 })).toBe(false);
  });
});

describe("isOrderCorrect", () => {
  it("accepts the correct order", () => {
    expect(isOrderCorrect(["a", "b", "c"], ["a", "b", "c"])).toBe(true);
  });

  it("rejects two swapped steps", () => {
    expect(isOrderCorrect(["a", "c", "b"], ["a", "b", "c"])).toBe(false);
  });

  it("rejects a list with a missing step", () => {
    expect(isOrderCorrect(["a", "b"], ["a", "b", "c"])).toBe(false);
  });
});
