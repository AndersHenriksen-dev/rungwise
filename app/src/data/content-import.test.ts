/** @jest-environment node */
import { importPack, installedPackVersion, type PackToImport } from "./content-import";
import { contentPacks, edges, lessons, nodes, questions } from "./schema";
import { createTestDatabase } from "./test-database";

const NOW = "2026-12-04T08:00:00.000Z";

function pack(version: number, nodeIds: readonly string[]): PackToImport {
  return {
    area: "personal-finance-dk",
    title: "Personal finance (Denmark)",
    topic: "finance",
    sections: [{ title: "Basics", startNodeId: nodeIds[0] ?? "" }],
    version,
    validAsOf: "2026-12-01",
    route: [...nodeIds],
    nodes: nodeIds.map((id) => ({ id, title: id, area: "personal-finance-dk" })),
    edges: nodeIds.slice(1).map((id, i) => ({ from: nodeIds[i] ?? "", to: id })),
    lessons: nodeIds.map((id) => ({ id: `${id}-lesson`, nodeId: id, title: id, body: "# Text" })),
    questions: nodeIds.map((id) => ({ id: `${id}-q1`, nodeId: id, depth: "remember", format: "multipleChoice" })),
    sources: [{ id: "skat-2026" }],
  };
}

describe("importPack", () => {
  it("installs every part of a pack", () => {
    const db = createTestDatabase();
    expect(importPack(db, pack(1, ["percent", "interest"]), NOW)).toBe("imported");
    expect(db.select().from(nodes).all()).toHaveLength(2);
    expect(db.select().from(edges).all()).toEqual([
      { fromId: "percent", toId: "interest", area: "personal-finance-dk" },
    ]);
    expect(db.select().from(lessons).all()[0]?.body).toMatchObject({ body: "# Text" });
    expect(db.select().from(questions).all()).toHaveLength(2);
    expect(installedPackVersion(db, "personal-finance-dk")).toBe(1);
  });

  it("skips a pack that is not newer than the installed one", () => {
    const db = createTestDatabase();
    importPack(db, pack(2, ["percent"]), NOW);
    expect(importPack(db, pack(2, ["percent", "interest"]), NOW)).toBe("already-current");
    expect(importPack(db, pack(1, ["percent", "interest"]), NOW)).toBe("already-current");
    expect(db.select().from(nodes).all()).toHaveLength(1);
  });

  it("replaces the area's content with a newer pack, dropping removed nodes", () => {
    const db = createTestDatabase();
    importPack(db, pack(1, ["percent", "interest"]), NOW);
    importPack(db, pack(2, ["percent", "inflation"]), NOW);
    expect(
      db
        .select({ id: nodes.id })
        .from(nodes)
        .all()
        .map((n) => n.id)
        .sort(),
    ).toEqual(["inflation", "percent"]);
    expect(db.select().from(contentPacks).all()).toEqual([
      {
        area: "personal-finance-dk",
        version: 2,
        validAsOf: "2026-12-01",
        route: ["percent", "inflation"],
        title: "Personal finance (Denmark)",
        topic: "finance",
        sections: [{ title: "Basics", startNodeId: "percent" }],
        importedAt: NOW,
      },
    ]);
  });

  it("installs two areas whose packs share nodes, in either order", () => {
    for (const order of [
      ["maths", "finance"],
      ["finance", "maths"],
    ]) {
      const db = createTestDatabase();
      const packs: Record<string, PackToImport> = {
        maths: { ...pack(1, ["percent"]), area: "maths" },
        finance: { ...pack(1, ["percent", "interest"]), area: "finance" },
      };
      for (const area of order) expect(importPack(db, packs[area] as PackToImport, NOW)).toBe("imported");
      expect(installedPackVersion(db, "maths")).toBe(1);
      expect(installedPackVersion(db, "finance")).toBe(1);
      expect(db.select().from(questions).all()).toHaveLength(2);
    }
  });

  it("keeps a shared node when one area's newer pack is imported", () => {
    const db = createTestDatabase();
    importPack(db, { ...pack(1, ["percent"]), area: "maths" }, NOW);
    importPack(db, { ...pack(1, ["percent", "interest"]), area: "finance" }, NOW);
    importPack(db, { ...pack(2, ["percent", "inflation"]), area: "finance" }, NOW);
    expect(
      db
        .select({ id: lessons.id })
        .from(lessons)
        .all()
        .map((l) => l.id)
        .sort(),
    ).toEqual(["inflation-lesson", "percent-lesson"]);
  });

  it("changes nothing when a pack fails half way", () => {
    const db = createTestDatabase();
    importPack(db, pack(1, ["percent"]), NOW);
    const valid = pack(2, ["interest"]);
    // A null depth breaks the NOT NULL rule on the last insert, after nodes and lessons are already written.
    const broken = { ...valid, questions: valid.questions.map((q) => ({ ...q, depth: null as unknown as string })) };
    expect(() => importPack(db, broken, NOW)).toThrow();
    expect(db.select({ id: nodes.id }).from(nodes).all()).toEqual([{ id: "percent" }]);
    expect(installedPackVersion(db, "personal-finance-dk")).toBe(1);
  });
});
