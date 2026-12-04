// Generated from src/json/source.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const sourceSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      .describe("Stable kebab-case identifier that lessons and questions cite."),
    title: z.string().min(1).describe("Title of the page or document."),
    publisher: z.string().min(1).describe("Who publishes it, for example Skatteforvaltningen."),
    url: z
      .string()
      .regex(/^https:\/\//)
      .describe("Where to read it."),
    licence: z
      .string()
      .min(1)
      .describe("The terms the content is used under, for example CC BY 4.0, or the publisher's reuse terms."),
    accessedOn: z.string().date().describe("The day the source was last read and checked, as YYYY-MM-DD."),
  })
  .strict()
  .describe("A document that lessons and questions cite, with the licence it is used under.");
export type SourceSchema = z.infer<typeof sourceSchema>;
