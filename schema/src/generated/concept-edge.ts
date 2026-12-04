// Generated from src/json/concept-edge.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const conceptEdgeSchema = z
  .object({
    from: z.string().min(1).describe("Id of the prerequisite node."),
    to: z.string().min(1).describe("Id of the node that depends on it."),
  })
  .strict()
  .describe("A prerequisite link in the concept graph: the node `from` must be learned before the node `to`.");
export type ConceptEdgeSchema = z.infer<typeof conceptEdgeSchema>;
