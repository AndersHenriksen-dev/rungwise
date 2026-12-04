/**
 * A deliberately small Markdown reader for lesson bodies: headings, paragraphs, bullet and numbered lists, and
 * **bold** inside them. That is all `docs/content-format.md` lets a lesson use, so a full Markdown library would be
 * weight for nothing. Anything else is shown as plain text.
 */

/** A run of text, bold or not. */
export type Inline = { readonly text: string; readonly bold: boolean };

export type Block =
  | { readonly kind: "heading"; readonly level: 1 | 2 | 3; readonly content: readonly Inline[] }
  | { readonly kind: "paragraph"; readonly content: readonly Inline[] }
  | { readonly kind: "list"; readonly ordered: boolean; readonly items: readonly (readonly Inline[])[] };

/** Splits text on `**` pairs into plain and bold runs. An unpaired `**` stays as text. */
export function parseInline(text: string): Inline[] {
  const parts = text.split("**");
  if (parts.length % 2 === 0) return [{ text, bold: false }];
  return parts.map((part, index) => ({ text: part, bold: index % 2 === 1 })).filter((run) => run.text !== "");
}

const HEADING = /^(#{1,3})\s+(.*)$/;
const BULLET = /^[-*]\s+(.*)$/;
const NUMBERED = /^\d+[.)]\s+(.*)$/;

/** Turns a lesson body into blocks. Blank lines separate paragraphs; consecutive list lines form one list. */
export function parseMarkdown(markdown: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: Inline[][] } | null = null;

  const flush = () => {
    if (paragraph.length > 0) blocks.push({ kind: "paragraph", content: parseInline(paragraph.join(" ")) });
    if (list !== null) blocks.push({ kind: "list", ordered: list.ordered, items: list.items });
    paragraph = [];
    list = null;
  };

  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    const heading = HEADING.exec(line);
    const bullet = BULLET.exec(line);
    const numbered = NUMBERED.exec(line);
    if (line === "") {
      flush();
    } else if (heading) {
      flush();
      const level = (heading[1]?.length ?? 1) as 1 | 2 | 3;
      blocks.push({ kind: "heading", level, content: parseInline(heading[2] ?? "") });
    } else if (bullet || numbered) {
      const ordered = numbered !== null;
      // `list` is reassigned inside `flush`, which TypeScript cannot see, so name its type again here.
      const current = list as { ordered: boolean; items: Inline[][] } | null;
      if (paragraph.length > 0 || current === null || current.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list?.items.push(parseInline((bullet ?? numbered)?.[1] ?? ""));
    } else {
      if (list !== null) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}
