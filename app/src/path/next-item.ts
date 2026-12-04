import type { NextStep, PathItem } from "@/screen-data/types";

/**
 * Every screen below a path carries its area in the URL (`?area=`), so finishing a sitting or a checkpoint returns to
 * the path it started from, and a checkpoint can ask that path for its questions.
 */
type Href = `/checkpoint/${string}` | `/lesson/${string}`;

/** The path screen for an area, or the picker when the area is not known. */
export function pathHref(areaId: string | undefined): "/" | `/area/${string}` {
  return areaId === undefined ? "/" : `/area/${areaId}`;
}

/** Where the big button leads. Lessons and detours open the lesson reader; a checkpoint starts the run. */
export function nextHref(next: Exclude<NextStep, { kind: "complete" }>, areaId: string): Href {
  return next.kind === "checkpoint" ? `/checkpoint/${next.id}?area=${areaId}` : `/lesson/${next.id}?area=${areaId}`;
}

/** Where tapping a rung leads: a lesson node opens its lesson; a checkpoint opens only while it is the next step. */
export function itemHref(item: PathItem, areaId: string): Href {
  return item.kind === "checkpoint" ? `/checkpoint/${item.id}?area=${areaId}` : `/lesson/${item.id}?area=${areaId}`;
}

/** Whether a rung can be opened: locked rungs never, checkpoints only when they are next. */
export function canOpen(item: PathItem): boolean {
  if (item.status === "locked") return false;
  return item.kind === "lesson" || item.status === "next";
}
