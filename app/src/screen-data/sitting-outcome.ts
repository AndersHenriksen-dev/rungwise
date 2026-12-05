import { MASTERY_REQUIRED_CORRECT, UNLOCK_STEPS, unlockStepsDone } from "@rungwise/engine";
import type { DepthLevel } from "./types";

/**
 * The sentence under a finished practice sitting: what the sitting changed on the path. A rung unlocks the next one
 * only once apply is mastered (SPEC section 3), so a passed sitting at remember or understand says how many steps are
 * left; without that the first two sittings look like they did nothing.
 *
 * A sitting is `SITTING_SIZE` (4) questions at one depth, so its own score decides that depth: 3 right masters it.
 * Taking the result from the score rather than from the live answer log means the message is right on the first
 * render, before the log has caught up with the last answer.
 *
 * @param depth The depth the sitting practised.
 * @param masteredBefore The node's mastered depths from the log, with or without this sitting's answers.
 * @param correct Right answers in the sitting.
 */
export function sittingMessage(depth: DepthLevel, masteredBefore: ReadonlySet<DepthLevel>, correct: number): string {
  const passed = correct >= MASTERY_REQUIRED_CORRECT;
  const mastered = new Set(masteredBefore);
  if (passed) mastered.add(depth);
  else mastered.delete(depth);
  if (!passed) {
    return "3 of the last 4 right passes this step. Climb again from the path to retry.";
  }
  if (!UNLOCK_STEPS.includes(depth)) {
    return "Rung deepened. Missed questions come back in your reviews.";
  }
  const done = unlockStepsDone(mastered);
  const left = UNLOCK_STEPS.length - done;
  if (left === 0) {
    return "Rung mastered. The next one on the path is open.";
  }
  return `Step ${done} of ${UNLOCK_STEPS.length} done. ${left} more ${left === 1 ? "sitting opens" : "sittings open"} the next rung.`;
}
