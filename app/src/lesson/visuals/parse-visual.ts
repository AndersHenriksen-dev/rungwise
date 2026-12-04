import { type Visual, visualSchema } from "@rungwise/schema";
import { parse } from "yaml";

/**
 * Reads the YAML inside a ```visual block. Returns `undefined` for a block that does not parse or does not match the
 * schema, so one broken picture leaves the rest of the lesson readable; the content checker refuses such a block
 * before it ships.
 */
export function parseVisual(source: string): Visual | undefined {
  try {
    const result = visualSchema.safeParse(parse(source));
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}
