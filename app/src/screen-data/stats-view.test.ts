import { buildGraph } from "@rungwise/engine";
import { SAMPLE_PACK } from "./sample-pack";
import { STATS_DAYS, type StatsAnswer, statsFrom } from "./stats-view";

const GRAPH = buildGraph(SAMPLE_PACK.nodes, SAMPLE_PACK.edges);
const TITLES = new Map(SAMPLE_PACK.nodes.map((node) => [node.id, node.title]));
const NOW = new Date("2026-12-04T12:00:00Z");

function answer(nodeId: string, correct: boolean, format: string, hoursAgo: number): StatsAnswer {
  return {
    nodeId,
    depth: "remember",
    correct,
    format,
    context: "lesson",
    answeredAt: new Date(NOW.getTime() - hoursAgo * 3_600_000),
  };
}

describe("statsFrom", () => {
  it("is all zeros and no accuracy before any answer", () => {
    const stats = statsFrom([], GRAPH, TITLES, NOW, "Europe/Copenhagen");
    expect(stats.streakDays).toBe(0);
    expect(stats.rank).toBe(0);
    expect(stats.rankTrend).toHaveLength(STATS_DAYS);
    expect(stats.retentionNext7Days).toEqual(Array(STATS_DAYS).fill(0));
    expect(stats.accuracyByFormat.numeric).toBeNull();
    expect(stats.weakestPrerequisites).toEqual([]);
  });

  it("works out accuracy per format", () => {
    const answers = [
      answer("percentages", true, "numeric", 3),
      answer("percentages", false, "numeric", 2),
      answer("percentages", true, "multipleChoice", 1),
    ];
    const stats = statsFrom(answers, GRAPH, TITLES, NOW, "Europe/Copenhagen");
    expect(stats.accuracyByFormat.numeric).toBe(0.5);
    expect(stats.accuracyByFormat.multipleChoice).toBe(1);
    expect(stats.accuracyByFormat.ordering).toBeNull();
  });

  it("blames a failing node's weakest prerequisite", () => {
    const answers = [answer("growth-rates", false, "numeric", 2), answer("growth-rates", false, "numeric", 1)];
    const stats = statsFrom(answers, GRAPH, TITLES, NOW, "Europe/Copenhagen");
    expect(stats.weakestPrerequisites).toEqual([{ title: "Percentages", failures: 2 }]);
  });

  it("counts today's answers towards the streak", () => {
    const stats = statsFrom(
      Array.from({ length: 5 }, (_, i) => answer("percentages", true, "numeric", i * 0.1)),
      GRAPH,
      TITLES,
      NOW,
      "Europe/Copenhagen",
    );
    expect(stats.streakDays).toBe(1);
  });
});
