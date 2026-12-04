// Generated from src/json/manifest.schema.json by scripts/generate.mjs. Do not edit by hand.
import { z } from "zod";

export const manifestSchema = z
  .object({
    packs: z.array(
      z
        .object({
          area: z.string().min(1).describe("The area the pack covers."),
          version: z.number().int().gte(1).describe("Pack version; a higher number replaces a lower one."),
          url: z
            .string()
            .regex(/^https:\/\//)
            .describe("Where to download the pack."),
          sha256: z
            .string()
            .regex(/^[a-f0-9]{64}$/)
            .describe("Hex SHA-256 of the pack file, checked after download."),
        })
        .strict(),
    ),
  })
  .strict()
  .describe("The list of published content packs, which the app reads to decide what to download.");
export type ManifestSchema = z.infer<typeof manifestSchema>;
