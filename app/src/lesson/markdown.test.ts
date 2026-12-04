import { parseInline, parseMarkdown } from "./markdown";

describe("parseInline", () => {
  it("splits bold runs from plain ones", () => {
    expect(parseInline("a **b** c")).toEqual([
      { text: "a ", bold: false },
      { text: "b", bold: true },
      { text: " c", bold: false },
    ]);
  });

  it("keeps an unpaired marker as text", () => {
    expect(parseInline("5 ** 2")).toEqual([{ text: "5 ** 2", bold: false }]);
  });
});

describe("parseMarkdown", () => {
  it("reads headings, paragraphs and lists in order", () => {
    const blocks = parseMarkdown("## Idea\n\nLine one\nline two\n\n- a\n- b\n\n1. first\n2. second");
    expect(blocks.map((block) => block.kind)).toEqual(["heading", "paragraph", "list", "list"]);
    expect(blocks[1]).toEqual({ kind: "paragraph", content: [{ text: "Line one line two", bold: false }] });
    expect(blocks[3]).toMatchObject({ kind: "list", ordered: true });
  });

  it("starts a new list when bullets switch to numbers", () => {
    const blocks = parseMarkdown("- a\n1. b");
    expect(blocks).toHaveLength(2);
  });
});
