import type { NextStep, PathItem } from "@/screen-data/types";

/** Where the big button leads. Lessons and detours open the lesson reader; a checkpoint starts the run. */
export function nextHref(next: Exclude<NextStep, { kind: "complete" }>): `/checkpoint/${string}` | `/lesson/${string}` {
  return next.kind === "checkpoint" ? `/checkpoint/${next.id}` : `/lesson/${next.id}`;
}

/** Where tapping a rung leads: a lesson node opens its lesson; a checkpoint opens only while it is the next step. */
export function itemHref(item: PathItem): `/checkpoint/${string}` | `/lesson/${string}` {
  return item.kind === "checkpoint" ? `/checkpoint/${item.id}` : `/lesson/${item.id}`;
}

/** Whether a rung can be opened: locked rungs never, checkpoints only when they are next. */
export function canOpen(item: PathItem): boolean {
  if (item.status === "locked") return false;
  return item.kind === "lesson" || item.status === "next";
}
