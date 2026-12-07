import { backEdges, type FlowInput, layoutFlow, ranks, wrapLabel } from "./flow-layout";

const loop: FlowInput = {
  nodes: [
    { id: "task", label: "Task", kind: "data" },
    { id: "gen", label: "Generate", kind: "llm" },
    { id: "judge", label: "Evaluate", kind: "gate" },
    { id: "out", label: "Answer", kind: "end" },
  ],
  edges: [
    { from: "task", to: "gen" },
    { from: "gen", to: "judge" },
    { from: "judge", to: "gen", label: "revise" },
    { from: "judge", to: "out", label: "pass" },
  ],
};

const fanOut: FlowInput = {
  direction: "down",
  nodes: [
    { id: "plan", label: "Orchestrator", kind: "llm" },
    { id: "a", label: "Worker one", kind: "llm" },
    { id: "b", label: "Worker two", kind: "llm" },
    { id: "c", label: "Worker three", kind: "llm" },
    { id: "merge", label: "Combine the results", kind: "tool" },
  ],
  edges: ["a", "b", "c"].flatMap((id) => [
    { from: "plan", to: id },
    { from: id, to: "merge" },
  ]),
};

describe("backEdges and ranks", () => {
  it("finds the edge that closes a loop and ranks the rest left to right", () => {
    const back = backEdges(loop);
    expect([...back]).toEqual([2]);
    expect(Object.fromEntries(ranks(loop, back))).toEqual({ task: 0, gen: 1, judge: 2, out: 3 });
  });

  it("puts parallel workers on one rank", () => {
    expect(Object.fromEntries(ranks(fanOut, backEdges(fanOut)))).toEqual({ plan: 0, a: 1, b: 1, c: 1, merge: 2 });
  });
});

describe("wrapLabel", () => {
  it("breaks at spaces when a label is wider than its box", () => {
    expect(wrapLabel("Combine the results", 110)).toEqual(["Combine the", "results"]);
    expect(wrapLabel("Task", 90)).toEqual(["Task"]);
  });

  it("shrinks the type when a word would not fit a narrow box", () => {
    const wide = { ...fanOut, nodes: fanOut.nodes.map((node) => ({ ...node, label: "Orchestrator" })) };
    const short = { ...fanOut, nodes: fanOut.nodes.map((node) => ({ ...node, label: "Task" })) };
    expect(layoutFlow(short, 260).fontSize).toBe(12);
    expect(layoutFlow(wide, 260).fontSize).toBeLessThan(12);
  });
});

describe("layoutFlow", () => {
  it.each([
    ["a loop to the right", loop],
    ["a fan-out downwards", fanOut],
  ])("keeps every box of %s inside the width, without overlaps", (_, input) => {
    const { boxes, height } = layoutFlow(input, 320);
    for (const box of boxes) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      expect(box.y + box.height).toBeLessThanOrEqual(height);
    }
    for (const [i, one] of boxes.entries()) {
      for (const other of boxes.slice(i + 1)) {
        const apart =
          one.x + one.width <= other.x ||
          other.x + other.width <= one.x ||
          one.y + one.height <= other.y ||
          other.y + other.height <= one.y;
        expect(apart).toBe(true);
      }
    }
  });

  it("draws a loop below the boxes and leaves room for it", () => {
    const { arrows, boxes, height, direction } = layoutFlow(loop, 400);
    expect(direction).toBe("right");
    expect(arrows.map((arrow) => arrow.back)).toEqual([false, false, true, false]);
    expect(height).toBeGreaterThan(Math.max(...boxes.map((box) => box.y + box.height)));
    expect(arrows[2]?.label?.text).toBe("revise");
  });

  it("draws a long chain downwards when it would not fit across", () => {
    const ids = ["a", "b", "c", "d", "e", "f", "g"];
    const chain: FlowInput = {
      nodes: ids.map((id) => ({ id, label: "Step", kind: "llm" })),
      edges: ids.slice(1).map((id, index) => ({ from: ids[index] ?? "a", to: id })),
    };
    const { boxes } = layoutFlow(chain, 320);
    expect(new Set(boxes.map((box) => box.x)).size).toBe(1);
    expect(Math.min(...boxes.map((box) => box.width))).toBeGreaterThanOrEqual(56);
  });

  it("keeps an arrow from a box back to itself inside the picture", () => {
    const self = { ...loop, edges: [...loop.edges, { from: "task", to: "task" }] };
    const { arrows, height } = layoutFlow(self, 320);
    for (const point of arrows.flatMap((arrow) => arrow.points)) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(320);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(height);
    }
  });

  it("skips an edge to a node that does not exist", () => {
    const broken = { ...loop, edges: [...loop.edges, { from: "out", to: "nowhere" }] };
    expect(layoutFlow(broken, 320).arrows).toHaveLength(4);
  });
});
