import type { AnswerEvent } from "@rungwise/schema";
import { uuidv7 } from "uuidv7";

/** How the sample progress for the web demo is shaped. Picked so the path, ranks and stats all have something to show. */
export const DEMO_DEVICE_ID = "demo";
export const DEMO_DAYS = 14;
export const DEMO_NODE_SHARE = 0.4;
/** Every n-th sample answer is wrong, so accuracy and weak spots are not a flat 100%. */
export const DEMO_WRONG_EVERY = 5;

const DAY_MS = 24 * 60 * 60 * 1000;

/** A question as the demo needs it: the columns of the local `questions` table. */
export type DemoQuestion = {
  readonly id: string;
  readonly nodeId: string;
  readonly depth: string;
  readonly format: string;
};

/**
 * Build sample answers for the web demo: the first 40% of nodes (in content order) answered over the last 14 days,
 * with one answer in five wrong. Deterministic apart from the ids, so the demo looks the same on every visit.
 *
 * @param questions Every installed question, in content order.
 */
export function buildDemoAnswers(questions: readonly DemoQuestion[], now: Date): AnswerEvent[] {
  const nodeOrder = [...new Set(questions.map((q) => q.nodeId))];
  const shown = new Set(nodeOrder.slice(0, Math.ceil(nodeOrder.length * DEMO_NODE_SHARE)));
  const picked = questions.filter((q) => shown.has(q.nodeId));
  return picked.map((q, i) => {
    const daysAgo = DEMO_DAYS - Math.floor((i * DEMO_DAYS) / Math.max(picked.length, 1));
    return {
      id: uuidv7(),
      questionId: q.id,
      nodeId: q.nodeId,
      depth: q.depth as AnswerEvent["depth"],
      format: q.format as AnswerEvent["format"],
      context: "lesson",
      correct: (i + 1) % DEMO_WRONG_EVERY !== 0,
      answeredAt: new Date(now.getTime() - daysAgo * DAY_MS + i * 60_000).toISOString(),
      deviceId: DEMO_DEVICE_ID,
    };
  });
}
