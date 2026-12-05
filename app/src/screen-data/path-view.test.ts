import { type Answer, buildGraph, planPath } from "@rungwise/engine";
import { toAreaPath } from "./path-view";
import { SAMPLE_PACK } from "./sample-pack";

const GRAPH = buildGraph(SAMPLE_PACK.nodes, SAMPLE_PACK.edges);
const TITLES = new Map(SAMPLE_PACK.nodes.map((node) => [node.id, node.title]));
const NOW = new Date("2026-12-04T12:00:00Z");

function pathFor(answers: readonly Answer[]) {
  return toAreaPath(planPath(GRAPH, SAMPLE_PACK.area, answers, NOW), SAMPLE_PACK.area, TITLES);
}

function mastered(nodeId: string): Answer[] {
  return ["remember", "understand", "apply"].flatMap((depth, d) =>
    [0, 1, 2].map((i) => ({
      nodeId,
      depth: depth as Answer["depth"],
      correct: true,
      answeredAt: new Date(NOW.getTime() - (10 - d) * 3_600_000 + i * 60_000),
      context: "lesson" as const,
    })),
  );
}

describe("toAreaPath", () => {
  it("offers the first node as the next lesson on a fresh path", () => {
    const path = pathFor([]);
    expect(path.next).toMatchObject({ kind: "lesson", id: "percentages", title: "Percentages" });
    expect(path.items[0]).toMatchObject({ id: "percentages", status: "next" });
  });

  it("locks nodes whose prerequisites are not mastered", () => {
    const compound = pathFor([]).items.find((item) => item.id === "compound-interest");
    expect(compound?.status).toBe("locked");
  });

  it("opens locked lessons, but not checkpoints, when every lesson is unlocked", () => {
    const path = toAreaPath(planPath(GRAPH, SAMPLE_PACK.area, [], NOW), SAMPLE_PACK.area, TITLES, true);
    expect(path.items.find((item) => item.id === "compound-interest")?.status).toBe("open");
    expect(path.items.some((item) => item.kind === "lesson" && item.status === "locked")).toBe(false);
    expect(path.next).toMatchObject({ kind: "lesson", id: "percentages" });
  });

  it("marks the lesson that starts each named section", () => {
    const sections = [
      { title: "Basics", startNodeId: "percentages" },
      { title: "Growth", startNodeId: "compound-interest" },
    ];
    const path = toAreaPath(planPath(GRAPH, SAMPLE_PACK.area, [], NOW), SAMPLE_PACK.area, TITLES, false, sections);
    expect(path.items.filter((item) => item.section).map((item) => [item.id, item.section])).toEqual([
      ["percentages", "Basics"],
      ["compound-interest", "Growth"],
    ]);
  });

  it("names checkpoints and keeps them apart from the node that shares their id", () => {
    const path = pathFor([]);
    const checkpoints = path.items.filter((item) => item.kind === "checkpoint");
    expect(checkpoints[0]?.title).toBe("Checkpoint 1");
    const sameId = path.items.filter((item) => item.id === checkpoints[0]?.id);
    expect(sameId.map((item) => item.kind).sort()).toEqual(["checkpoint", "lesson"]);
  });

  it("moves on once the first node is mastered", () => {
    expect(pathFor(mastered("percentages")).next).toMatchObject({ kind: "lesson" });
    expect(pathFor(mastered("percentages")).items[0]?.status).toBe("mastered");
  });
});
