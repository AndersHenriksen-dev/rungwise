import { SAMPLE_PACK } from "./sample-pack";
import { parseQuestions, pickCheckpoint, pickSitting, SITTING_SIZE, sittingDepth } from "./session-pick";

const ALL = parseQuestions(SAMPLE_PACK.questions);

describe("parseQuestions", () => {
  it("keeps valid questions and drops broken ones", () => {
    expect(parseQuestions([...SAMPLE_PACK.questions, { id: "broken" }])).toHaveLength(SAMPLE_PACK.questions.length);
  });
});

describe("sittingDepth", () => {
  const ruleOf72 = ALL.filter((question) => question.nodeId === "rule-of-72");

  it("skips depths the node has no questions for", () => {
    expect(sittingDepth(ruleOf72, new Set())).toBe("understand");
  });

  it("moves past mastered depths", () => {
    expect(sittingDepth(ruleOf72, new Set(["understand"]))).toBe("apply");
  });

  it("stays on the highest depth once all are mastered", () => {
    expect(sittingDepth(ruleOf72, new Set(["understand", "apply"]))).toBe("apply");
  });
});

describe("pickSitting", () => {
  const node = ALL.filter((question) => question.nodeId === "compound-interest");

  it("takes 4 questions, all at the sitting's depth", () => {
    const sitting = pickSitting(node, new Set(["understand"]), Math.random);
    expect(sitting).toHaveLength(SITTING_SIZE);
    expect(sitting.every((question) => question.depth === "apply")).toBe(true);
  });

  it("repeats questions when the depth has fewer than 4", () => {
    const sitting = pickSitting(node, new Set(), Math.random);
    expect(sitting.map((question) => question.depth)).toEqual(Array(SITTING_SIZE).fill("understand"));
  });

  it("is empty for a node with no questions", () => {
    expect(pickSitting([], new Set(), Math.random)).toEqual([]);
  });
});

describe("pickCheckpoint", () => {
  it("takes one question from each listed node, in order", () => {
    const picks = pickCheckpoint(ALL, ["percentages", "inflation"], Math.random);
    expect(picks.map((question) => question.nodeId)).toEqual(["percentages", "inflation"]);
  });

  it("avoids repeating a question when a node is listed twice", () => {
    const picks = pickCheckpoint(ALL, ["percentages", "percentages"], Math.random);
    expect(new Set(picks.map((question) => question.id)).size).toBe(2);
  });

  it("fills a node with no questions from the other listed nodes, so the attempt keeps its length", () => {
    const picks = pickCheckpoint(ALL, ["percentages", "unknown", "inflation"], Math.random);
    expect(picks).toHaveLength(3);
    expect(picks.every((question) => question.nodeId === "percentages" || question.nodeId === "inflation")).toBe(true);
    expect(new Set(picks.map((question) => question.id)).size).toBe(3);
  });

  it("is empty when no listed node has a question", () => {
    expect(pickCheckpoint(ALL, ["unknown"], Math.random)).toEqual([]);
  });
});
