import { conceptEdgeSchema, conceptNodeSchema } from "./index";

describe("conceptNodeSchema", () => {
  it("accepts a node with a kebab-case id", () => {
    const node = { id: "compound-interest", title: "Compound interest", area: "personal-finance-dk" };
    expect(conceptNodeSchema.parse(node)).toEqual(node);
  });

  it("rejects an id that is not kebab-case", () => {
    expect(conceptNodeSchema.safeParse({ id: "Compound_Interest", title: "x", area: "y" }).success).toBe(false);
  });

  it("rejects unknown fields", () => {
    expect(conceptNodeSchema.safeParse({ id: "a", title: "x", area: "y", extra: 1 }).success).toBe(false);
  });
});

describe("conceptEdgeSchema", () => {
  it("accepts a prerequisite link", () => {
    expect(conceptEdgeSchema.parse({ from: "percentages", to: "compound-interest" })).toEqual({
      from: "percentages",
      to: "compound-interest",
    });
  });

  it("rejects an edge without a target", () => {
    expect(conceptEdgeSchema.safeParse({ from: "percentages" }).success).toBe(false);
  });
});
