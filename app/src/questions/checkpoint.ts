import { CHECKPOINT_PASS_MARK, CHECKPOINT_QUESTIONS } from "@rungwise/engine";

/**
 * How many right answers pass a checkpoint of `total` questions, at the engine's ratio (8 of 10). The stored result
 * comes from the engine's `isCheckpointPassed` over the answer log once the screens read the log; this only words the
 * summary at the end of a run, which may hold fewer than 10 sample questions.
 */
export function passMark(total: number): number {
  return Math.ceil((total * CHECKPOINT_PASS_MARK) / CHECKPOINT_QUESTIONS);
}
