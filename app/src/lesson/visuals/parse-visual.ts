import { type Visual, visualSchema } from "@rungwise/schema";
import { parse } from "yaml";

/** Same cap as the content check (src/app/config/content/visuals.yaml): a pack from storage is not trusted to be small. */
const MAX_BLOCK_CHARS = 4000;

/**
 * Reads the YAML inside a ```visual block. Returns `undefined` for a block that does not parse or does not match the
 * schema, so one broken picture leaves the rest of the lesson readable; the content checker refuses such a block
 * before it ships.
 */
export function parseVisual(source: string): Visual | undefined {
  if (source.length > MAX_BLOCK_CHARS) return undefined;
  try {
    const result = visualSchema.safeParse(parse(source));
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}
