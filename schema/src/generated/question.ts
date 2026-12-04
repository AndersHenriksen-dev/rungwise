// Generated from src/json/question.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const questionSchema = z
  .union([
    z
      .object({
        id: z
          .string()
          .regex(/^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/)
          .describe("Stable identifier: the node id, a slash, then a kebab-case slug unique within the node."),
        nodeId: z.string().min(1).describe("Id of the node the question tests."),
        depth: z
          .enum(["remember", "understand", "apply", "analyse", "evaluate"])
          .describe("A depth level of a node, following Bloom's taxonomy from the lowest to the highest."),
        prompt: z.string().min(1).describe("The question text. May hold {name} or {name:format} placeholders."),
        explanation: z
          .string()
          .min(1)
          .describe("Shown after answering: why the right answer is right. May hold placeholders."),
        params: z
          .record(
            z.string(),
            z.union([
              z
                .object({ min: z.number(), max: z.number(), step: z.number().gt(0) })
                .strict()
                .describe("min + k * step for a uniform whole k, so max is reachable when it lies on the grid."),
              z
                .object({ values: z.array(z.number()).min(1) })
                .strict()
                .describe("One of these values, uniformly."),
            ]),
          )
          .describe("Parameters drawn fresh on every attempt, by name.")
          .optional(),
        derived: z
          .record(
            z.string(),
            z
              .string()
              .describe(
                "Arithmetic over parameter and derived names: numbers, + - * / **, parentheses, and ln, log10, exp, sqrt, abs, min, max, floor, ceil, round(x, n).",
              ),
          )
          .describe("Values computed from the parameters, by name, evaluated in the order written.")
          .optional(),
        sources: z
          .array(z.string())
          .describe("Ids of the sources the question relies on, when they differ from the lesson's.")
          .optional(),
        format: z.literal("multipleChoice"),
        options: z
          .array(
            z
              .object({
                text: z.string().min(1).describe("The option text. May hold placeholders."),
                correct: z.boolean(),
              })
              .strict(),
          )
          .min(3)
          .max(5)
          .describe("Exactly one option is correct. The app shuffles them."),
      })
      .strict()
      .describe("Pick the one correct option."),
    z
      .object({
        id: z
          .string()
          .regex(/^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/)
          .describe("Stable identifier: the node id, a slash, then a kebab-case slug unique within the node."),
        nodeId: z.string().min(1).describe("Id of the node the question tests."),
        depth: z
          .enum(["remember", "understand", "apply", "analyse", "evaluate"])
          .describe("A depth level of a node, following Bloom's taxonomy from the lowest to the highest."),
        prompt: z.string().min(1).describe("The question text. May hold {name} or {name:format} placeholders."),
        explanation: z
          .string()
          .min(1)
          .describe("Shown after answering: why the right answer is right. May hold placeholders."),
        params: z
          .record(
            z.string(),
            z.union([
              z
                .object({ min: z.number(), max: z.number(), step: z.number().gt(0) })
                .strict()
                .describe("min + k * step for a uniform whole k, so max is reachable when it lies on the grid."),
              z
                .object({ values: z.array(z.number()).min(1) })
                .strict()
                .describe("One of these values, uniformly."),
            ]),
          )
          .describe("Parameters drawn fresh on every attempt, by name.")
          .optional(),
        derived: z
          .record(
            z.string(),
            z
              .string()
              .describe(
                "Arithmetic over parameter and derived names: numbers, + - * / **, parentheses, and ln, log10, exp, sqrt, abs, min, max, floor, ceil, round(x, n).",
              ),
          )
          .describe("Values computed from the parameters, by name, evaluated in the order written.")
          .optional(),
        sources: z
          .array(z.string())
          .describe("Ids of the sources the question relies on, when they differ from the lesson's.")
          .optional(),
        format: z.literal("numeric"),
        answer: z
          .object({
            expression: z
              .string()
              .describe(
                "Arithmetic over parameter and derived names: numbers, + - * / **, parentheses, and ln, log10, exp, sqrt, abs, min, max, floor, ceil, round(x, n).",
              ),
            unit: z.string().min(1).describe("Shown next to the number pad, for example kr, % or years.").optional(),
            tolerance: z
              .union([
                z.object({ absolute: z.number().gt(0) }).strict(),
                z.object({ relative: z.number().gt(0) }).strict(),
              ])
              .describe("How far the typed answer may be from the exact one."),
          })
          .strict(),
      })
      .strict()
      .describe("Type a number on the number pad."),
    z
      .object({
        id: z
          .string()
          .regex(/^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/)
          .describe("Stable identifier: the node id, a slash, then a kebab-case slug unique within the node."),
        nodeId: z.string().min(1).describe("Id of the node the question tests."),
        depth: z
          .enum(["remember", "understand", "apply", "analyse", "evaluate"])
          .describe("A depth level of a node, following Bloom's taxonomy from the lowest to the highest."),
        prompt: z.string().min(1).describe("The question text. May hold {name} or {name:format} placeholders."),
        explanation: z
          .string()
          .min(1)
          .describe("Shown after answering: why the right answer is right. May hold placeholders."),
        params: z
          .record(
            z.string(),
            z.union([
              z
                .object({ min: z.number(), max: z.number(), step: z.number().gt(0) })
                .strict()
                .describe("min + k * step for a uniform whole k, so max is reachable when it lies on the grid."),
              z
                .object({ values: z.array(z.number()).min(1) })
                .strict()
                .describe("One of these values, uniformly."),
            ]),
          )
          .describe("Parameters drawn fresh on every attempt, by name.")
          .optional(),
        derived: z
          .record(
            z.string(),
            z
              .string()
              .describe(
                "Arithmetic over parameter and derived names: numbers, + - * / **, parentheses, and ln, log10, exp, sqrt, abs, min, max, floor, ceil, round(x, n).",
              ),
          )
          .describe("Values computed from the parameters, by name, evaluated in the order written.")
          .optional(),
        sources: z
          .array(z.string())
          .describe("Ids of the sources the question relies on, when they differ from the lesson's.")
          .optional(),
        format: z.literal("ordering"),
        steps: z.array(z.string()).min(3).max(7).describe("The steps in the correct order. The app shuffles them."),
      })
      .strict()
      .describe("Put the steps in order."),
    z
      .object({
        id: z
          .string()
          .regex(/^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/)
          .describe("Stable identifier: the node id, a slash, then a kebab-case slug unique within the node."),
        nodeId: z.string().min(1).describe("Id of the node the question tests."),
        depth: z
          .enum(["remember", "understand", "apply", "analyse", "evaluate"])
          .describe("A depth level of a node, following Bloom's taxonomy from the lowest to the highest."),
        prompt: z.string().min(1).describe("The question text. May hold {name} or {name:format} placeholders."),
        explanation: z
          .string()
          .min(1)
          .describe("Shown after answering: why the right answer is right. May hold placeholders."),
        params: z
          .record(
            z.string(),
            z.union([
              z
                .object({ min: z.number(), max: z.number(), step: z.number().gt(0) })
                .strict()
                .describe("min + k * step for a uniform whole k, so max is reachable when it lies on the grid."),
              z
                .object({ values: z.array(z.number()).min(1) })
                .strict()
                .describe("One of these values, uniformly."),
            ]),
          )
          .describe("Parameters drawn fresh on every attempt, by name.")
          .optional(),
        derived: z
          .record(
            z.string(),
            z
              .string()
              .describe(
                "Arithmetic over parameter and derived names: numbers, + - * / **, parentheses, and ln, log10, exp, sqrt, abs, min, max, floor, ceil, round(x, n).",
              ),
          )
          .describe("Values computed from the parameters, by name, evaluated in the order written.")
          .optional(),
        sources: z
          .array(z.string())
          .describe("Ids of the sources the question relies on, when they differ from the lesson's.")
          .optional(),
        format: z.literal("spotTheError"),
        lines: z.array(z.string()).min(3).max(8).describe("The worked solution, one step per line."),
        errorLine: z.number().int().gte(0).describe("Zero-based index of the wrong line."),
      })
      .strict()
      .describe("Tap the line of a worked solution that holds the mistake."),
    z
      .object({
        id: z
          .string()
          .regex(/^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/)
          .describe("Stable identifier: the node id, a slash, then a kebab-case slug unique within the node."),
        nodeId: z.string().min(1).describe("Id of the node the question tests."),
        depth: z
          .enum(["remember", "understand", "apply", "analyse", "evaluate"])
          .describe("A depth level of a node, following Bloom's taxonomy from the lowest to the highest."),
        prompt: z.string().min(1).describe("The question text. May hold {name} or {name:format} placeholders."),
        explanation: z
          .string()
          .min(1)
          .describe("Shown after answering: why the right answer is right. May hold placeholders."),
        params: z
          .record(
            z.string(),
            z.union([
              z
                .object({ min: z.number(), max: z.number(), step: z.number().gt(0) })
                .strict()
                .describe("min + k * step for a uniform whole k, so max is reachable when it lies on the grid."),
              z
                .object({ values: z.array(z.number()).min(1) })
                .strict()
                .describe("One of these values, uniformly."),
            ]),
          )
          .describe("Parameters drawn fresh on every attempt, by name.")
          .optional(),
        derived: z
          .record(
            z.string(),
            z
              .string()
              .describe(
                "Arithmetic over parameter and derived names: numbers, + - * / **, parentheses, and ln, log10, exp, sqrt, abs, min, max, floor, ceil, round(x, n).",
              ),
          )
          .describe("Values computed from the parameters, by name, evaluated in the order written.")
          .optional(),
        sources: z
          .array(z.string())
          .describe("Ids of the sources the question relies on, when they differ from the lesson's.")
          .optional(),
        format: z.literal("scenario"),
        options: z
          .array(
            z
              .object({
                text: z.string().min(1).describe("The option text. May hold placeholders."),
                correct: z.boolean(),
              })
              .strict(),
          )
          .min(2)
          .max(4)
          .describe("The options to compare. Exactly one wins."),
        reasons: z
          .array(
            z
              .object({
                text: z.string().min(1).describe("The option text. May hold placeholders."),
                correct: z.boolean(),
              })
              .strict(),
          )
          .min(3)
          .max(4)
          .describe("Candidate reasons. Exactly one is the right one."),
      })
      .strict()
      .describe("Which option wins, and why: pick the winner, then the reason."),
  ])
  .describe("One question, or one question template that draws fresh numbers on every attempt.");
export type QuestionSchema = z.infer<typeof questionSchema>;
