import type { DepthLevel } from "@rungwise/schema";

/** Where an answer was given. Every context feeds mastery and FSRS; checkpoints also decide passing. */
export type AnswerContext = "lesson" | "review" | "checkpoint";

/**
 * One answered question, as the engine needs it. A parsed answer event from the event log fits this shape once its
 * timestamp is turned into a `Date`.
 */
export type Answer = {
  readonly nodeId: string;
  readonly depth: DepthLevel;
  readonly correct: boolean;
  readonly answeredAt: Date;
  readonly context: AnswerContext;
  /** Set on checkpoint answers only: the checkpoint the answer belongs to. */
  readonly checkpointId?: string;
};

/** Every depth level from lowest to highest (SPEC section 2). The index plus 1 is the level's rank value. */
export const DEPTH_LEVELS: readonly DepthLevel[] = ["remember", "understand", "apply", "analyse", "evaluate"];

/** Sort answers oldest first without changing the input. Ties keep their input order. */
export function sortByTime(answers: readonly Answer[]): Answer[] {
  return [...answers].sort((a, b) => a.answeredAt.getTime() - b.answeredAt.getTime());
}

/** Group answers by node id, oldest first within each node. */
export function groupByNode(answers: readonly Answer[]): Map<string, Answer[]> {
  const byNode = new Map<string, Answer[]>();
  for (const answer of sortByTime(answers)) {
    const list = byNode.get(answer.nodeId);
    if (list) {
      list.push(answer);
    } else {
      byNode.set(answer.nodeId, [answer]);
    }
  }
  return byNode;
}
