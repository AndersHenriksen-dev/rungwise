// Generated from src/json/lesson.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const lessonSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      .describe("Stable identifier; equal to the node id, since each node has one lesson."),
    nodeId: z.string().min(1).describe("Id of the node the lesson teaches."),
    title: z.string().min(1).describe("Heading shown above the lesson."),
    useWhen: z
      .string()
      .min(1)
      .describe("One sentence naming the work situation the lesson is for, shown above it and in the Notes tab.")
      .optional(),
    body: z
      .string()
      .min(1)
      .describe(
        "The lesson as Markdown. Maths is plain text with Unicode symbols such as the multiplication sign and superscripts, not LaTeX.",
      ),
    reference: z
      .object({
        kind: z
          .enum(["toolkit", "overview"])
          .describe("toolkit for a proven method, formula, checklist or template; overview for a map of a field."),
        title: z
          .string()
          .min(1)
          .describe("The card's heading; for a toolkit, the method's name as its source gives it."),
        body: z.string().min(1).describe("The card as Markdown, in the same subset as the lesson body."),
        sources: z
          .array(z.string())
          .min(1)
          .describe("Ids of the sources the card relies on; for a toolkit, where the method is published."),
      })
      .strict()
      .describe(
        "An optional card to come back to: a toolkit (a named, published method, used as its source states it) or an overview of a field.",
      )
      .optional(),
    sources: z.array(z.string()).min(1).describe("Ids of the sources the lesson relies on."),
    validAsOf: z.string().date().describe("The day the content was last checked against its sources, as YYYY-MM-DD."),
  })
  .strict()
  .describe("The reading for one node: up to about 1,000 words of Markdown with derivations and worked examples.");
export type LessonSchema = z.infer<typeof lessonSchema>;
