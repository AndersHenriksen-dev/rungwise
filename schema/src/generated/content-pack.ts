// Generated from src/json/content-pack.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const contentPackSchema = z
  .object({
    area: z.string().min(1).describe("The area this pack covers, for example personal-finance-dk."),
    title: z.string().min(1).describe("The area's display name, for example Personal finance (Denmark).").optional(),
    topic: z
      .enum(["finance", "ai", "management"])
      .describe("The topic the area belongs under in the app: finance, ai or management.")
      .optional(),
    sections: z
      .array(
        z
          .object({
            title: z.string().min(1).describe("The section's name, for example The EU AI Act."),
            startNodeId: z.string().min(1).describe("The first node of the section on the route."),
          })
          .strict(),
      )
      .describe(
        "Named parts of the area, each starting at a node on the route and running to the next section's start, in route order.",
      )
      .optional(),
    version: z.number().int().gte(1).describe("Pack version; a higher number replaces a lower one."),
    validAsOf: z.string().date().describe("The oldest validAsOf of any lesson in the pack, as YYYY-MM-DD."),
    route: z
      .array(z.string())
      .describe("Node ids in the order the path shows them. Every node in the pack appears once."),
    nodes: z.array(
      z
        .object({
          id: z
            .string()
            .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
            .describe("Stable kebab-case identifier, unique across every area."),
          title: z.string().min(1).describe("Short human-readable name."),
          area: z.string().min(1).describe("The area whose route this node sits on, for example personal-finance-dk."),
        })
        .strict()
        .describe("One concept in the shared graph: one idea, taught by one lesson."),
    ),
    edges: z.array(
      z
        .object({
          from: z.string().min(1).describe("Id of the prerequisite node."),
          to: z.string().min(1).describe("Id of the node that depends on it."),
        })
        .strict()
        .describe("A prerequisite link in the concept graph: the node `from` must be learned before the node `to`."),
    ),
    lessons: z.array(
      z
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
                .describe(
                  "toolkit for a proven method, formula, checklist or template; overview for a map of a field.",
                ),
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
          validAsOf: z
            .string()
            .date()
            .describe("The day the content was last checked against its sources, as YYYY-MM-DD."),
        })
        .strict()
        .describe(
          "The reading for one node: up to about 1,000 words of Markdown with derivations and worked examples.",
        ),
    ),
    questions: z.array(
      z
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
                  unit: z
                    .string()
                    .min(1)
                    .describe("Shown next to the number pad, for example kr, % or years.")
                    .optional(),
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
              steps: z
                .array(z.string())
                .min(3)
                .max(7)
                .describe("The steps in the correct order. The app shuffles them."),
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
        .describe("One question, or one question template that draws fresh numbers on every attempt."),
    ),
    sources: z.array(
      z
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
        .describe("A document that lessons and questions cite, with the licence it is used under."),
    ),
  })
  .strict()
  .describe("Everything the app needs for one area, published as one versioned, read-only JSON file.");
export type ContentPackSchema = z.infer<typeof contentPackSchema>;
