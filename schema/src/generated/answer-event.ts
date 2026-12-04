// Generated from src/json/answer-event.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const answerEventSchema = z
  .object({
    id: z
      .string()
      .regex(new RegExp("^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$"))
      .describe(
        "UUIDv7 made on the device, so ids sort by creation time and a resend is recognised as the same event.",
      ),
    questionId: z.string().min(1),
    nodeId: z.string().min(1),
    depth: z
      .enum(["remember", "understand", "apply", "analyse", "evaluate"])
      .describe(
        "The question's depth level. Inline rather than a $ref, because the generator does not resolve references across files.",
      ),
    format: z.enum(["multipleChoice", "numeric", "ordering", "spotTheError", "scenario", "freeText"]),
    context: z
      .enum(["lesson", "review", "checkpoint"])
      .describe("Where the answer was given: a new lesson, a spaced review or a checkpoint."),
    checkpointId: z
      .string()
      .min(1)
      .describe("Set on checkpoint answers only: the id of the last node the checkpoint covers.")
      .optional(),
    correct: z.boolean(),
    answeredAt: z.string().datetime({ offset: true }).describe("When the answer was given, ISO 8601 with a time zone."),
    deviceId: z
      .string()
      .min(1)
      .describe("A random id per install, so a merged log still says where each answer came from."),
    response: z
      .any()
      .describe(
        "What was answered, in the question format's own shape. Kept for the stats screen and later re-grading.",
      )
      .optional(),
  })
  .strict()
  .describe(
    "One answer to one question: a row in the append-only event log that the phone writes and Supabase stores. Mastery and FSRS state are recomputed from these, so a row is never changed after it is written.",
  );
export type AnswerEventSchema = z.infer<typeof answerEventSchema>;
