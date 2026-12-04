import { visualSchema } from "./index";

describe("visualSchema", () => {
  it("accepts each type of lesson visual", () => {
    const visuals = [
      { type: "lossRecovery", loss: 0.3, start: 100_000, interactive: true },
      { type: "growth", principal: 10_000, rate: 0.05, years: 30 },
      { type: "discount", amount: 10_000, rate: 0.06, years: 8, caption: "One bar per year." },
      {
        type: "bars",
        format: "kr",
        bars: [
          { label: "Start", value: 10_000 },
          { label: "40 years", value: 70_400, highlight: true },
        ],
      },
      {
        type: "flow",
        direction: "down",
        nodes: [
          { id: "gen", label: "Generate", kind: "llm" },
          { id: "judge", label: "Evaluate", kind: "gate" },
        ],
        edges: [
          { from: "gen", to: "judge" },
          { from: "judge", to: "gen", label: "revise" },
        ],
      },
    ];
    for (const visual of visuals) expect(visualSchema.parse(visual)).toEqual(visual);
  });

  it("rejects a loss written in percent, an unknown field and an unknown flow kind", () => {
    expect(visualSchema.safeParse({ type: "lossRecovery", loss: 30 }).success).toBe(false);
    expect(visualSchema.safeParse({ type: "lossRecovery", loss: 0.3, los: 0.2 }).success).toBe(false);
    const flow = {
      type: "flow",
      nodes: [
        { id: "a", label: "A", kind: "robot" },
        { id: "b", label: "B", kind: "end" },
      ],
      edges: [{ from: "a", to: "b" }],
    };
    expect(visualSchema.safeParse(flow).success).toBe(false);
  });
});
