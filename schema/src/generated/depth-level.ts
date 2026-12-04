// Generated from src/json/depth-level.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const depthLevelSchema = z
  .enum(["remember", "understand", "apply", "analyse", "evaluate"])
  .describe("A depth level of a node, following Bloom's taxonomy from the lowest to the highest.");
export type DepthLevelSchema = z.infer<typeof depthLevelSchema>;
