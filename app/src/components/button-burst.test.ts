import { CRACK_STAGES, crackStages, makeShards } from "./button-burst";

const size = { width: 360, height: 56 };
const tap = { x: 250, y: 30 };

/** A fixed, repeatable source of numbers in [0, 1). */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function ends(path: string): { x: number; y: number }[] {
  return [...path.matchAll(/L(-?[\d.]+) (-?[\d.]+)/g)].map((match) => ({ x: Number(match[1]), y: Number(match[2]) }));
}

describe("crackStages", () => {
  it("draws every stage, starting at the tap", () => {
    const stages = crackStages(tap, size, seeded(7));
    expect(stages).toHaveLength(CRACK_STAGES);
    for (const stage of stages) expect(stage.length).toBeGreaterThan(0);
    expect(stages[0]).toContain(`M${tap.x.toFixed(1)} ${tap.y.toFixed(1)}`);
  });

  it("reaches both ends of the button, wherever the tap is", () => {
    for (const where of [tap, { x: 20, y: 10 }, { x: 180, y: 28 }]) {
      const points = crackStages(where, size, seeded(3)).flatMap(ends);
      expect(Math.min(...points.map((point) => point.x))).toBeLessThan(10);
      expect(Math.max(...points.map((point) => point.x))).toBeGreaterThan(size.width - 10);
    }
  });
});

describe("makeShards", () => {
  it("throws every shard away from the tap and upwards", () => {
    for (const shard of makeShards(tap, size, seeded(11))) {
      expect(shard.dy).toBeLessThan(0);
      if (Math.abs(shard.x - tap.x) > 30) expect(Math.sign(shard.dx)).toBe(Math.sign(shard.x - tap.x));
    }
  });
});
