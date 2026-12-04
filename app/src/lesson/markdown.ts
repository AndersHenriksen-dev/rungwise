/**
 * A deliberately small Markdown reader for lesson bodies: headings, paragraphs, bullet and numbered lists with one
 * line per item, pipe tables, ```visual blocks, display math as a paragraph that is only `$$...$$`, and **bold**,
 * *italic* and `$...$` inline math inside them. That is all `docs/content-format.md` lets a lesson use, so a full
 * Markdown library would be weight for nothing. Anything else is shown as plain text.
 */

/** A run of text with its emphasis, or a TeX formula inside the line. */
export type Inline =
  | { readonly text: string; readonly bold: boolean; readonly italic: boolean }
  | { readonly math: string };

export type Align = "left" | "right" | "center";

export type Block =
  | { readonly kind: "heading"; readonly level: 1 | 2 | 3; readonly content: readonly Inline[] }
  | { readonly kind: "paragraph"; readonly content: readonly Inline[] }
  | { readonly kind: "list"; readonly ordered: boolean; readonly items: readonly (readonly Inline[])[] }
  /** The YAML inside a ```visual fence, read by `parseVisual` when it is drawn. */
  | { readonly kind: "visual"; readonly source: string }
  | { readonly kind: "math"; readonly tex: string }
  | {
      readonly kind: "table";
      readonly align: readonly Align[];
      readonly header: readonly (readonly Inline[])[];
      readonly rows: readonly (readonly (readonly Inline[])[])[];
    };

/** `**bold**` or `*italic*`. An italic run may not start or end with a space, so `2 * 3 * 4` stays text. */
const EMPHASIS = /\*\*(.+?)\*\*|\*(?!\s)([^*]+?)(?<!\s)\*/g;

/** `$...$` on one line. A `\\$` is a literal dollar sign, outside a formula or inside one, not a delimiter. */
const INLINE_MATH = /(?<!\\)\$((?:\\.|[^$\\])+?)\$/g;
/** A line that is only `$$...$$`, with no `$` inside, so `$$a$$ and $$b$$` is not read as one formula. */
const DISPLAY_MATH = /^\$\$([^$]+)\$\$$/;
/**
 * Stands in for a formula while emphasis is parsed, so a `*` inside TeX is not read as italic. U+E000 is a private use
 * character, which no lesson contains.
 */
const MATH_SLOT = /\uE000(\d+)\uE000/g;

const unescapeDollars = (text: string) => text.replaceAll("\\$", "$");

/**
 * Splits text into plain, bold and italic runs and inline math. Formulas are swapped for placeholders first, so
 * emphasis can wrap a formula (`**rate $r$**`) and a `*` inside TeX stays TeX. An unpaired marker stays as text.
 */
export function parseInline(text: string): Inline[] {
  const formulas: string[] = [];
  const slotted = text.replace(INLINE_MATH, (_, tex: string) => `\uE000${formulas.push(tex.trim()) - 1}\uE000`);
  return parseEmphasis(unescapeDollars(slotted)).flatMap((run) => ("text" in run ? restoreMath(run, formulas) : [run]));
}

function restoreMath(run: Extract<Inline, { text: string }>, formulas: readonly string[]): Inline[] {
  const runs: Inline[] = [];
  let last = 0;
  for (const match of run.text.matchAll(MATH_SLOT)) {
    if (match.index > last) runs.push({ ...run, text: run.text.slice(last, match.index) });
    runs.push({ math: formulas[Number(match[1])] ?? "" });
    last = match.index + match[0].length;
  }
  if (last < run.text.length) runs.push({ ...run, text: run.text.slice(last) });
  return runs;
}

function parseEmphasis(text: string): Inline[] {
  const runs: Extract<Inline, { text: string }>[] = [];
  let last = 0;
  for (const match of text.matchAll(EMPHASIS)) {
    if (match.index > last) runs.push({ text: text.slice(last, match.index), bold: false, italic: false });
    const bold = match[1] !== undefined;
    runs.push({ text: match[1] ?? match[2] ?? "", bold, italic: !bold });
    last = match.index + match[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last), bold: false, italic: false });
  return runs;
}

const TABLE_ROW = /^\|.*\|$/;
const SEPARATOR_CELL = /^:?-+:?$/;

/** Splits a table row on `|`, except a `|` inside a formula such as `$|x|$`. */
function tableCells(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let inMath = false;
  const inner = line.slice(1, -1);
  for (let index = 0; index < inner.length; index++) {
    const char = inner[index];
    if (char === "\\") {
      cell += inner.slice(index, index + 2);
      index++;
    } else if (char === "|" && !inMath) {
      cells.push(cell.trim());
      cell = "";
    } else {
      if (char === "$") inMath = !inMath;
      cell += char;
    }
  }
  cells.push(cell.trim());
  return cells;
}

function alignOf(cell: string): Align {
  if (cell.startsWith(":") && cell.endsWith(":")) return "center";
  return cell.endsWith(":") ? "right" : "left";
}

/**
 * Reads a pipe table: a header row, a separator row of dashes (colons set the alignment), then data rows. Lines that
 * do not have that shape are returned as `undefined`, and the caller shows them as a paragraph.
 */
export function parseTable(lines: readonly string[]): Block | undefined {
  const [headerLine, separatorLine, ...rowLines] = lines;
  if (headerLine === undefined || separatorLine === undefined) return undefined;
  const separator = tableCells(separatorLine);
  if (!separator.every((cell) => SEPARATOR_CELL.test(cell))) return undefined;
  const width = separator.length;
  const row = (line: string) => Array.from({ length: width }, (_, index) => parseInline(tableCells(line)[index] ?? ""));
  return { kind: "table", align: separator.map(alignOf), header: row(headerLine), rows: rowLines.map(row) };
}

const HEADING = /^(#{1,3})\s+(.*)$/;
const VISUAL_OPEN = "```visual";
const FENCE_CLOSE = "```";
const BULLET = /^[-*]\s+(.*)$/;
const NUMBERED = /^\d+[.)]\s+(.*)$/;

/**
 * Turns a lesson body into blocks. Blank lines separate paragraphs; consecutive list lines form one list,
 * consecutive lines that start and end with `|` form one table, and the lines between ```visual and ``` form one
 * visual, kept as raw text.
 */
export function parseMarkdown(markdown: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: Inline[][] } | null = null;
  let table: string[] = [];
  let visual: string[] | null = null;

  const flush = () => {
    if (table.length > 0) {
      const parsed = parseTable(table);
      if (parsed) blocks.push(parsed);
      else paragraph.push(...table);
    }
    if (paragraph.length > 0) blocks.push({ kind: "paragraph", content: parseInline(paragraph.join(" ")) });
    if (list !== null) blocks.push({ kind: "list", ordered: list.ordered, items: list.items });
    paragraph = [];
    list = null;
    table = [];
  };

  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    if (visual !== null) {
      if (line === FENCE_CLOSE) {
        blocks.push({ kind: "visual", source: visual.join("\n") });
        visual = null;
      } else {
        visual.push(raw);
      }
      continue;
    }
    if (line === VISUAL_OPEN) {
      flush();
      visual = [];
      continue;
    }
    const heading = HEADING.exec(line);
    const bullet = BULLET.exec(line);
    const numbered = NUMBERED.exec(line);
    const display = DISPLAY_MATH.exec(line);
    if (line === "") {
      flush();
    } else if (display) {
      flush();
      blocks.push({ kind: "math", tex: (display[1] ?? "").trim() });
    } else if (TABLE_ROW.test(line)) {
      if (table.length === 0) flush();
      table.push(line);
    } else if (heading) {
      flush();
      const level = (heading[1]?.length ?? 1) as 1 | 2 | 3;
      blocks.push({ kind: "heading", level, content: parseInline(heading[2] ?? "") });
    } else if (bullet || numbered) {
      const ordered = numbered !== null;
      // `list` is reassigned inside `flush`, which TypeScript cannot see, so name its type again here.
      const current = list as { ordered: boolean; items: Inline[][] } | null;
      if (paragraph.length > 0 || table.length > 0 || current === null || current.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list?.items.push(parseInline((bullet ?? numbered)?.[1] ?? ""));
    } else {
      if (list !== null || table.length > 0) flush();
      paragraph.push(line);
    }
  }
  // A fence left open still shows what it holds; the content checker refuses it before it ships.
  if (visual !== null) blocks.push({ kind: "visual", source: visual.join("\n") });
  flush();
  return blocks;
}
