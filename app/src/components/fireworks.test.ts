import { planShow, sparkAt } from "./fireworks";

function seeded(seed = 3): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

describe("planShow", () => {
  it("spreads its shells over the top of the screen without stacking them", () => {
    const shells = planShow(["#ff0000", "#00ff00"], seeded());
    expect(shells).toHaveLength(4);
    const xs = shells.map((shell) => shell.x).sort((a, b) => a - b);
    for (let index = 1; index < xs.length; index++) {
      expect((xs[index] ?? 0) - (xs[index - 1] ?? 0)).toBeGreaterThan(0.05);
    }
    expect(shells.every((shell) => shell.y < 0.4)).toBe(true);
  });

  it("goes up one shell after another", () => {
    const delays = planShow(["#ff0000"], seeded()).map((shell) => shell.delayMs);
    expect([...delays].sort((a, b) => a - b)).toEqual(delays);
  });
});

describe("sparkAt", () => {
  it("stays at the burst point until the rocket arrives, then flies out and falls", () => {
    const [shell] = planShow(["#ff0000"], seeded());
    const spark = shell?.sparks[0];
    if (spark === undefined) throw new Error("no spark");
    expect(sparkAt(spark, 0.1)).toEqual({ x: 0, y: 0 });
    const end = sparkAt(spark, 1);
    expect(Math.hypot(end.x, end.y)).toBeGreaterThan(20);
  });
});
