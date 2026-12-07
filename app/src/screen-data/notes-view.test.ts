import { type NoteSource, noteAsText, notesView } from "./notes-view";
import type { Lesson } from "./types";

function lesson(nodeId: string, kind: "toolkit" | "overview" | undefined, body = "- CPI = EV ÷ AC"): Lesson {
  return {
    nodeId,
    title: `Lesson ${nodeId}`,
    minutes: 3,
    useWhen: `you need ${nodeId}`,
    body: "text",
    sources: [],
    ...(kind === undefined
      ? {}
      : {
          reference: { kind, title: `Card ${nodeId}`, body, sources: [{ title: "Guide", publisher: "GAO", url: "u" }] },
        }),
  };
}

const SOURCES: NoteSource[] = [
  { lesson: lesson("ev", "toolkit"), areaId: "pm" },
  { lesson: lesson("roles", "overview", "| Role | Duty |\n|---|---|\n| Deployer | Article 26 |"), areaId: "reg" },
  { lesson: lesson("plain", undefined), areaId: "pm" },
  { lesson: lesson("later", "toolkit"), areaId: "pm" },
];
const TITLES = new Map([
  ["pm", "Projects"],
  ["reg", "Regulation"],
]);
const STUDIED = new Set(["ev", "roles", "plain"]);

describe("notesView", () => {
  it("lists only studied rungs that have a card, grouped by area", () => {
    const view = notesView(SOURCES, TITLES, STUDIED, [], "", "all");
    expect(view.groups.map((group) => [group.title, group.notes.map((note) => note.nodeId)])).toEqual([
      ["Projects", ["ev"]],
      ["Regulation", ["roles"]],
    ]);
    expect(view.unread).toBe(1);
  });

  it("lists every card when all notes are unlocked", () => {
    const view = notesView(SOURCES, TITLES, STUDIED, [], "", "all", true);
    expect(view.groups.flatMap((group) => group.notes.map((note) => note.nodeId))).toEqual(["ev", "later", "roles"]);
    expect(view.unread).toBe(0);
  });

  it("shows the use-when line when nothing is searched", () => {
    const view = notesView(SOURCES, TITLES, STUDIED, [], "", "all");
    expect(view.groups[0]?.notes[0]?.snippet).toBe("Use this when you need ev");
  });

  it("searches the card text and quotes it without markup", () => {
    const view = notesView(SOURCES, TITLES, STUDIED, [], "article 26", "all");
    expect(view.groups.map((group) => group.areaId)).toEqual(["reg"]);
    expect(view.groups[0]?.notes[0]?.snippet).toContain("Deployer Article 26");
    expect(view.groups[0]?.notes[0]?.snippet).not.toContain("|");
  });

  it("filters by kind and by star", () => {
    expect(notesView(SOURCES, TITLES, STUDIED, [], "", "overview").groups.map((g) => g.areaId)).toEqual(["reg"]);
    const saved = notesView(SOURCES, TITLES, STUDIED, ["ev"], "", "saved");
    expect(saved.groups.flatMap((group) => group.notes.map((note) => [note.nodeId, note.saved]))).toEqual([
      ["ev", true],
    ]);
  });
});

describe("noteAsText", () => {
  it("puts the heading, the body and the sources in plain text", () => {
    const reference = lesson("ev", "toolkit").reference;
    if (reference === undefined) throw new Error("fixture has a card");
    expect(noteAsText("Earned value", reference)).toBe(
      "Card ev (Earned value)\n\n- CPI = EV ÷ AC\n\nSources:\n- Guide, GAO: u",
    );
  });
});
