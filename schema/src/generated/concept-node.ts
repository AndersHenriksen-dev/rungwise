// Generated from src/json/concept-node.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const conceptNodeSchema = z
  .object({
    id: z
      .string()
      .regex(new RegExp("^[a-z0-9]+(-[a-z0-9]+)*$"))
      .describe("Stable kebab-case identifier, unique across every area."),
    title: z.string().min(1).describe("Short human-readable name."),
    area: z.string().min(1).describe("The area whose route this node sits on, for example personal-finance-dk."),
  })
  .strict()
  .describe("One concept in the shared graph: one idea, taught by one lesson.");
export type ConceptNodeSchema = z.infer<typeof conceptNodeSchema>;
