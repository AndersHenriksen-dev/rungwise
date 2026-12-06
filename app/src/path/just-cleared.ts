/**
 * The rung I have just cleared, handed from the end of a sitting or checkpoint to the path screen, so the path can
 * light that rung up as I arrive. Read once: a second visit to the path is quiet.
 */
let cleared: string | null = null;

/** The key a rung is known by here, the same for the sender and the path. */
export function rungKey(kind: "lesson" | "checkpoint", id: string): string {
  return `${kind}:${id}`;
}

/** Marks a rung as just cleared. */
export function markCleared(key: string): void {
  cleared = key;
}

/** The rung just cleared, if any, and forgets it. */
export function takeCleared(): string | null {
  const key = cleared;
  cleared = null;
  return key;
}
