import type { Answer } from "./answer";
import type { ConceptGraph } from "./graph";
import { masteryStrength, NO_MASTERY, type NodeMastery } from "./mastery";

/** This many wrong answers in a row at one node count as repeated failure (SPEC section 3, failure routing). */
export const REPEATED_FAILURES = 3;
/** Correct answers at the prerequisite, after the failures, that send the learner back to the failing node. */
export const RECOVERY_CORRECT = 3;

/** An active detour: the learner failed `failingNodeId` repeatedly and practises `prerequisiteId` first. */
export type Detour = { readonly failingNodeId: string; readonly prerequisiteId: string };

/** When the node's latest answers end in at least 3 wrong in a row, the time of the first of them; else undefined. */
function failureStreakStart(answers: readonly Answer[]): Date | undefined {
  let streak = 0;
  let start: Date | undefined;
  for (let index = answers.length - 1; index >= 0; index -= 1) {
    const answer = answers[index];
    if (!answer || answer.correct) {
      break;
    }
    streak += 1;
    start = answer.answeredAt;
  }
  return streak >= REPEATED_FAILURES ? start : undefined;
}

/** The direct prerequisite with the lowest mastery strength. Ties go to the one listed first. */
export function weakestPrerequisite(
  graph: ConceptGraph,
  nodeId: string,
  mastery: ReadonlyMap<string, NodeMastery>,
): string | undefined {
  let weakest: { id: string; strength: number } | undefined;
  for (const id of graph.prerequisites.get(nodeId) ?? []) {
    const strength = masteryStrength(mastery.get(id) ?? NO_MASTERY);
    if (!weakest || strength < weakest.strength) {
      weakest = { id, strength };
    }
  }
  return weakest?.id;
}

/**
 * Find the detour for a node, if one is active. A node with 3 wrong answers in a row as its latest answers sends the
 * learner to its weakest prerequisite, until 3 answers there after the failures are correct. A node without
 * prerequisites never detours.
 *
 * @param answersByNode Answers per node, oldest first, as `groupByNode` returns them.
 */
export function detourFor(
  graph: ConceptGraph,
  nodeId: string,
  answersByNode: ReadonlyMap<string, readonly Answer[]>,
  mastery: ReadonlyMap<string, NodeMastery>,
): Detour | undefined {
  const since = failureStreakStart(answersByNode.get(nodeId) ?? []);
  const prerequisiteId = since && weakestPrerequisite(graph, nodeId, mastery);
  if (!since || !prerequisiteId) {
    return undefined;
  }
  const recovered = (answersByNode.get(prerequisiteId) ?? []).filter(
    (answer) => answer.correct && answer.answeredAt.getTime() >= since.getTime(),
  ).length;
  return recovered >= RECOVERY_CORRECT ? undefined : { failingNodeId: nodeId, prerequisiteId };
}
