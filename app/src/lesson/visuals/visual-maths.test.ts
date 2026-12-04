import { discountSteps, gridStep, growthPaths, recoveryGain, shortAmount } from "./visual-maths";

describe("recoveryGain", () => {
  it("needs more gain than the loss it undoes", () => {
    expect(recoveryGain(0.3)).toBeCloseTo(0.428571, 6);
    expect(recoveryGain(0.5)).toBeCloseTo(1, 10);
    expect(recoveryGain(0.8)).toBeCloseTo(4, 10);
  });
});

describe("growthPaths", () => {
  it("matches the compound interest lesson's worked example", () => {
    const { compound, simple } = growthPaths(10_000, 0.05, 2);
    expect(compound[1]).toBeCloseTo(10_500, 6);
    expect(compound[2]).toBeCloseTo(11_025, 6);
    expect(simple[2]).toBeCloseTo(11_000, 6);
  });
});

describe("discountSteps", () => {
  it("runs from today's value up to the amount", () => {
    const steps = discountSteps(10_000, 0.06, 8);
    expect(steps).toHaveLength(9);
    expect(steps[0]).toBeCloseTo(6274.12, 2);
    expect(steps[8]).toBe(10_000);
  });
});

describe("gridStep and shortAmount", () => {
  it("picks round gridlines and writes them short", () => {
    expect(gridStep(46_000)).toBe(20_000);
    expect(gridStep(23_000)).toBe(10_000);
    expect(shortAmount(40_000)).toBe("40k");
    expect(shortAmount(2_500_000)).toBe("2.5m");
    expect(shortAmount(0)).toBe("0");
  });
});
