import { areaPath, buildGraph, topologicalOrder, validateGraph } from "./graph";
import { edge, node } from "./test-support";

describe("validateGraph", () => {
  it("accepts a valid graph", () => {
    expect(validateGraph([node("a"), node("b")], [edge("a", "b")])).toEqual([]);
  });

  it("reports a cycle with the nodes on it", () => {
    const problems = validateGraph([node("a"), node("b"), node("c")], [edge("a", "b"), edge("b", "c"), edge("c", "a")]);
    expect(problems).toEqual([{ kind: "cycle", nodeIds: ["a", "b", "c", "a"] }]);
  });

  it("reports more than 3 prerequisites", () => {
    const nodes = ["a", "b", "c", "d", "e"].map((id) => node(id));
    const edges = ["a", "b", "c", "d"].map((id) => edge(id, "e"));
    expect(validateGraph(nodes, edges)).toEqual([{ kind: "too-many-prerequisites", nodeId: "e", count: 4 }]);
  });

  it("reports duplicate nodes, unknown nodes, self loops and duplicate edges", () => {
    const problems = validateGraph(
      [node("a"), node("a"), node("b")],
      [edge("a", "x"), edge("b", "b"), edge("a", "b"), edge("a", "b")],
    );
    expect(problems.map((problem) => problem.kind)).toEqual([
      "duplicate-node",
      "unknown-node",
      "self-loop",
      "duplicate-edge",
      "cycle",
    ]);
  });
});

describe("topologicalOrder", () => {
  it("puts prerequisites first and otherwise keeps content order", () => {
    const graph = buildGraph([node("c"), node("b"), node("a")], [edge("a", "c")]);
    expect(topologicalOrder(graph)).toEqual(["b", "a", "c"]);
  });
});

describe("areaPath", () => {
  it("includes prerequisites from other areas", () => {
    const graph = buildGraph(
      [node("percent", "maths"), node("logs", "maths"), node("interest", "finance")],
      [edge("percent", "interest")],
    );
    expect(areaPath(graph, "finance")).toEqual(["percent", "interest"]);
  });
});
