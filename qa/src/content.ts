import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** The parts of a content pack the walk needs. The app parses packs with Zod; here they come from our own build. */
export type PackLesson = {
  readonly id: string;
  readonly nodeId: string;
  readonly title: string;
  readonly body: string;
};
export type Pack = {
  readonly area: string;
  readonly title?: string;
  readonly route: readonly string[];
  readonly lessons: readonly PackLesson[];
  readonly questions: readonly { readonly id: string; readonly nodeId: string }[];
};

type Manifest = { readonly packs: readonly { readonly area: string; readonly url: string }[] };

/** Read every pack the manifest in the folder lists, in manifest order. */
export async function readPacks(folder: string): Promise<Pack[]> {
  const manifest = JSON.parse(await readFile(join(folder, "manifest.json"), "utf-8")) as Manifest;
  return Promise.all(
    manifest.packs.map(
      async (entry) => JSON.parse(await readFile(join(folder, entry.url.split("/").pop() ?? ""), "utf-8")) as Pack,
    ),
  );
}

/** Text the reader should never see: template placeholders, unrendered Markdown or maths, and broken values. */
const LEFTOVERS: readonly [RegExp, string][] = [
  [/\{[a-zA-Z_][a-zA-Z0-9_]*(:[a-z0-9]+)?\}/, "an unrendered template placeholder"],
  [/\bNaN\b/, "NaN"],
  [/\bundefined\b/, "the word undefined"],
  [/\bInfinity\b/, "Infinity"],
  [/\[object Object\]/, "[object Object]"],
  [/\*\*/, "unrendered bold markers (**)"],
  [/```/, "an unrendered code fence"],
  [/\\(frac|times|sqrt|text|cdot|left|right|sum|approx)\b|\^\{|_\{/, "raw TeX"],
];

/** What looks broken in a piece of shown text, one phrase per problem. */
export function leftovers(text: string): string[] {
  return LEFTOVERS.filter(([pattern]) => pattern.test(text)).map(([pattern, name]) => {
    const match = pattern.exec(text)?.[0] ?? "";
    return `${name}: "${match.slice(0, 60)}"`;
  });
}

/** How many ```visual blocks a lesson body holds. */
export function visualBlocks(body: string): number {
  return body.match(/^```visual\b/gm)?.length ?? 0;
}
