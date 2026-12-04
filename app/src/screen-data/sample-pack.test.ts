import { validateGraph } from "@rungwise/engine";
import { contentPackSchema } from "@rungwise/schema";
import { SAMPLE_PACK } from "./sample-pack";

describe("SAMPLE_PACK", () => {
  it("matches the content pack schema", () => {
    expect(contentPackSchema.safeParse(SAMPLE_PACK).success).toBe(true);
  });

  it("has a valid graph with every route node in it", () => {
    expect(validateGraph(SAMPLE_PACK.nodes, SAMPLE_PACK.edges)).toEqual([]);
    expect(new Set(SAMPLE_PACK.route)).toEqual(new Set(SAMPLE_PACK.nodes.map((node) => node.id)));
  });

  it("has a lesson and at least two questions for every node", () => {
    for (const node of SAMPLE_PACK.nodes) {
      expect(SAMPLE_PACK.lessons.some((lesson) => lesson.nodeId === node.id)).toBe(true);
      expect(SAMPLE_PACK.questions.filter((question) => question.nodeId === node.id).length).toBeGreaterThanOrEqual(2);
    }
  });
});
