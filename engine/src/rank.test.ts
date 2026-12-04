import { masteryByNode } from "./mastery";
import { rankScore } from "./rank";
import { memoryByNode } from "./scheduling";
import { masterUpTo, T0 } from "./test-support";

describe("rankScore", () => {
  const answers = [...masterUpTo("a", "apply"), ...masterUpTo("b", "evaluate")];
  const mastery = masteryByNode(answers);
  const memories = memoryByNode(answers);

  it("sums the highest mastered level of nodes still remembered", () => {
    expect(rankScore(mastery, memories, new Date(T0.getTime() + 60_000 * 30))).toBe(8);
  });

  it("drops nodes whose predicted recall is below the target", () => {
    const muchLater = new Date(T0.getTime() + 365 * 86_400_000);
    expect(rankScore(mastery, memories, muchLater)).toBe(0);
  });
});
