import type { NextStep, PathItem } from "@/screen-data/types";

/**
 * Every screen below a path carries its area in the URL (`?area=`), so finishing a sitting or a checkpoint returns to
 * the path it started from, and a checkpoint can ask that path for its questions.
 */
type Href = `/checkpoint/${string}` | `/lesson/${string}`;

/** Area ids are lower-case slugs, as the content factory writes them. */
const AREA_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * An area id from a URL, or `undefined` when it is missing or not a slug. `?area=` can come from a deep link, so it is
 * checked before it is put into another URL.
 */
export function areaParam(value: string | undefined): string | undefined {
  return value !== undefined && AREA_ID.test(value) ? value : undefined;
}

/** `?area=<id>` for a valid area, or nothing. */
export function areaQuery(areaId: string | undefined): string {
  const area = areaParam(areaId);
  return area === undefined ? "" : `?area=${area}`;
}

/** The path screen for an area, or the home screen when the area is not known. */
export function pathHref(areaId: string | undefined): "/" | `/area/${string}` {
  const area = areaParam(areaId);
  return area === undefined ? "/" : `/area/${area}`;
}

/** Where the big button leads. Lessons and detours open the lesson reader; a checkpoint starts the run. */
export function nextHref(next: Exclude<NextStep, { kind: "complete" }>, areaId: string): Href {
  return next.kind === "checkpoint"
    ? `/checkpoint/${next.id}${areaQuery(areaId)}`
    : `/lesson/${next.id}${areaQuery(areaId)}`;
}

/** Where tapping a rung leads: a lesson node opens its lesson; a checkpoint opens only while it is the next step. */
export function itemHref(item: PathItem, areaId: string): Href {
  return item.kind === "checkpoint"
    ? `/checkpoint/${item.id}${areaQuery(areaId)}`
    : `/lesson/${item.id}${areaQuery(areaId)}`;
}

/** Whether a rung can be opened: locked rungs never, checkpoints only when they are next. */
export function canOpen(item: PathItem): boolean {
  if (item.status === "locked") return false;
  return item.kind === "lesson" || item.status === "next";
}
