import type { DepthLevel } from "@rungwise/schema";
import { type Answer, DEPTH_LEVELS, groupByNode } from "./answer";
import { type Checkpoint, checkpointQuestionNodes, isCheckpointPassed, placeCheckpoints } from "./checkpoints";
import { areaPath, type ConceptGraph } from "./graph";
import { highestMasteredLevel, masteryByNode, NO_MASTERY, type NodeMastery, nextDepthToPractise } from "./mastery";
import { rankScore } from "./rank";
import { type Detour, detourFor } from "./routing";
import { dueNodes, memoryByNode, type NodeMemory } from "./scheduling";

/**
 * Say whether a node is passed: one depth level mastered, which one passed sitting does (3 of 4 right). A passed node
 * unlocks the nodes that depend on it; later sittings deepen it (SPEC section 3).
 */
export function isNodePassed(mastered: ReadonlySet<DepthLevel>): boolean {
  return mastered.size > 0;
}

/** A detour practises the prerequisite at most up to this level, the one that proves it can be used. */
const DETOUR_DEPTH_CAP: DepthLevel = "apply";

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

/** Say whether a node's own prerequisites are all passed. Checkpoints are checked by `planPath`. */
export function prerequisitesMet(graph: ConceptGraph, nodeId: string, state: LearnerState): boolean {
  return (graph.prerequisites.get(nodeId) ?? []).every((id) => isNodePassed(masteryOf(state, id).mastered));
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
      const mastered = isNodePassed(mastery.mastered);
      const unlocked = !blockedByCheckpoint && prerequisitesMet(graph, nodeId, state);
      sectionMastered &&= mastered;
      if (unlocked) {
        open.add(nodeId);
      }
      const status = !unlocked ? "locked" : mastered ? "mastered" : "open";
      items.push({ kind: "node", nodeId, status, level: highestMasteredLevel(mastery) });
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
  return next && DEPTH_LEVELS.indexOf(next) <= DEPTH_LEVELS.indexOf(DETOUR_DEPTH_CAP) ? next : DETOUR_DEPTH_CAP;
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
  // Climb first: the earliest open node not yet passed. Then deepen passed nodes level by level.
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
 * reviews and the rank. A node opens when its prerequisites are passed and every checkpoint before it is
 * passed. The next step is, in order: a detour to a weak prerequisite after repeated failure, an open checkpoint, the
 * earliest open node not yet passed, then deepening open nodes to the next level.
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
