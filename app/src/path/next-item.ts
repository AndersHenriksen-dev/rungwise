import type { AreaPath, PathItem } from "@/screen-data/types";

/**
 * The rung the big button starts: the first item marked "next", else the first one due for review. Which node is next
 * is the engine's call; this only reads its answer off the path.
 */
export function nextItem(path: AreaPath): PathItem | undefined {
  return path.items.find((item) => item.status === "next") ?? path.items.find((item) => item.status === "due");
}

/** Where a path item's button leads: a checkpoint run or the lesson reader. */
export function itemHref(item: PathItem): `/checkpoint/${string}` | `/lesson/${string}` {
  return item.kind === "checkpoint" ? `/checkpoint/${item.id}` : `/lesson/${item.id}`;
}
