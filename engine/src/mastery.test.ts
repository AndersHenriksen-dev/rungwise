import { highestMasteredLevel, isDepthMastered, masteryStrength, nextDepthToPractise, nodeMastery } from "./mastery";
import { answer, masterUpTo } from "./test-support";

describe("isDepthMastered", () => {
  it("is false with fewer than 3 answers", () => {
    expect(isDepthMastered([true, true])).toBe(false);
  });

  it("is true with 3 of the last 4 correct", () => {
    expect(isDepthMastered([true, false, true, true])).toBe(true);
  });

  it("looks only at the last 4 answers", () => {
    expect(isDepthMastered([true, true, true, false, false, true, true])).toBe(false);
  });
});

describe("nodeMastery", () => {
  it("tracks each depth level on its own", () => {
    const mastery = nodeMastery([...masterUpTo("a", "remember"), answer("a", "apply", true, 10)]);
    expect([...mastery.mastered]).toEqual(["remember"]);
    expect(nextDepthToPractise(mastery)).toBe("understand");
  });

  it("orders answers by time, not by input order", () => {
    const answers = [answer("a", "apply", true, 3), answer("a", "apply", false, 0), answer("a", "apply", false, 1)];
    expect(nodeMastery(answers).answersByDepth.get("apply")).toEqual([false, false, true]);
  });
});

describe("highestMasteredLevel", () => {
  it("is 0 with nothing mastered and 3 when apply is the highest", () => {
    expect(highestMasteredLevel(nodeMastery([]))).toBe(0);
    expect(highestMasteredLevel(nodeMastery(masterUpTo("a", "apply")))).toBe(3);
  });
});

describe("masteryStrength", () => {
  it("averages the recent share correct over all five levels", () => {
    expect(masteryStrength(nodeMastery(masterUpTo("a", "remember")))).toBeCloseTo(0.2);
    expect(masteryStrength(nodeMastery(masterUpTo("a", "evaluate")))).toBe(1);
  });
});
