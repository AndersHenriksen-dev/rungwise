/** A 32-bit hash of a string, so the same question id always gives the same shuffle. */
function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  return hash >>> 0;
}

/** Mulberry32: a tiny seeded random number generator, good enough for shuffling a handful of items. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The items in a shuffled order that depends only on `seed`, and never the original order when there are two or
 * more items, so an ordering question never starts solved.
 */
export function shuffleStable<T>(items: readonly T[], seed: string): T[] {
  const random = seededRandom(hashString(seed));
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  const unchanged = result.every((item, index) => item === items[index]);
  if (unchanged && result.length > 1) result.push(result.shift() as T);
  return result;
}
