import { dateChrono, defineScheduler, Rating } from "ts-fsrs";
import { schedulerDesiredRetentionMiddleware } from "ts-fsrs/middlewares";
import { FSRS7_DEFAULT_WEIGHTS, FSRS7Model } from "ts-fsrs/models/fsrs-7";
import { type Answer, groupByNode, sortByTime } from "./answer";

/** Target probability of recalling a node when it comes due (SPEC section 3). */
export const TARGET_RETENTION = 0.9;

/** Answers on one node closer together than this count as one review, so one sitting is one FSRS step. */
export const REVIEW_SITTING_MINUTES = 30;

/** Share of correct answers in a sitting at or above which the sitting is graded Hard rather than Again. */
export const HARD_THRESHOLD = 0.5;

const MS_PER_MINUTE = 60_000;

// Default FSRS-7 weights until there are about 1,000 reviews to re-fit them on (SPEC section 3).
const scheduler = defineScheduler({ model: FSRS7Model, chrono: dateChrono })
  .use(schedulerDesiredRetentionMiddleware)
  .create({ config: { weights: FSRS7_DEFAULT_WEIGHTS, fractionalDays: true, desiredRetention: TARGET_RETENTION } });

/** The FSRS memory of one node: stability, difficulty, when it was last reviewed and when it is due. */
export type NodeMemory = ReturnType<typeof scheduler.newCard>;

type Grade = typeof Rating.Again | typeof Rating.Hard | typeof Rating.Good;

/** Split one node's answers (oldest first) into sittings: runs with less than 30 minutes between answers. */
function sittings(answers: readonly Answer[]): Answer[][] {
  const result: Answer[][] = [];
  let current: Answer[] = [];
  for (const answer of answers) {
    const previous = current.at(-1);
    const gap = previous ? answer.answeredAt.getTime() - previous.answeredAt.getTime() : 0;
    if (previous && gap >= REVIEW_SITTING_MINUTES * MS_PER_MINUTE) {
      result.push(current);
      current = [];
    }
    current.push(answer);
  }
  if (current.length > 0) {
    result.push(current);
  }
  return result;
}

/** Grade a sitting: all correct is Good, at least half correct is Hard, anything less is Again. */
export function gradeSitting(correct: readonly boolean[]): Grade {
  const share = correct.filter(Boolean).length / Math.max(correct.length, 1);
  if (share === 1) {
    return Rating.Good;
  }
  return share >= HARD_THRESHOLD ? Rating.Hard : Rating.Again;
}

/**
 * Replay one node's answers through FSRS and return its memory now. Each sitting is one review, timed at its last
 * answer. Returns undefined for a node with no answers: it has never been studied.
 */
export function nodeMemory(answers: readonly Answer[]): NodeMemory | undefined {
  const sorted = sortByTime(answers);
  const first = sorted[0];
  if (!first) {
    return undefined;
  }
  let card = scheduler.newCard({ now: first.answeredAt });
  for (const sitting of sittings(sorted)) {
    const last = sitting.at(-1);
    if (last) {
      const grade = gradeSitting(sitting.map((answer) => answer.correct));
      card = scheduler.review({ card, grade, now: last.answeredAt }).card;
    }
  }
  return card;
}

/** Replay every node's answers through FSRS. Mastery and memory are both derived from the log, never stored. */
export function memoryByNode(answers: readonly Answer[]): Map<string, NodeMemory> {
  const result = new Map<string, NodeMemory>();
  for (const [nodeId, list] of groupByNode(answers)) {
    const memory = nodeMemory(list);
    if (memory) {
      result.set(nodeId, memory);
    }
  }
  return result;
}

/** The predicted probability, from 0 to 1, that the node is recalled at `now`. A never-reviewed node is 0. */
export function retrievability(memory: NodeMemory | undefined, now: Date): number {
  if (!memory?.lastReviewAt) {
    return 0;
  }
  const elapsedDays = Math.max(scheduler.chrono.difference(memory.lastReviewAt, now), 0);
  return scheduler.model.forgettingCurve(memory, elapsedDays);
}

/** Say whether a studied node is due for review at `now`. */
export function isDue(memory: NodeMemory, now: Date): boolean {
  return memory.dueAt.getTime() <= now.getTime();
}

/** The ids of every studied node that is due at `now`, the most forgotten first. */
export function dueNodes(memories: ReadonlyMap<string, NodeMemory>, now: Date): string[] {
  return [...memories]
    .filter(([, memory]) => isDue(memory, now))
    .map(([nodeId, memory]) => ({ nodeId, recall: retrievability(memory, now) }))
    .sort((a, b) => a.recall - b.recall)
    .map(({ nodeId }) => nodeId);
}
