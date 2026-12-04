import { contentPackSchema, manifestSchema, questionSchema } from "./index";

const base = {
  nodeId: "compound-growth",
  depth: "apply",
  prompt: "You invest {pv:kr} at {r:pct1} a year. What is it worth after {n} years?",
  explanation: "FV = PV × (1 + r)ⁿ.",
};

describe("questionSchema", () => {
  it("accepts a numeric template with params, derived values and a tolerance", () => {
    const question = {
      ...base,
      id: "compound-growth/fv-lump-sum",
      format: "numeric",
      params: {
        pv: { min: 10000, max: 50000, step: 1000 },
        r: { values: [0.04, 0.05] },
        n: { min: 5, max: 30, step: 1 },
      },
      derived: { fv: "pv * (1 + r) ** n" },
      answer: { expression: "fv", unit: "kr", tolerance: { relative: 0.005 } },
    };
    expect(questionSchema.parse(question)).toEqual(question);
  });

  it("accepts a scenario with options and reasons", () => {
    const choice = (text: string, correct: boolean) => ({ text, correct });
    const question = {
      ...base,
      id: "compound-growth/which-wins",
      format: "scenario",
      options: [choice("A", true), choice("B", false)],
      reasons: [choice("x", true), choice("y", false), choice("z", false)],
    };
    expect(questionSchema.safeParse(question).success).toBe(true);
  });

  it("rejects a question whose fields belong to another format", () => {
    const question = { ...base, id: "compound-growth/mixed", format: "ordering", options: [] };
    expect(questionSchema.safeParse(question).success).toBe(false);
  });

  it("rejects an id without the node prefix", () => {
    const question = { ...base, id: "fv-lump-sum", format: "ordering", steps: ["a", "b", "c"] };
    expect(questionSchema.safeParse(question).success).toBe(false);
  });
});

describe("contentPackSchema", () => {
  it("parses a pack with its nodes, edges and sources inlined", () => {
    const pack = {
      area: "personal-finance-dk",
      version: 1,
      validAsOf: "2026-12-04",
      route: ["percentages"],
      nodes: [{ id: "percentages", title: "Percentages", area: "maths-foundation" }],
      edges: [],
      lessons: [
        {
          id: "percentages",
          nodeId: "percentages",
          title: "Percentages",
          body: "# Percentages",
          sources: ["openstax"],
          validAsOf: "2026-12-04",
        },
      ],
      questions: [],
      sources: [
        {
          id: "openstax",
          title: "Algebra",
          publisher: "OpenStax",
          url: "https://openstax.org",
          licence: "CC BY 4.0",
          accessedOn: "2026-12-04",
        },
      ],
    };
    expect(contentPackSchema.parse(pack)).toEqual(pack);
    expect(contentPackSchema.safeParse({ ...pack, nodes: [{ id: "Bad Id" }] }).success).toBe(false);
  });
});

describe("manifestSchema", () => {
  it("requires a hex sha256", () => {
    const entry = { area: "a", version: 1, url: "https://example.com/a-v1.json", sha256: "a".repeat(64) };
    expect(manifestSchema.safeParse({ packs: [entry] }).success).toBe(true);
    expect(manifestSchema.safeParse({ packs: [{ ...entry, sha256: "xyz" }] }).success).toBe(false);
  });
});
