import type { Answer } from "./answer";
import { type NodeMemory, retrievability } from "./scheduling";

/** At most this many nodes between two checkpoints; sections come out at 5 or 6 nodes on a long path (SPEC section 3). */
export const MAX_SECTION_SIZE = 6;
/** Questions in one checkpoint attempt, and how many must be correct to pass (SPEC section 3). */
export const CHECKPOINT_QUESTIONS = 10;
export const CHECKPOINT_PASS_MARK = 8;

/**
 * A checkpoint at the end of a section of the path. Its id is the id of the last node in its section, so it stays the
 * same as long as the content keeps that node in place.
 */
export type Checkpoint = {
  readonly id: string;
  /** The nodes of this section, in path order. */
  readonly sectionNodeIds: readonly string[];
  /** Every node on the path up to and including this section: the pool the questions are drawn from. */
  readonly coveredNodeIds: readonly string[];
};

/**
 * Cut a path into sections of at most 6 nodes, as evenly as possible, with a checkpoint after each. A 25-node path
 * gives 5 sections of 5; a 26-node path gives one of 6 and four of 5.
 */
export function placeCheckpoints(path: readonly string[]): Checkpoint[] {
  const count = Math.ceil(path.length / MAX_SECTION_SIZE);
  const checkpoints: Checkpoint[] = [];
  let start = 0;
  for (let index = 0; index < count; index += 1) {
    const size = Math.ceil((path.length - start) / (count - index));
    const sectionNodeIds = path.slice(start, start + size);
    const id = sectionNodeIds.at(-1);
    start += size;
    if (id !== undefined) {
      checkpoints.push({ id, sectionNodeIds, coveredNodeIds: path.slice(0, start) });
    }
  }
  return checkpoints;
}

/** Say whether one finished attempt of 10 passes: 8 or more correct (SPEC section 3). */
export function attemptPasses(correct: number): boolean {
  return correct >= CHECKPOINT_PASS_MARK;
}

/**
 * Say whether a checkpoint has been passed: its answers, taken in order in attempts of 10, include an attempt with at
 * least 8 correct. An unfinished attempt never passes. The app writes an attempt's answers only once all 10 are given,
 * which is what keeps every block of 10 here one whole attempt.
 */
export function isCheckpointPassed(answers: readonly Answer[], checkpointId: string): boolean {
  const results = answers
    .filter((answer) => answer.context === "checkpoint" && answer.checkpointId === checkpointId)
    .sort((a, b) => a.answeredAt.getTime() - b.answeredAt.getTime())
    .map((answer) => answer.correct);
  for (let start = 0; start + CHECKPOINT_QUESTIONS <= results.length; start += CHECKPOINT_QUESTIONS) {
    const correct = results.slice(start, start + CHECKPOINT_QUESTIONS).filter(Boolean).length;
    if (attemptPasses(correct)) {
      return true;
    }
  }
  return false;
}

/**
 * Choose the node for each of the 10 questions in a checkpoint attempt, interleaved across the covered nodes. The
 * least remembered nodes come first and get a second question when there are fewer than 10 nodes; with more than 10,
 * the best remembered are left out.
 */
export function checkpointQuestionNodes(
  checkpoint: Checkpoint,
  memories: ReadonlyMap<string, NodeMemory>,
  now: Date,
): string[] {
  const pool = [...checkpoint.coveredNodeIds].sort(
    (a, b) => retrievability(memories.get(a), now) - retrievability(memories.get(b), now),
  );
  const picks: string[] = [];
  for (let index = 0; pool.length > 0 && index < CHECKPOINT_QUESTIONS; index += 1) {
    const nodeId = pool[index % pool.length];
    if (nodeId !== undefined) {
      picks.push(nodeId);
    }
  }
  return picks;
}
