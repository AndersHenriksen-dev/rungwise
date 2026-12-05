import type { Answer } from "./answer";
import { buildGraph } from "./graph";
import { isNodePassed, planPath } from "./path";
import { answer, edge, masterUpTo, node, T0 } from "./test-support";

// A chain of 7 nodes in one area: two sections (4 and 3 nodes) with a checkpoint after each.
const ids = ["n1", "n2", "n3", "n4", "n5", "n6", "n7"];
const graph = buildGraph(
  ids.map((id) => node(id)),
  ids.slice(1).map((id, index) => edge(ids[index] ?? "", id)),
);
const later = new Date(T0.getTime() + 3_600_000 * 24);

function plan(answers: readonly Answer[]) {
  return planPath(graph, "test", answers, later);
}

function statusOf(answers: readonly Answer[], id: string) {
  return plan(answers).items.find((item) => (item.kind === "node" ? item.nodeId : item.checkpointId) === id)?.status;
}

const firstSection = ids.slice(0, 4).flatMap((id, index) => masterUpTo(id, "apply", index * 20));
const passCheckpoint = Array.from({ length: 10 }, (_, index) =>
  answer("n1", "apply", true, 200 + index, "checkpoint", "n4"),
);

describe("planPath", () => {
  it("starts with the first node's lowest level", () => {
    const result = plan([]);
    expect(result.next).toEqual({ kind: "lesson", nodeId: "n1", depth: "remember" });
    expect(statusOf([], "n1")).toBe("open");
    expect(statusOf([], "n2")).toBe("locked");
  });

  it("opens a node once its prerequisite is mastered at apply", () => {
    const answers = masterUpTo("n1", "apply");
    expect(statusOf(answers, "n1")).toBe("mastered");
    expect(statusOf(answers, "n2")).toBe("open");
    expect(plan(answers).next).toEqual({ kind: "lesson", nodeId: "n2", depth: "remember" });
  });

  it("offers the checkpoint once its section is mastered, and locks the next section until it is passed", () => {
    const result = plan(firstSection);
    expect(result.items.map((item) => item.kind)).toEqual([
      "node",
      "node",
      "node",
      "node",
      "checkpoint",
      "node",
      "node",
      "node",
      "checkpoint",
    ]);
    expect(result.next.kind).toBe("checkpoint");
    expect(result.next.kind === "checkpoint" && result.next.questionNodeIds).toHaveLength(10);
    expect(statusOf(firstSection, "n5")).toBe("locked");
  });

  it("moves on after the checkpoint is passed", () => {
    const answers = [...firstSection, ...passCheckpoint];
    expect(statusOf(answers, "n4")).toBe("mastered");
    expect(statusOf(answers, "n5")).toBe("open");
    expect(plan(answers).next).toEqual({ kind: "lesson", nodeId: "n5", depth: "remember" });
  });

  it("detours to the prerequisite after repeated failure", () => {
    const failures = [300, 301, 302].map((minutes) => answer("n5", "remember", false, minutes));
    const answers = [...firstSection, ...passCheckpoint, ...failures];
    expect(plan(answers).next).toEqual({ kind: "detour", nodeId: "n4", depth: "apply", failingNodeId: "n5" });
  });

  it("deepens mastered nodes once every node is mastered at apply", () => {
    const all = ids.flatMap((id, index) => masterUpTo(id, "apply", index * 20));
    const checkpoints = [
      ...passCheckpoint,
      ...Array.from({ length: 10 }, (_, index) => answer("n5", "apply", true, 400 + index, "checkpoint", "n7")),
    ];
    expect(plan([...all, ...checkpoints]).next).toEqual({ kind: "lesson", nodeId: "n1", depth: "analyse" });
  });

  it("opens the next node after one passed sitting, and climbs before it deepens", () => {
    const oneSitting = [true, true, true, false].map((correct, index) => answer("n1", "remember", correct, index));
    expect(statusOf(oneSitting, "n1")).toBe("mastered");
    expect(statusOf(oneSitting, "n2")).toBe("open");
    expect(plan(oneSitting).next).toEqual({ kind: "lesson", nodeId: "n2", depth: "remember" });
  });

  it("keeps the next node locked after a failed sitting", () => {
    const failed = [true, true, false, false].map((correct, index) => answer("n1", "remember", correct, index));
    expect(statusOf(failed, "n2")).toBe("locked");
    expect(plan(failed).next).toEqual({ kind: "lesson", nodeId: "n1", depth: "remember" });
  });

  it("reports due reviews and the rank", () => {
    const result = plan(masterUpTo("n1", "apply"));
    expect(result.rank).toBe(3);
    expect(result.dueReviews).toEqual([]);
  });
});

describe("isNodePassed", () => {
  it("passes a node with any mastered level, so a node without remember questions is not stuck", () => {
    expect(isNodePassed(new Set(["understand"]))).toBe(true);
    expect(isNodePassed(new Set())).toBe(false);
  });
});
