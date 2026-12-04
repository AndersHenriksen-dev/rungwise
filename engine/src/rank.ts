import { highestMasteredLevel, type NodeMastery } from "./mastery";
import { type NodeMemory, retrievability, TARGET_RETENTION } from "./scheduling";

/**
 * The rank score: over all nodes, the sum of the highest mastered depth level (1 to 5), counting a node only while
 * its predicted recall is at or above the 90% target. Forgetting lowers it; there is no XP (SPEC section 3).
 */
export function rankScore(
  mastery: ReadonlyMap<string, NodeMastery>,
  memories: ReadonlyMap<string, NodeMemory>,
  now: Date,
): number {
  let score = 0;
  for (const [nodeId, nodeMastery] of mastery) {
    if (retrievability(memories.get(nodeId), now) >= TARGET_RETENTION) {
      score += highestMasteredLevel(nodeMastery);
    }
  }
  return score;
}
