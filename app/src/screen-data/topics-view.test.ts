import { topicViews } from "./topics-view";

const MATHS = ["percentages", "exponents"];

describe("topicViews", () => {
  const progress = new Map([
    ["maths-foundation", { nodeIds: MATHS, masteredIds: ["percentages"] }],
    ["personal-finance-dk", { nodeIds: [...MATHS, "compound-growth", "pensions"], masteredIds: ["percentages"] }],
  ]);
  const [finance, ai] = topicViews(progress);

  it("puts installed areas first, with their progress", () => {
    expect(finance?.areas[0]).toMatchObject({ id: "maths-foundation", available: true, mastered: 1, total: 2 });
    expect(finance?.areas[1]).toMatchObject({ id: "personal-finance-dk", available: true, mastered: 1, total: 4 });
  });

  it("counts a topic's lessons once, even where its areas share them", () => {
    expect(finance).toMatchObject({ available: true, mastered: 1, total: 4 });
    expect(ai).toMatchObject({ available: true, mastered: 1, total: 2 });
  });

  it("shows areas without content as not available", () => {
    expect(finance?.areas.find((area) => area.id === "microeconomics")?.available).toBe(false);
    expect(ai?.areas.filter((area) => area.available).map((area) => area.id)).toEqual(["maths-foundation"]);
  });

  it("files an area the catalogue does not list under its pack's topic, with its pack's title", () => {
    const views = topicViews(
      new Map([
        ["ai-new-area", { nodeIds: ["n1"], masteredIds: [], title: "A new area", topic: "ai" }],
        ["sample-maths", { nodeIds: ["n2"], masteredIds: [], title: null, topic: null }],
      ]),
    );
    expect(views[1]?.areas[0]).toMatchObject({ id: "ai-new-area", title: "A new area", available: true });
    expect(views[0]?.areas.map((area) => area.id)).toContain("sample-maths");
    expect(views[0]?.areas.map((area) => area.id)).not.toContain("ai-new-area");
  });

  it("marks the maths foundation as shared under both topics", () => {
    expect(finance?.areas.find((area) => area.id === "maths-foundation")?.shared).toBe(true);
    expect(ai?.areas.find((area) => area.id === "maths-foundation")?.shared).toBe(true);
  });

  it("shows a topic with no installed area as not available", () => {
    const [, onlyFinance] = topicViews(new Map([["personal-finance-dk", { nodeIds: ["a"], masteredIds: [] }]]));
    expect(onlyFinance).toMatchObject({ available: false, mastered: 0, total: 0 });
  });

  it("lists an installed area the catalogue does not know under the first topic", () => {
    const [first] = topicViews(new Map([["sample-maths", { nodeIds: ["a", "b"], masteredIds: [] }]]));
    expect(first?.areas[0]).toMatchObject({ id: "sample-maths", title: "Money maths", available: true, total: 2 });
  });
});
