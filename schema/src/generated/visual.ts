// Generated from src/json/visual.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const visualSchema = z
  .union([
    z
      .object({
        type: z.literal("lossRecovery"),
        caption: z.string().min(1).max(140).describe("A short line shown under the picture.").optional(),
        loss: z.number().gte(0.05).lte(0.8).describe("The loss as a fraction of the start, for example 0.3 for 30%."),
        start: z
          .number()
          .gt(0)
          .describe(
            "The amount before the loss, in kroner, so the picture follows the lesson's worked example. Without it the start is 100.",
          )
          .optional(),
        interactive: z
          .boolean()
          .describe(
            "Show sliders so the reader can change the numbers. Off by default: use it only where moving a number teaches something a still picture cannot.",
          )
          .optional(),
      })
      .strict()
      .describe("A loss as a share of the start, and the larger gain it takes to get back."),
    z
      .object({
        type: z.literal("growth"),
        caption: z.string().min(1).max(140).describe("A short line shown under the picture.").optional(),
        principal: z.number().gt(0).describe("An amount in kroner."),
        rate: z
          .number()
          .gte(0.01)
          .lte(0.12)
          .describe(
            "A yearly rate as a fraction, for example 0.05 for 5%. With sliders on, the slider moves in whole percent from 1% to 12%.",
          ),
        years: z.number().int().gte(5).lte(40).describe("Years shown."),
        interactive: z
          .boolean()
          .describe(
            "Show sliders so the reader can change the numbers. Off by default: use it only where moving a number teaches something a still picture cannot.",
          )
          .optional(),
      })
      .strict()
      .describe(
        "Compound growth against simple growth of the same amount, with interest on interest shaded between them.",
      ),
    z
      .object({
        type: z.literal("discount"),
        caption: z.string().min(1).max(140).describe("A short line shown under the picture.").optional(),
        amount: z.number().gt(0).describe("An amount in kroner."),
        rate: z
          .number()
          .gte(0.01)
          .lte(0.12)
          .describe(
            "A yearly rate as a fraction, for example 0.05 for 5%. With sliders on, the slider moves in whole percent from 1% to 12%.",
          ),
        years: z.number().int().gte(2).lte(12).describe("Years until the amount is received."),
        interactive: z
          .boolean()
          .describe(
            "Show sliders so the reader can change the numbers. Off by default: use it only where moving a number teaches something a still picture cannot.",
          )
          .optional(),
      })
      .strict()
      .describe("An amount received in the future, stepped back to today one year at a time."),
    z
      .object({
        type: z.literal("bars"),
        caption: z.string().min(1).max(140).describe("A short line shown under the picture.").optional(),
        format: z
          .enum(["kr", "int", "pct", "pct1"])
          .describe("How the values are written, as in question placeholders. Defaults to none.")
          .optional(),
        bars: z
          .array(
            z
              .object({
                label: z.string().min(1).max(12).describe("Up to 12 characters, which fit beside the bars on a phone."),
                value: z.number().gte(0),
                highlight: z
                  .boolean()
                  .describe("Draw this bar in the accent colour, for the number the example is about.")
                  .optional(),
              })
              .strict(),
          )
          .min(2)
          .max(12),
      })
      .strict()
      .describe(
        "The numbers of a worked example as labelled bars, such as a balance year by year or two fees side by side.",
      ),
    z
      .object({
        type: z.literal("flow"),
        caption: z.string().min(1).max(140).describe("A short line shown under the picture.").optional(),
        direction: z.enum(["right", "down"]).describe("Which way the flow reads. Defaults to right.").optional(),
        nodes: z
          .array(
            z
              .object({
                id: z
                  .string()
                  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
                  .describe("Unique within the diagram; edges refer to it."),
                label: z.string().min(1).max(24).describe("The text in the box. About 14 characters fit on a phone."),
                kind: z
                  .enum(["llm", "tool", "gate", "human", "data", "end", "step", "decision"])
                  .describe(
                    "What the box stands for, which sets its colour and shape. step and decision are the plain kinds for diagrams that are not about AI.",
                  ),
                highlight: z
                  .boolean()
                  .describe(
                    "Draw the box in the accent colour, for a path the lesson is about, such as the critical path.",
                  )
                  .optional(),
              })
              .strict(),
          )
          .min(2)
          .max(10),
        edges: z
          .array(
            z
              .object({
                from: z.string().min(1),
                to: z.string().min(1),
                label: z
                  .string()
                  .min(1)
                  .max(16)
                  .describe("A short word on the arrow, such as pass or revise.")
                  .optional(),
                highlight: z
                  .boolean()
                  .describe("Draw the arrow in the accent colour and thicker, for a path the lesson is about.")
                  .optional(),
              })
              .strict(),
          )
          .min(1)
          .max(16),
      })
      .strict()
      .describe(
        "Boxes joined by arrows, laid out automatically. An edge may point back to an earlier box, which draws a loop.",
      ),
    z
      .object({
        type: z.literal("matrix"),
        caption: z.string().min(1).max(140).describe("A short line shown under the picture.").optional(),
        x: z
          .object({
            label: z.string().min(1).max(20).describe("What the axis measures, such as Value or Effort."),
            low: z
              .string()
              .min(1)
              .max(6)
              .describe(
                "The word at the low end, such as low or rare. Up to 6 characters, which fit left of the grid.",
              ),
            high: z
              .string()
              .min(1)
              .max(6)
              .describe(
                "The word at the high end, such as high or likely. Up to 6 characters, which fit left of the grid.",
              ),
          })
          .strict(),
        y: z
          .object({
            label: z.string().min(1).max(20).describe("What the axis measures, such as Value or Effort."),
            low: z
              .string()
              .min(1)
              .max(6)
              .describe(
                "The word at the low end, such as low or rare. Up to 6 characters, which fit left of the grid.",
              ),
            high: z
              .string()
              .min(1)
              .max(6)
              .describe(
                "The word at the high end, such as high or likely. Up to 6 characters, which fit left of the grid.",
              ),
          })
          .strict(),
        quadrants: z
          .array(z.string().min(1).max(16))
          .min(4)
          .max(4)
          .describe("A name for each quadrant, in reading order: top left, top right, bottom left, bottom right.")
          .optional(),
        items: z
          .array(
            z
              .object({
                label: z
                  .string()
                  .min(1)
                  .max(12)
                  .describe("Up to 12 characters, which fit beside the dot on a phone. Unique within the chart."),
                x: z.number().gte(0).lte(1).describe("Position along the x axis, from 0 (low) to 1 (high)."),
                y: z.number().gte(0).lte(1).describe("Position along the y axis, from 0 (low) to 1 (high)."),
                highlight: z
                  .boolean()
                  .describe("Draw this item in the accent colour, for the one the example is about.")
                  .optional(),
              })
              .strict(),
          )
          .min(1)
          .max(8),
      })
      .strict()
      .describe(
        "A 2x2 grid with labelled axes and items placed on it, such as value against effort or probability against impact.",
      ),
    z
      .object({
        type: z.literal("lines"),
        caption: z.string().min(1).max(140).describe("A short line shown under the picture.").optional(),
        format: z
          .enum(["kr", "int", "pct", "pct1"])
          .describe("How the values are written, as in question placeholders. Defaults to none.")
          .optional(),
        xLabels: z
          .array(z.string().min(1).max(8))
          .min(2)
          .max(24)
          .describe(
            "The label of each point in time, such as M1 to M12. The first and last are always shown, others where they fit.",
          ),
        series: z
          .array(
            z
              .object({
                label: z
                  .string()
                  .min(1)
                  .max(12)
                  .describe("Up to 12 characters, shown in the legend. Unique within the chart."),
                values: z
                  .array(z.number())
                  .min(2)
                  .max(24)
                  .describe(
                    "One value per x label, from the first. A series may stop early, such as actual cost so far against the full plan.",
                  ),
                dashed: z.boolean().describe("Draw the line dashed, for a plan or a forecast.").optional(),
                highlight: z
                  .boolean()
                  .describe(
                    "Draw the line in the accent colour, for the series the example is about. At most one series is highlighted.",
                  )
                  .optional(),
              })
              .strict(),
          )
          .min(1)
          .max(3),
      })
      .strict()
      .describe("Up to three series over time as lines, such as a cumulative budget against actual cost."),
  ])
  .describe(
    "A picture inside a lesson, written as a fenced ```visual block of YAML in the lesson's Markdown. It draws the lesson's worked example; a few types can show sliders when `interactive` is true.",
  );
export type VisualSchema = z.infer<typeof visualSchema>;
