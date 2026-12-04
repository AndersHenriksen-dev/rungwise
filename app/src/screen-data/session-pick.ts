import { type Question as PackQuestion, questionSchema } from "@rungwise/schema";
import type { DepthLevel } from "./types";

/** Questions in one practice sitting: 4, so a sitting can decide mastery at one level (3 of the last 4, SPEC section 3). */
export const SITTING_SIZE = 4;

/** Parse stored question bodies, keeping the ones that match the schema. */
export function parseQuestions(raws: readonly unknown[]): PackQuestion[] {
  return raws.flatMap((raw) => {
    const parsed = questionSchema.safeParse(raw);
    return parsed.success ? [parsed.data] : [];
  });
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

const DEPTH_ORDER: readonly DepthLevel[] = ["remember", "understand", "apply", "analyse", "evaluate"];

/**
 * The depth a sitting practises: the lowest depth the node has questions for that is not mastered yet. Depths the node
 * has no questions for are skipped, so a node without a "remember" question does not stall there. Once every depth
 * with questions is mastered, the highest one.
 */
export function sittingDepth(
  questions: readonly PackQuestion[],
  mastered: ReadonlySet<DepthLevel>,
): DepthLevel | undefined {
  const available = DEPTH_ORDER.filter((depth) => questions.some((question) => question.depth === depth));
  return available.find((depth) => !mastered.has(depth)) ?? available.at(-1);
}

/**
 * The questions for one practice sitting on a node: 4 at the sitting's depth, so one sitting can master it (3 of the
 * last 4). A depth with fewer than 4 questions repeats them; templated questions draw new numbers each time.
 */
export function pickSitting(
  questions: readonly PackQuestion[],
  mastered: ReadonlySet<DepthLevel>,
  random: () => number,
): PackQuestion[] {
  const depth = sittingDepth(questions, mastered);
  const pool = shuffled(
    questions.filter((question) => question.depth === depth),
    random,
  );
  if (pool.length === 0) return [];
  return Array.from({ length: SITTING_SIZE }, (_, i) => pool[i % pool.length] as PackQuestion);
}

/**
 * One question per checkpoint node, in the engine's order. A node listed twice gets a different question the second
 * time while it has one.
 */
export function pickCheckpoint(
  questions: readonly PackQuestion[],
  nodeIds: readonly string[],
  random: () => number,
): PackQuestion[] {
  const used = new Set<string>();
  return nodeIds.flatMap((nodeId) => {
    const own = shuffled(
      questions.filter((question) => question.nodeId === nodeId),
      random,
    );
    const pick = own.find((question) => !used.has(question.id)) ?? own[0];
    if (pick === undefined) return [];
    used.add(pick.id);
    return [pick];
  });
}
