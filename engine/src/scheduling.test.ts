import {
  dueNodes,
  gradeSitting,
  isDue,
  memoryByNode,
  nodeMemory,
  retrievability,
  TARGET_RETENTION,
} from "./scheduling";
import { answer, T0 } from "./test-support";

const MINUTES_PER_DAY = 1_440;

describe("gradeSitting", () => {
  it("grades all correct Good, half Hard and less Again", () => {
    expect(gradeSitting([true, true])).toBe(3);
    expect(gradeSitting([true, false])).toBe(2);
    expect(gradeSitting([true, false, false])).toBe(1);
  });
});

describe("nodeMemory", () => {
  it("is undefined for a node with no answers", () => {
    expect(nodeMemory([])).toBeUndefined();
  });

  it("treats answers within 30 minutes as one review", () => {
    const one = nodeMemory([answer("a", "remember", true, 0)]);
    const sitting = nodeMemory([answer("a", "remember", true, 0), answer("a", "remember", true, 10)]);
    expect(sitting?.stability).toBeCloseTo(one?.stability ?? 0);
  });

  it("schedules a node further out after a correct review than after a failed one", () => {
    const passed = nodeMemory([answer("a", "apply", true, 0), answer("a", "apply", true, 2 * MINUTES_PER_DAY)]);
    const failed = nodeMemory([answer("a", "apply", true, 0), answer("a", "apply", false, 2 * MINUTES_PER_DAY)]);
    expect(passed?.dueAt.getTime()).toBeGreaterThan(failed?.dueAt.getTime() ?? Number.POSITIVE_INFINITY);
  });
});

describe("retrievability", () => {
  it("is 0 for a node never studied", () => {
    expect(retrievability(undefined, T0)).toBe(0);
  });

  it("falls to about the 90% target on the due date", () => {
    const memory = nodeMemory([answer("a", "remember", true, 0)]);
    if (!memory) {
      throw new Error("expected a memory");
    }
    expect(retrievability(memory, T0)).toBeCloseTo(1);
    expect(retrievability(memory, memory.dueAt)).toBeCloseTo(TARGET_RETENTION, 2);
    expect(isDue(memory, memory.dueAt)).toBe(true);
  });
});

describe("dueNodes", () => {
  it("lists due nodes, the most forgotten first", () => {
    const memories = memoryByNode([
      answer("old", "remember", false, 0),
      answer("new", "remember", true, 30 * MINUTES_PER_DAY),
    ]);
    const later = new Date(T0.getTime() + 400 * MINUTES_PER_DAY * 60_000);
    expect(dueNodes(memories, later)).toEqual(["old", "new"]);
    expect(dueNodes(memories, T0)).toEqual([]);
  });
});
