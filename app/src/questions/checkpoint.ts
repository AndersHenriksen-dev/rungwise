/**
 * Share of checkpoint questions that must be right to pass: 8 of 10 (SPEC section 3). Moves to the engine's
 * checkpoint module when it lands, which also decides what passing unlocks.
 */
export const CHECKPOINT_PASS_SHARE = 0.8;

/** How many right answers pass a checkpoint of `total` questions. */
export function passMark(total: number): number {
  return Math.ceil(total * CHECKPOINT_PASS_SHARE);
}
