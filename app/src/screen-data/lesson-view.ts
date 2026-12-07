import { lessonSchema, type Lesson as PackLesson, type Source, sourceSchema } from "@rungwise/schema";
import type { Citation, Lesson } from "./types";

/** Reading speed for the minutes estimate, in words a minute. A lesson of about 1,000 words is 5 to 7 minutes. */
export const WORDS_PER_MINUTE = 180;

/** Minutes to read a Markdown body, at least 1. */
export function readingMinutes(markdown: string): number {
  const words = markdown.split(/\s+/).filter((word) => /\w/.test(word)).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Parse a stored lesson body. A body that does not match the schema is treated as missing, not shown half-broken. */
export function parseLesson(raw: unknown): PackLesson | undefined {
  const parsed = lessonSchema.safeParse(raw);
  return parsed.success ? parsed.data : undefined;
}

/** Parse stored source bodies, keeping the ones that match the schema. */
export function parseSources(raws: readonly unknown[]): Source[] {
  return raws.flatMap((raw) => {
    const parsed = sourceSchema.safeParse(raw);
    return parsed.success ? [parsed.data] : [];
  });
}

/** The lesson as the reader shows it: minutes worked out, source ids resolved to citations. */
export function toLessonView(lesson: PackLesson, sources: readonly Source[]): Lesson {
  const byId = new Map(sources.map((source) => [source.id, source]));
  const cite = (ids: readonly string[]): Citation[] =>
    ids.flatMap((id) => {
      const source = byId.get(id);
      return source === undefined ? [] : [{ title: source.title, publisher: source.publisher, url: source.url }];
    });
  const { reference } = lesson;
  return {
    nodeId: lesson.nodeId,
    title: lesson.title,
    minutes: readingMinutes(lesson.body),
    ...(lesson.useWhen === undefined ? {} : { useWhen: lesson.useWhen }),
    body: lesson.body,
    ...(reference === undefined ? {} : { reference: { ...reference, sources: cite(reference.sources) } }),
    validAsOf: lesson.validAsOf,
    sources: cite(lesson.sources),
  };
}
