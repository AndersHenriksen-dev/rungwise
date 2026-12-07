import { speedLinesPath, starburstPath } from "./impact-frame";

const centre = { x: 100, y: 200 };

describe("speedLinesPath", () => {
  it("draws one closed wedge per line", () => {
    const path = speedLinesPath(centre, 300, () => 0.5);
    expect(path.match(/M/g)).toHaveLength(44);
    expect(path.match(/Z/g)).toHaveLength(44);
    expect(path).not.toContain("NaN");
  });

  it("changes with the random source, so the two frames differ", () => {
    expect(speedLinesPath(centre, 300, () => 0.1)).not.toBe(speedLinesPath(centre, 300, () => 0.8));
  });
});

describe("starburstPath", () => {
  it("is one closed shape with a point and a notch per spike", () => {
    const path = starburstPath(centre, 120, () => 0.5);
    expect(path.startsWith("M")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
    expect(path.split("L")).toHaveLength(36);
  });
});
