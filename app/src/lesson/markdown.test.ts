import { parseInline, parseMarkdown, parseTable } from "./markdown";

const plain = (text: string) => ({ text, bold: false, italic: false });

describe("parseInline", () => {
  it("splits bold and italic runs from plain ones", () => {
    expect(parseInline("a **b** c *d*")).toEqual([
      plain("a "),
      { text: "b", bold: true, italic: false },
      plain(" c "),
      { text: "d", bold: false, italic: true },
    ]);
  });

  it("reads $...$ as inline math, and \\$ as a dollar sign", () => {
    expect(parseInline("a factor of $(1 + r)^n$ costs \\$5")).toEqual([
      plain("a factor of "),
      { math: "(1 + r)^n" },
      plain(" costs $5"),
    ]);
  });

  it("does not read emphasis inside math", () => {
    expect(parseInline("$a * b * c$")).toEqual([{ math: "a * b * c" }]);
  });

  it("lets emphasis wrap a formula", () => {
    expect(parseInline("**the rate $r$ here**")).toEqual([
      { text: "the rate ", bold: true, italic: false },
      { math: "r" },
      { text: " here", bold: true, italic: false },
    ]);
  });

  it("keeps an escaped dollar inside a formula", () => {
    expect(parseInline("$\\$5 + x$")).toEqual([{ math: "\\$5 + x" }]);
  });

  it("keeps unpaired and spaced markers as text", () => {
    expect(parseInline("5 ** 2")).toEqual([plain("5 ** 2")]);
    expect(parseInline("2 * 3 * 4")).toEqual([plain("2 * 3 * 4")]);
  });
});

describe("parseTable", () => {
  it("reads the header, alignment and rows", () => {
    const table = parseTable(["| Year | Balance |", "|---|---:|", "| 1 | 1,050 kr |", "| 2 | **1,102.50 kr** |"]);
    expect(table).toEqual({
      kind: "table",
      align: ["left", "right"],
      header: [[plain("Year")], [plain("Balance")]],
      rows: [
        [[plain("1")], [plain("1,050 kr")]],
        [[plain("2")], [{ text: "1,102.50 kr", bold: true, italic: false }]],
      ],
    });
  });

  it("keeps a | inside a formula in its cell", () => {
    const table = parseTable(["| a | b |", "|---|---|", "| $|x|$ | 2 |"]);
    expect(table).toMatchObject({ rows: [[[{ math: "|x|" }], [plain("2")]]] });
  });

  it("pads a short row to the header's width", () => {
    const table = parseTable(["| a | b |", "|---|---|", "| 1 |"]);
    expect(table).toMatchObject({ rows: [[[plain("1")], []]] });
  });

  it("refuses lines without a separator row", () => {
    expect(parseTable(["| a | b |", "| 1 | 2 |"])).toBeUndefined();
  });
});

describe("parseMarkdown", () => {
  it("reads headings, paragraphs, lists and tables in order", () => {
    const blocks = parseMarkdown(
      "## Idea\n\nLine one\nline two\n\n- a\n- b\n\n1. first\n2. second\n\n| x | y |\n|---|---|\n| 1 | 2 |\nAfter",
    );
    expect(blocks.map((block) => block.kind)).toEqual(["heading", "paragraph", "list", "list", "table", "paragraph"]);
    expect(blocks[1]).toEqual({ kind: "paragraph", content: [plain("Line one line two")] });
    expect(blocks[3]).toMatchObject({ kind: "list", ordered: true });
  });

  it("reads a $$...$$ paragraph as display math", () => {
    expect(parseMarkdown("Before\n\n$$FV = P(1 + r)^n$$\n\nAfter").map((block) => block.kind)).toEqual([
      "paragraph",
      "math",
      "paragraph",
    ]);
    expect(parseMarkdown("$$ x^2 $$")).toEqual([{ kind: "math", tex: "x^2" }]);
    expect(parseMarkdown("$$a$$ and $$b$$")[0]?.kind).toBe("paragraph");
  });

  it("does not read an italic word at the start of a line as a bullet", () => {
    expect(parseMarkdown("*Compounding* is growth on growth.")).toEqual([
      {
        kind: "paragraph",
        content: [{ text: "Compounding", bold: false, italic: true }, plain(" is growth on growth.")],
      },
    ]);
  });

  it("shows pipe lines without a separator as a paragraph", () => {
    expect(parseMarkdown("| a |\n| b |")).toEqual([{ kind: "paragraph", content: [plain("| a | | b |")] }]);
  });

  it("starts a new list when bullets switch to numbers", () => {
    const blocks = parseMarkdown("- a\n1. b");
    expect(blocks).toHaveLength(2);
  });

  it("keeps a visual block's lines as they are, between the text around it", () => {
    const blocks = parseMarkdown("Before\n```visual\ntype: flow\nnodes:\n  - { id: a }\n```\nAfter");
    expect(blocks).toEqual([
      { kind: "paragraph", content: [plain("Before")] },
      { kind: "visual", source: "type: flow\nnodes:\n  - { id: a }" },
      { kind: "paragraph", content: [plain("After")] },
    ]);
  });

  it("does not read Markdown inside a visual block", () => {
    const blocks = parseMarkdown("```visual\n# not a heading\n- not a list\n\n| not | a table |\n```");
    expect(blocks.map((block) => block.kind)).toEqual(["visual"]);
  });
});
