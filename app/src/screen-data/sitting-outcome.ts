import { UNLOCK_STEPS, unlockStepsDone } from "@rungwise/engine";
import type { DepthLevel } from "./types";

/**
 * The sentence under a finished practice sitting: what the sitting changed on the path. A rung unlocks the next one
 * only once apply is mastered (SPEC section 3), so a passed sitting at remember or understand says how many steps are
 * left; without that the first two sittings look like they did nothing.
 *
 * @param depth The depth the sitting practised.
 * @param mastered The node's mastered depths, with the sitting's answers included.
 */
export function sittingMessage(depth: DepthLevel, mastered: ReadonlySet<DepthLevel>): string {
  if (!mastered.has(depth)) {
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
