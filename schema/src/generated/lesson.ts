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
    body: z
      .string()
      .min(1)
      .describe(
        "The lesson as Markdown. Maths is plain text with Unicode symbols such as the multiplication sign and superscripts, not LaTeX.",
      ),
    sources: z.array(z.string()).min(1).describe("Ids of the sources the lesson relies on."),
    validAsOf: z.string().date().describe("The day the content was last checked against its sources, as YYYY-MM-DD."),
  })
  .strict()
  .describe("The reading for one node: up to about 1,000 words of Markdown with derivations and worked examples.");
export type LessonSchema = z.infer<typeof lessonSchema>;
