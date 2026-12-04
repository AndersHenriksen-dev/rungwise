import { shuffleStable } from "./shuffle";

describe("shuffleStable", () => {
  const steps = ["a", "b", "c", "d"];

  it("gives the same order for the same seed", () => {
    expect(shuffleStable(steps, "q1")).toEqual(shuffleStable(steps, "q1"));
  });

  it("keeps every item exactly once", () => {
    expect([...shuffleStable(steps, "q2")].sort()).toEqual(steps);
  });

  it("never returns the original order", () => {
    for (let seed = 0; seed < 200; seed += 1) {
      expect(shuffleStable(steps, `seed-${seed}`)).not.toEqual(steps);
    }
  });
});
