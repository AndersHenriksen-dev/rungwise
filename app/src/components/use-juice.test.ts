import { shakePath, slowStart } from "./use-juice";

describe("shakePath", () => {
  it("kicks straight down first and ends at rest", () => {
    const path = shakePath(() => 0.5);
    expect(path[0]).toEqual({ x: 0, y: 1 });
    expect(path.at(-1)).toEqual({ x: 0, y: 0 });
  });

  it("swings side to side and dies down", () => {
    const swings = shakePath(() => 0.99).slice(1, -1);
    swings.forEach((step, index) => {
      expect(Math.sign(step.x)).toBe(index % 2 === 0 ? -1 : 1);
      if (index > 0) expect(Math.abs(step.x)).toBeLessThan(Math.abs(swings[index - 1]?.x ?? 0));
    });
  });

  it("differs from one hit to the next", () => {
    expect(shakePath(() => 0.1)).not.toEqual(shakePath(() => 0.9));
  });
});

describe("slowStart", () => {
  it("runs at half speed at first, then catches up to finish on time", () => {
    expect(slowStart(0)).toBe(0);
    expect(slowStart(0.1)).toBeCloseTo(0.05);
    expect(slowStart(1)).toBeCloseTo(1);
  });

  it("never runs backwards", () => {
    const samples = Array.from({ length: 101 }, (_, index) => slowStart(index / 100));
    samples.slice(1).forEach((value, index) => {
      expect(value).toBeGreaterThan(samples[index] ?? 0);
    });
  });
});
