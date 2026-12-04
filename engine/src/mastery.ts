/** How many recent answers at one depth level decide whether it is mastered (SPEC section 3). */
export const MASTERY_WINDOW = 4;
export const MASTERY_REQUIRED_CORRECT = 3;

/**
 * Say whether a depth level of a node is mastered: 3 of the last 4 answers at that level are correct.
 *
 * @param answers Correctness of every answer at this level, oldest first.
 */
export function isDepthMastered(answers: readonly boolean[]): boolean {
  const recent = answers.slice(-MASTERY_WINDOW);
  const correct = recent.filter(Boolean).length;
  return correct >= MASTERY_REQUIRED_CORRECT;
}
