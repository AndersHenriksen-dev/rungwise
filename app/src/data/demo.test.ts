import { answerEventSchema } from "@rungwise/schema";
import { buildDemoAnswers, DEMO_DAYS, DEMO_WRONG_EVERY } from "./demo";

const NOW = new Date("2026-12-04T12:00:00.000Z");
const QUESTIONS = ["a", "b", "c", "d", "e"].flatMap((nodeId) =>
  [1, 2].map((n) => ({ id: `${nodeId}-q${n}`, nodeId, depth: "remember", format: "multipleChoice" })),
);

describe("buildDemoAnswers", () => {
  const answers = buildDemoAnswers(QUESTIONS, NOW);

  it("answers the questions of the first 40% of nodes only", () => {
    expect([...new Set(answers.map((a) => a.nodeId))]).toEqual(["a", "b"]);
  });

  it("makes valid answer events", () => {
    for (const answer of answers) expect(answerEventSchema.safeParse(answer).success).toBe(true);
  });

  it("spreads answers over the last two weeks, oldest first", () => {
    const times = answers.map((a) => Date.parse(a.answeredAt));
    expect(Math.min(...times)).toBeGreaterThanOrEqual(NOW.getTime() - DEMO_DAYS * 86_400_000);
    expect(Math.max(...times)).toBeLessThan(NOW.getTime());
    expect([...times].sort((x, y) => x - y)).toEqual(times);
  });

  it(`gets one answer in ${DEMO_WRONG_EVERY} wrong`, () => {
    expect(answers.filter((a) => !a.correct)).toHaveLength(Math.floor(answers.length / DEMO_WRONG_EVERY));
  });

  it("returns nothing when no content is installed", () => {
    expect(buildDemoAnswers([], NOW)).toEqual([]);
  });
});
