import { drawValues, evaluate, renderText } from "@rungwise/engine";
import { presentQuestion, type TemplateTools } from "./present";
import { SAMPLE_PACK } from "./sample-pack";
import { sequenceRandom } from "./test-support";

const TOOLS: TemplateTools = { drawValues, renderText, evaluate };

function presented(id: string, random = sequenceRandom([0.3, 0.7, 0.1, 0.9])) {
  const question = SAMPLE_PACK.questions.find((candidate) => candidate.id === id);
  if (question === undefined) throw new Error(`no sample question ${id}`);
  return presentQuestion(question, TOOLS, random);
}

describe("presentQuestion", () => {
  it("renders every sample question with no placeholder left", () => {
    for (const question of SAMPLE_PACK.questions) {
      const shown = JSON.stringify(presentQuestion(question, TOOLS, Math.random));
      expect(shown).not.toMatch(/\{[a-z]/);
    }
  });

  it("works out the numeric answer from the same draw as the prompt", () => {
    const random = sequenceRandom([0]);
    const shown = presented("compound-interest/two-years", random);
    // With every draw at 0: 5,000 kr at 3% for 2 years.
    expect(shown).toMatchObject({ format: "numeric", unit: "kr", tolerance: { relative: 0.005 } });
    if (shown.format !== "numeric") throw new Error("not numeric");
    expect(shown.expected).toBeCloseTo(5000 * 1.03 ** 2, 6);
    expect(shown.prompt).toContain("5,000 kr");
  });

  it("keeps exactly one correct option after shuffling", () => {
    const shown = presented("compound-interest/why-bigger");
    if (shown.format !== "multipleChoice") throw new Error("not multiple choice");
    expect(shown.options.filter((option) => option.correct)).toHaveLength(1);
    expect(shown.options).toHaveLength(4);
  });

  it("keeps ordering steps in the correct order for the screen to shuffle", () => {
    const shown = presented("compound-interest/steps");
    if (shown.format !== "ordering") throw new Error("not ordering");
    expect(shown.steps[0]).toMatch(/^Write the rate/);
  });
});
