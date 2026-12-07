import {
  axisAmount,
  discountSteps,
  gridStep,
  growthPaths,
  matrixQuadrant,
  recoveryGain,
  shortAmount,
  tickIndexes,
} from "./visual-maths";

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

describe("matrixQuadrant", () => {
  it("counts quadrants in reading order, with the midline going up and right", () => {
    expect([
      matrixQuadrant(0.2, 0.8),
      matrixQuadrant(0.8, 0.8),
      matrixQuadrant(0.2, 0.2),
      matrixQuadrant(0.8, 0.2),
    ]).toEqual([0, 1, 2, 3]);
    expect(matrixQuadrant(0.5, 0.5)).toBe(1);
  });
});

describe("tickIndexes", () => {
  it("shows every label when they fit", () => {
    expect(tickIndexes(4, 8)).toEqual([0, 1, 2, 3]);
  });

  it("keeps the first and last and spaces the rest when they do not", () => {
    expect(tickIndexes(12, 6)).toEqual([0, 3, 6, 11]);
    expect(tickIndexes(12, 7)).toEqual([0, 2, 4, 6, 8, 11]);
    expect(tickIndexes(13, 4)).toEqual([0, 4, 8, 12]);
  });
});

describe("axisAmount", () => {
  it("writes shares as percent and amounts short, keeping the sign", () => {
    expect(axisAmount(0.25, "pct")).toBe("25%");
    expect(axisAmount(40_000, "kr")).toBe("40k");
    expect(axisAmount(-2_000, "kr")).toBe("-2k");
  });
});
