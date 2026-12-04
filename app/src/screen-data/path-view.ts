import type { PathPlan } from "@rungwise/engine";
import type { AreaPath, NextStep, PathItem } from "./types";

/** Display names for areas. Packs carry only the area id; an unknown id is shown in a readable form. */
const AREA_TITLES: Readonly<Record<string, string>> = {
  "personal-finance-dk": "Personal finance",
  "sample-maths": "Money maths",
};

/** "personal-finance-dk" becomes "Personal finance dk" when no title is listed. */
export function areaTitle(areaId: string): string {
  const listed = AREA_TITLES[areaId];
  if (listed !== undefined) return listed;
  const words = areaId.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function checkpointTitles(plan: PathPlan): Map<string, string> {
  const ids = plan.items.flatMap((item) => (item.kind === "checkpoint" ? [item.checkpointId] : []));
  return new Map(ids.map((id, index) => [id, `Checkpoint ${index + 1}`]));
}

function nextStep(plan: PathPlan, titleOf: (nodeId: string) => string, checkpoints: Map<string, string>): NextStep {
  const next = plan.next;
  switch (next.kind) {
    case "lesson":
    case "detour":
      return { kind: next.kind, id: next.nodeId, title: titleOf(next.nodeId), depth: next.depth };
    case "checkpoint":
      return {
        kind: "checkpoint",
        id: next.checkpointId,
        title: checkpoints.get(next.checkpointId) ?? "Checkpoint",
        questionNodeIds: next.questionNodeIds,
      };
    case "complete":
      return { kind: "complete" };
  }
}

/**
 * Turn the engine's plan for an area into what the path screen draws. The engine decides every status and the next
 * step; this only adds titles and marks the rung the big button points at.
 *
 * @param titles Node id to title, from the installed content.
 */
export function toAreaPath(plan: PathPlan, areaId: string, titles: ReadonlyMap<string, string>): AreaPath {
  const titleOf = (nodeId: string) => titles.get(nodeId) ?? nodeId;
  const checkpoints = checkpointTitles(plan);
  const next = nextStep(plan, titleOf, checkpoints);
  // A checkpoint's id is the id of its section's last node, so the two kinds are told apart before comparing ids.
  const nextNodeId = next.kind === "lesson" || next.kind === "detour" ? next.id : undefined;
  const nextCheckpointId = next.kind === "checkpoint" ? next.id : undefined;
  const due = new Set(plan.dueReviews);
  const items: PathItem[] = plan.items.map((item) => {
    if (item.kind === "checkpoint") {
      const status =
        item.status === "passed" ? "mastered" : item.checkpointId === nextCheckpointId ? "next" : item.status;
      return {
        id: item.checkpointId,
        kind: "checkpoint",
        title: checkpoints.get(item.checkpointId) ?? "Checkpoint",
        status,
        level: 0,
        due: false,
      };
    }
    const status = item.nodeId === nextNodeId ? "next" : item.status;
    return {
      id: item.nodeId,
      kind: "lesson",
      title: titleOf(item.nodeId),
      status,
      level: item.level,
      due: due.has(item.nodeId),
    };
  });
  return { areaId, areaTitle: areaTitle(areaId), items, next, reviewsDue: plan.dueReviews.length };
}
