/** @jest-environment node */
import { importPack, installedPackVersion, type PackToImport } from "./content-import";
import { contentPacks, edges, lessons, nodes, questions } from "./schema";
import { createTestDatabase } from "./test-database";

const NOW = "2026-12-04T08:00:00.000Z";

function pack(version: number, nodeIds: readonly string[]): PackToImport {
  return {
    area: "personal-finance-dk",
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
        importedAt: NOW,
      },
    ]);
  });

  it("changes nothing when a pack fails half way", () => {
    const db = createTestDatabase();
    importPack(db, pack(1, ["percent"]), NOW);
    const broken = { ...pack(2, ["interest", "interest"]) };
    expect(() => importPack(db, broken, NOW)).toThrow();
    expect(db.select({ id: nodes.id }).from(nodes).all()).toEqual([{ id: "percent" }]);
    expect(installedPackVersion(db, "personal-finance-dk")).toBe(1);
  });
});
