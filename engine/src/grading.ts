/**
 * Whether an answer is right, for the formats where that takes more than comparing two indexes. The choice formats
 * (multiple choice, spot the error, scenario) are right when the picked option is the correct one.
 */

/** How far a typed number may be from the exact one, as in the schema's `NumericAnswer.tolerance`. */
export type Tolerance = { readonly absolute: number } | { readonly relative: number };

/** Allowance for float noise, so 0.1 + 0.2 never fails an answer of 0.3. */
const FLOAT_EPSILON = 1e-9;

/**
 * Say whether a typed number is within the tolerance of the expected one.
 *
 * @param value What I typed.
 * @param expected The exact answer, from evaluating the question's answer expression.
 * @param tolerance An absolute difference in the question's unit, or a fraction of `expected` (0.005 is 0.5%).
 */
export function isNumberCorrect(value: number, expected: number, tolerance: Tolerance): boolean {
  if (!Number.isFinite(value) || !Number.isFinite(expected)) return false;
  const allowed = "absolute" in tolerance ? tolerance.absolute : tolerance.relative * Math.abs(expected);
  return Math.abs(value - expected) <= allowed + FLOAT_EPSILON;
}

/**
 * Say whether steps were put in the correct order.
 *
 * @param given The order I chose, first step first.
 * @param correct The correct order.
 */
export function isOrderCorrect(given: readonly string[], correct: readonly string[]): boolean {
  return given.length === correct.length && given.every((step, index) => step === correct[index]);
}
