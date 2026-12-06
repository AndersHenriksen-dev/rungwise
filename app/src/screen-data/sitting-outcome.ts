import { DEPTH_LEVELS, MASTERY_REQUIRED_CORRECT } from "@rungwise/engine";
import type { DepthLevel } from "./types";

/**
 * The sentence under a finished practice sitting: what it changed on the path. The first passed sitting on a rung opens
 * the next one; later ones take it a level deeper (SPEC section 3).
 *
 * A sitting is 4 questions at one depth, so its own score decides that depth: 3 right masters it. Taking the result
 * from the score rather than from the live answer log means the message is right on the first render, before the log
 * has caught up with the last answer.
 *
 * @param depth The depth the sitting practised.
 * @param masteredBefore The node's mastered depths from the log, with or without this sitting's answers.
 * @param correct Right answers in the sitting.
 */
export function sittingMessage(depth: DepthLevel, masteredBefore: ReadonlySet<DepthLevel>, correct: number): string {
  if (correct < MASTERY_REQUIRED_CORRECT) {
    return `${MASTERY_REQUIRED_CORRECT} of 4 right passes a sitting. Climb again from the path to retry.`;
  }
  const others = [...masteredBefore].filter((level) => level !== depth);
  if (others.length === 0) {
    return "Rung passed. The next one on the path is open.";
  }
  return `Rung deepened to level ${DEPTH_LEVELS.indexOf(depth) + 1} of ${DEPTH_LEVELS.length}.`;
}

/**
 * The banner over a passed sitting: the first pass clears the rung, a later one takes it a level deeper. Undefined for
 * a sitting that did not pass, which gets no banner.
 */
export function sittingBanner(
  depth: DepthLevel,
  masteredBefore: ReadonlySet<DepthLevel>,
  correct: number,
): "Rung cleared!" | "Level up!" | undefined {
  if (correct < MASTERY_REQUIRED_CORRECT) return undefined;
  return [...masteredBefore].some((level) => level !== depth) ? "Level up!" : "Rung cleared!";
}
