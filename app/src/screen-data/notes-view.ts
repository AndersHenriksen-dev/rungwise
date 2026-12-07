import type { Lesson, Reference } from "./types";

/** Which cards the Notes tab lists: every one, the starred ones, or one kind. */
export type NoteFilter = "all" | "saved" | "toolkit" | "overview";

/** One reference card in the Notes tab. */
export type Note = {
  readonly nodeId: string;
  readonly lessonTitle: string;
  readonly reference: Reference;
  /** What the row shows under the title: the text around the search match, or the use-when line. */
  readonly snippet: string;
  readonly saved: boolean;
};

/** The cards of one area, in path order. */
export type NoteGroup = { readonly areaId: string; readonly title: string; readonly notes: readonly Note[] };

/** A lesson with the area it is filed under, in path order. */
export type NoteSource = { readonly lesson: Lesson; readonly areaId: string };

export type NotesView = {
  readonly groups: readonly NoteGroup[];
  /** Cards on rungs I have not studied yet: they join the list once I have answered a question there. */
  readonly unread: number;
};

/** Characters of context either side of a search match. */
const SNIPPET_CONTEXT = 40;

/** Markdown and TeX markup taken out before searching and quoting, so a match reads as plain text. */
function plain(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*|$\\]|-{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function snippetAround(text: string, at: number, length: number): string {
  // Start on a whole word, so the quote never opens halfway through one.
  const rough = Math.max(0, at - SNIPPET_CONTEXT);
  const space = text.indexOf(" ", rough);
  const start = rough === 0 || space < 0 || space >= at ? rough : space + 1;
  const end = Math.min(text.length, at + length + SNIPPET_CONTEXT);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

/** The snippet for a card, or `undefined` when the query is not in it. An empty query matches every card. */
function match(lesson: Lesson, reference: Reference, query: string): string | undefined {
  const fallback = lesson.useWhen === undefined ? reference.title : `Use this when ${lesson.useWhen}`;
  const needle = query.trim().toLowerCase();
  if (needle === "") return fallback;
  for (const text of [lesson.title, reference.title, lesson.useWhen ?? "", plain(reference.body)]) {
    const at = text.toLowerCase().indexOf(needle);
    if (at >= 0)
      return text === lesson.title || text === reference.title ? fallback : snippetAround(text, at, needle.length);
  }
  return undefined;
}

function keeps(filter: NoteFilter, reference: Reference, saved: boolean): boolean {
  if (filter === "saved") return saved;
  return filter === "all" || filter === reference.kind;
}

/**
 * The Notes tab: the reference cards of the rungs I have studied, grouped by area, filtered and searched. A rung
 * counts as studied once I have answered a question on it, as in the recap. `showAll` lists every card instead, for
 * the "Unlock all notes" setting.
 */
export function notesView(
  sources: readonly NoteSource[],
  areaTitles: ReadonlyMap<string, string>,
  studied: ReadonlySet<string>,
  saved: readonly string[],
  query: string,
  filter: NoteFilter,
  showAll = false,
): NotesView {
  const withCards = sources.flatMap(({ lesson, areaId }) =>
    lesson.reference === undefined ? [] : [{ lesson, areaId, reference: lesson.reference }],
  );
  const read = showAll ? withCards : withCards.filter(({ lesson }) => studied.has(lesson.nodeId));
  const groups = new Map<string, Note[]>();
  for (const { lesson, areaId, reference } of read) {
    const isSaved = saved.includes(lesson.nodeId);
    const snippet = match(lesson, reference, query);
    if (snippet === undefined || !keeps(filter, reference, isSaved)) continue;
    const notes = groups.get(areaId) ?? [];
    notes.push({ nodeId: lesson.nodeId, lessonTitle: lesson.title, reference, snippet, saved: isSaved });
    groups.set(areaId, notes);
  }
  return {
    groups: [...groups].map(([areaId, notes]) => ({ areaId, title: areaTitles.get(areaId) ?? areaId, notes })),
    unread: withCards.length - read.length,
  };
}

/** The card as plain text to share: heading, the lesson it belongs to, the body and its sources. */
export function noteAsText(lessonTitle: string, reference: Reference): string {
  const cited = reference.sources.map((source) => `- ${source.title}, ${source.publisher}: ${source.url}`);
  return [`${reference.title} (${lessonTitle})`, "", reference.body.trim(), "", "Sources:", ...cited].join("\n");
}
