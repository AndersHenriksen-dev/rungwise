import type { DepthLevel } from "@rungwise/schema";
import { type Answer, DEPTH_LEVELS, groupByNode, sortByTime } from "./answer";

/** How many recent answers at one depth level decide whether it is mastered (SPEC section 3). */
export const MASTERY_WINDOW = 4;
export const MASTERY_REQUIRED_CORRECT = 3;

/** Mastery of one node: which depth levels are mastered, and the answers behind it per level, oldest first. */
export type NodeMastery = {
  readonly mastered: ReadonlySet<DepthLevel>;
  readonly answersByDepth: ReadonlyMap<DepthLevel, readonly boolean[]>;
};

/** Mastery of a node with no answers yet. */
export const NO_MASTERY: NodeMastery = { mastered: new Set(), answersByDepth: new Map() };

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

/** Work out the mastery of one node from its answers, in any order. */
export function nodeMastery(answers: readonly Answer[]): NodeMastery {
  const answersByDepth = new Map<DepthLevel, boolean[]>();
  for (const answer of sortByTime(answers)) {
    const list = answersByDepth.get(answer.depth) ?? [];
    list.push(answer.correct);
    answersByDepth.set(answer.depth, list);
  }
  const mastered = new Set(DEPTH_LEVELS.filter((depth) => isDepthMastered(answersByDepth.get(depth) ?? [])));
  return { mastered, answersByDepth };
}

/** Work out the mastery of every node that has answers. Nodes without answers are absent; read them as `NO_MASTERY`. */
export function masteryByNode(answers: readonly Answer[]): Map<string, NodeMastery> {
  return new Map([...groupByNode(answers)].map(([nodeId, list]) => [nodeId, nodeMastery(list)]));
}

/** The highest mastered depth level as a number from 1 (remember) to 5 (evaluate), or 0 when none is mastered. */
export function highestMasteredLevel(mastery: NodeMastery): number {
  let highest = 0;
  DEPTH_LEVELS.forEach((depth, index) => {
    if (mastery.mastered.has(depth)) {
      highest = index + 1;
    }
  });
  return highest;
}

/** The lowest depth level that is not mastered yet: what a lesson on this node should practise next. */
export function nextDepthToPractise(mastery: NodeMastery): DepthLevel | undefined {
  return DEPTH_LEVELS.find((depth) => !mastery.mastered.has(depth));
}

/**
 * A strength score from 0 to 1 used to compare nodes: the share of correct answers among the last 4 at each level,
 * averaged over all 5 levels, so an unanswered level counts as 0.
 */
export function masteryStrength(mastery: NodeMastery): number {
  const perLevel = DEPTH_LEVELS.map((depth) => {
    const recent = (mastery.answersByDepth.get(depth) ?? []).slice(-MASTERY_WINDOW);
    return recent.filter(Boolean).length / MASTERY_WINDOW;
  });
  return perLevel.reduce((sum, value) => sum + value, 0) / DEPTH_LEVELS.length;
}
