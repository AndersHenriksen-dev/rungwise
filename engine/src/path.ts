import type { DepthLevel } from "@rungwise/schema";
import { type Answer, DEPTH_LEVELS, groupByNode } from "./answer";
import { type Checkpoint, checkpointQuestionNodes, isCheckpointPassed, placeCheckpoints } from "./checkpoints";
import { areaPath, type ConceptGraph } from "./graph";
import { highestMasteredLevel, masteryByNode, NO_MASTERY, type NodeMastery, nextDepthToPractise } from "./mastery";
import { rankScore } from "./rank";
import { type Detour, detourFor } from "./routing";
import { dueNodes, memoryByNode, type NodeMemory } from "./scheduling";

/** The depth level every prerequisite must be mastered at before a node unlocks (SPEC section 3). */
export const UNLOCK_DEPTH: DepthLevel = "apply";

/** The depth levels a node is practised through, lowest first, before it unlocks what comes after it. */
export const UNLOCK_STEPS: readonly DepthLevel[] = DEPTH_LEVELS.slice(0, DEPTH_LEVELS.indexOf(UNLOCK_DEPTH) + 1);

/**
 * How many unlock steps of a node are done, from 0 to `UNLOCK_STEPS.length`, so the path can show progress before the
 * node unlocks anything. Mastering apply alone unlocks, so it counts as every step done.
 */
export function unlockStepsDone(mastered: ReadonlySet<DepthLevel>): number {
  return mastered.has(UNLOCK_DEPTH) ? UNLOCK_STEPS.length : UNLOCK_STEPS.filter((depth) => mastered.has(depth)).length;
}

/** Everything the engine derives from the answer log. Rebuilt from the log, never stored as the source of truth. */
export type LearnerState = {
  readonly answers: readonly Answer[];
  readonly answersByNode: ReadonlyMap<string, readonly Answer[]>;
  readonly mastery: ReadonlyMap<string, NodeMastery>;
  readonly memories: ReadonlyMap<string, NodeMemory>;
};

/** One stop on the path: a node or a checkpoint, with what the main screen needs to draw it. */
export type PathItem =
  | {
      readonly kind: "node";
      readonly nodeId: string;
      readonly status: "locked" | "open" | "mastered";
      /** Highest mastered depth level, 0 to 5. */
      readonly level: number;
      /** Unlock steps done, 0 to 3: see `unlockStepsDone`. */
      readonly steps: number;
    }
  | { readonly kind: "checkpoint"; readonly checkpointId: string; readonly status: "locked" | "open" | "passed" };

/** What the main screen offers next: always exactly one thing. */
export type NextStep =
  | { readonly kind: "detour"; readonly nodeId: string; readonly depth: DepthLevel; readonly failingNodeId: string }
  | { readonly kind: "checkpoint"; readonly checkpointId: string; readonly questionNodeIds: readonly string[] }
  | { readonly kind: "lesson"; readonly nodeId: string; readonly depth: DepthLevel }
  | { readonly kind: "complete" };

/** The whole main screen in one value. */
export type PathPlan = {
  readonly items: readonly PathItem[];
  readonly next: NextStep;
  /** Studied nodes due for review now, the most forgotten first. */
  readonly dueReviews: readonly string[];
  readonly rank: number;
};

/** Derive mastery and FSRS memory for every node from the answer log. */
export function learnerState(answers: readonly Answer[]): LearnerState {
  return {
    answers,
    answersByNode: groupByNode(answers),
    mastery: masteryByNode(answers),
    memories: memoryByNode(answers),
  };
}

function masteryOf(state: LearnerState, nodeId: string): NodeMastery {
  return state.mastery.get(nodeId) ?? NO_MASTERY;
}

/** Say whether a node's own prerequisites are all mastered at apply. Checkpoints are checked by `planPath`. */
export function prerequisitesMet(graph: ConceptGraph, nodeId: string, state: LearnerState): boolean {
  return (graph.prerequisites.get(nodeId) ?? []).every((id) => masteryOf(state, id).mastered.has(UNLOCK_DEPTH));
}

/** Lay out the path: nodes and checkpoints in order, each with its status. */
function pathItems(
  graph: ConceptGraph,
  checkpoints: readonly Checkpoint[],
  state: LearnerState,
): { items: PathItem[]; open: Set<string> } {
  const items: PathItem[] = [];
  const open = new Set<string>();
  let blockedByCheckpoint = false;
  for (const checkpoint of checkpoints) {
    let sectionMastered = true;
    for (const nodeId of checkpoint.sectionNodeIds) {
      const mastery = masteryOf(state, nodeId);
      const mastered = mastery.mastered.has(UNLOCK_DEPTH);
      const unlocked = !blockedByCheckpoint && prerequisitesMet(graph, nodeId, state);
      sectionMastered &&= mastered;
      if (unlocked) {
        open.add(nodeId);
      }
      const status = !unlocked ? "locked" : mastered ? "mastered" : "open";
      items.push({
        kind: "node",
        nodeId,
        status,
        level: highestMasteredLevel(mastery),
        steps: unlockStepsDone(mastery.mastered),
      });
    }
    const passed = isCheckpointPassed(state.answers, checkpoint.id);
    const status = passed ? "passed" : !blockedByCheckpoint && sectionMastered ? "open" : "locked";
    items.push({ kind: "checkpoint", checkpointId: checkpoint.id, status });
    blockedByCheckpoint ||= !passed;
  }
  return { items, open };
}

/** The first active detour among the open nodes, in path order. */
function firstDetour(graph: ConceptGraph, open: ReadonlySet<string>, state: LearnerState): Detour | undefined {
  for (const nodeId of open) {
    const detour = detourFor(graph, nodeId, state.answersByNode, state.mastery);
    if (detour) {
      return detour;
    }
  }
  return undefined;
}

/** On a detour, practise the lowest unmastered level up to apply, or apply itself when those are all mastered. */
function detourDepth(mastery: NodeMastery): DepthLevel {
  const next = nextDepthToPractise(mastery);
  return next && next !== "analyse" && next !== "evaluate" ? next : UNLOCK_DEPTH;
}

function chooseNext(
  graph: ConceptGraph,
  checkpoints: readonly Checkpoint[],
  layout: { items: readonly PathItem[]; open: ReadonlySet<string> },
  state: LearnerState,
  now: Date,
): NextStep {
  const detour = firstDetour(graph, layout.open, state);
  if (detour) {
    const depth = detourDepth(masteryOf(state, detour.prerequisiteId));
    return { kind: "detour", nodeId: detour.prerequisiteId, depth, failingNodeId: detour.failingNodeId };
  }
  const openIds = new Set(
    layout.items.flatMap((item) => (item.kind === "checkpoint" && item.status === "open" ? [item.checkpointId] : [])),
  );
  const checkpoint = checkpoints.find((candidate) => openIds.has(candidate.id));
  if (checkpoint) {
    const questionNodeIds = checkpointQuestionNodes(checkpoint, state.memories, now);
    return { kind: "checkpoint", checkpointId: checkpoint.id, questionNodeIds };
  }
  // Climb first: the earliest open node not yet mastered at apply. Then deepen mastered nodes to analyse and evaluate.
  for (const item of layout.items) {
    if (item.kind === "node" && item.status === "open") {
      const depth = nextDepthToPractise(masteryOf(state, item.nodeId));
      if (depth) {
        return { kind: "lesson", nodeId: item.nodeId, depth };
      }
    }
  }
  for (const nodeId of layout.open) {
    const depth = nextDepthToPractise(masteryOf(state, nodeId));
    if (depth) {
      return { kind: "lesson", nodeId, depth };
    }
  }
  return { kind: "complete" };
}

/**
 * Plan the main screen for one area: the path with each node's and checkpoint's status, the next best step, the due
 * reviews and the rank. A node opens when its prerequisites are mastered at apply and every checkpoint before it is
 * passed. The next step is, in order: a detour to a weak prerequisite after repeated failure, an open checkpoint, the
 * earliest open node not yet mastered at apply, then deepening open nodes to analyse and evaluate.
 */
export function planPath(graph: ConceptGraph, area: string, answers: readonly Answer[], now: Date): PathPlan {
  const state = learnerState(answers);
  const checkpoints = placeCheckpoints(areaPath(graph, area));
  const layout = pathItems(graph, checkpoints, state);
  return {
    items: layout.items,
    next: chooseNext(graph, checkpoints, layout, state, now),
    dueReviews: dueNodes(state.memories, now),
    rank: rankScore(state.mastery, state.memories, now),
  };
}
