import { pickRecap, type RecapAnswer, recapScopes, recapSource } from "./recap";
import { SAMPLE_PACK } from "./sample-pack";
import { parseQuestions } from "./session-pick";
import { topicViews } from "./topics-view";

const ALL = parseQuestions(SAMPLE_PACK.questions);
const NODES = SAMPLE_PACK.nodes;
const first = () => 0;

const answered = (nodeId: string, questionId: string, depth: RecapAnswer["depth"]): RecapAnswer => ({
  nodeId,
  questionId,
  depth,
});

describe("recapScopes", () => {
  const finance = topicViews(new Map([[SAMPLE_PACK.area, { nodeIds: [], masteredIds: [] }]]))[0];

  it("offers the whole topic first, then each installed area, with only the studied nodes", () => {
    if (finance === undefined) throw new Error("no topic");
    const scopes = recapScopes(finance, NODES, [answered("percentages", "percentages/share", "remember")]);
    expect(scopes.map((scope) => [scope.kind, scope.title, scope.studiedNodeIds])).toEqual([
      ["topic", "All of Finance", ["percentages"]],
      ["area", "Money maths", ["percentages"]],
    ]);
  });
});

describe("pickRecap", () => {
  it("asks no deeper than the deepest level answered on a node", () => {
    const picked = pickRecap(ALL, ["percentages"], [answered("percentages", "percentages/share", "remember")], first);
    expect(picked.map((question) => question.id)).toEqual(["percentages/share"]);
  });

  it("puts questions I have never answered ahead of ones I have", () => {
    const picked = pickRecap(ALL, ["percentages"], [answered("percentages", "percentages/share", "apply")], first);
    expect(picked.at(-1)?.id).toBe("percentages/share");
    expect(picked).toHaveLength(3);
  });

  it("takes turns between nodes and stops at the run size", () => {
    const answers = [answered("percentages", "x", "evaluate"), answered("compound-interest", "y", "evaluate")];
    const picked = pickRecap(ALL, ["percentages", "compound-interest"], answers, first, 2);
    expect(new Set(picked.map((question) => question.nodeId))).toEqual(new Set(["percentages", "compound-interest"]));
  });
});

describe("recapSource", () => {
  it("names the area and the lesson", () => {
    expect(recapSource({ id: "percentages", title: "Percentages", area: "sample-maths" })).toBe(
      "Money maths · Percentages",
    );
  });

  it("prefers the title the installed pack gives the area", () => {
    const titles = new Map([["ai-security", "Securing AI systems"]]);
    expect(recapSource({ id: "threats", title: "Threats", area: "ai-security" }, titles)).toBe(
      "Securing AI systems · Threats",
    );
  });
});
