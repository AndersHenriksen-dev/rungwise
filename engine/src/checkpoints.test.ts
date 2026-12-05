import { attemptPasses, checkpointQuestionNodes, isCheckpointPassed, placeCheckpoints } from "./checkpoints";
import { memoryByNode } from "./scheduling";
import { answer, T0 } from "./test-support";

const ids = (count: number): string[] => Array.from({ length: count }, (_, index) => `n${index + 1}`);

function attempt(checkpointId: string, correct: number, start: number) {
  return Array.from({ length: 10 }, (_, index) =>
    answer("n1", "apply", index < correct, start + index, "checkpoint", checkpointId),
  );
}

describe("placeCheckpoints", () => {
  it("cuts 25 nodes into 5 sections of 5", () => {
    expect(placeCheckpoints(ids(25)).map((checkpoint) => checkpoint.sectionNodeIds.length)).toEqual([5, 5, 5, 5, 5]);
  });

  it("cuts 26 nodes into sections of 5 or 6", () => {
    expect(placeCheckpoints(ids(26)).map((checkpoint) => checkpoint.sectionNodeIds.length)).toEqual([6, 5, 5, 5, 5]);
  });

  it("names a checkpoint after its last node and covers everything before it", () => {
    const second = placeCheckpoints(ids(10))[1];
    expect(second?.id).toBe("n10");
    expect(second?.coveredNodeIds).toEqual(ids(10));
  });

  it("places none on an empty path", () => {
    expect(placeCheckpoints([])).toEqual([]);
  });
});

describe("attemptPasses", () => {
  it("passes an attempt at 8 correct and fails it at 7", () => {
    expect(attemptPasses(8)).toBe(true);
    expect(attemptPasses(7)).toBe(false);
  });
});

describe("isCheckpointPassed", () => {
  it("passes with 8 of 10", () => {
    expect(isCheckpointPassed(attempt("n5", 8, 0), "n5")).toBe(true);
  });

  it("fails with 7 of 10 and passes on a later attempt", () => {
    const first = attempt("n5", 7, 0);
    expect(isCheckpointPassed(first, "n5")).toBe(false);
    expect(isCheckpointPassed([...first, ...attempt("n5", 9, 20)], "n5")).toBe(true);
  });

  it("ignores another checkpoint's answers and unfinished attempts", () => {
    expect(isCheckpointPassed(attempt("n10", 10, 0), "n5")).toBe(false);
    expect(isCheckpointPassed(attempt("n5", 9, 0).slice(0, 9), "n5")).toBe(false);
  });
});

describe("checkpointQuestionNodes", () => {
  it("asks 10 questions, the least remembered nodes first, cycling over a small pool", () => {
    const [checkpoint] = placeCheckpoints(["a", "b", "c"]);
    if (!checkpoint) {
      throw new Error("expected a checkpoint");
    }
    const memories = memoryByNode([answer("a", "apply", true, 0), answer("b", "apply", false, 0)]);
    const later = new Date(T0.getTime() + 86_400_000);
    expect(checkpointQuestionNodes(checkpoint, memories, later)).toEqual([
      "c",
      "b",
      "a",
      "c",
      "b",
      "a",
      "c",
      "b",
      "a",
      "c",
    ]);
  });
});
