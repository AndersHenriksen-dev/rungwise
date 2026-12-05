import { eq, type SQL, sql } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";
import type { AppDatabase } from "./database";
import { contentPacks, edges, lessons, nodes, questions, sources } from "./schema";

/**
 * The fields of a content pack the importer reads. The full pack is parsed with `contentPackSchema` from
 * `@rungwise/schema` before it gets here; this type names only what the tables need, so a richer pack still fits.
 */
export type PackToImport = {
  readonly area: string;
  readonly version: number;
  readonly validAsOf: string;
  readonly route: readonly string[];
  readonly title?: string | undefined;
  readonly topic?: string | undefined;
  readonly sections?: readonly { readonly title: string; readonly startNodeId: string }[] | undefined;
  readonly nodes: readonly { readonly id: string; readonly title: string; readonly area: string }[];
  readonly edges: readonly { readonly from: string; readonly to: string }[];
  readonly lessons: readonly { readonly id: string; readonly nodeId: string; readonly title: string }[];
  readonly questions: readonly {
    readonly id: string;
    readonly nodeId: string;
    readonly depth: string;
    readonly format: string;
  }[];
  readonly sources: readonly { readonly id: string }[];
};

function installedRow(pack: PackToImport) {
  return {
    area: pack.area,
    version: pack.version,
    validAsOf: pack.validAsOf,
    route: [...pack.route],
    title: pack.title ?? null,
    topic: pack.topic ?? null,
    sections: pack.sections ? [...pack.sections] : null,
  };
}

/** What happened to a pack offered to `importPack`. */
export type ImportResult = "imported" | "already-current";

/** The installed pack version for an area, or `undefined` when none is installed. */
export function installedPackVersion(db: AppDatabase, area: string): number | undefined {
  const row = db.select({ version: contentPacks.version }).from(contentPacks).where(eq(contentPacks.area, area)).get();
  return row?.version;
}

/** `excluded.<column>` for an upsert: the value the row being inserted carries. */
function incoming(column: SQLiteColumn): SQL {
  return sql.raw(`excluded.${column.name}`);
}

/**
 * Packs share rows: every area's pack carries the maths foundation nodes on its route, with their lessons and
 * questions. So nodes, lessons, questions and sources are upserted, and the pack imported last sets a shared row.
 * Deleting by area first still drops what a new version of a pack removed; any shared row it deletes is in the pack
 * and comes straight back.
 */
function replaceAreaContent(tx: AppDatabase, pack: PackToImport): void {
  for (const table of [nodes, edges, lessons, questions, sources]) {
    tx.delete(table).where(eq(table.area, pack.area)).run();
  }
  if (pack.nodes.length > 0) {
    tx.insert(nodes)
      .values(pack.nodes.map((n) => ({ id: n.id, title: n.title, area: n.area })))
      .onConflictDoUpdate({ target: nodes.id, set: { title: incoming(nodes.title), area: incoming(nodes.area) } })
      .run();
  }
  if (pack.edges.length > 0) {
    tx.insert(edges)
      .values(pack.edges.map((e) => ({ fromId: e.from, toId: e.to, area: pack.area })))
      .onConflictDoNothing()
      .run();
  }
  if (pack.lessons.length > 0) {
    tx.insert(lessons)
      .values(pack.lessons.map((l) => ({ id: l.id, nodeId: l.nodeId, area: pack.area, title: l.title, body: l })))
      .onConflictDoUpdate({
        target: lessons.id,
        set: {
          nodeId: incoming(lessons.nodeId),
          area: incoming(lessons.area),
          title: incoming(lessons.title),
          body: incoming(lessons.body),
        },
      })
      .run();
  }
  if (pack.questions.length > 0) {
    tx.insert(questions)
      .values(
        pack.questions.map((q) => ({
          id: q.id,
          nodeId: q.nodeId,
          area: pack.area,
          depth: q.depth,
          format: q.format,
          body: q,
        })),
      )
      .onConflictDoUpdate({
        target: questions.id,
        set: {
          nodeId: incoming(questions.nodeId),
          area: incoming(questions.area),
          depth: incoming(questions.depth),
          format: incoming(questions.format),
          body: incoming(questions.body),
        },
      })
      .run();
  }
  if (pack.sources.length > 0) {
    tx.insert(sources)
      .values(pack.sources.map((s) => ({ id: s.id, area: pack.area, body: s })))
      .onConflictDoUpdate({ target: sources.id, set: { area: incoming(sources.area), body: incoming(sources.body) } })
      .run();
  }
}

/**
 * Install a content pack in one transaction: the area's old content goes and the pack's content comes in, or nothing
 * changes. A pack that is not newer than the installed one is skipped, so offering the same pack twice is safe.
 * Answer events are never touched: they refer to content by id, and the engine skips ids a pack no longer has.
 *
 * @param now When the import happens, as an ISO string; a parameter so tests control the clock.
 */
export function importPack(db: AppDatabase, pack: PackToImport, now: string): ImportResult {
  const installed = installedPackVersion(db, pack.area);
  if (installed !== undefined && installed >= pack.version) {
    return "already-current";
  }
  db.transaction((tx) => {
    replaceAreaContent(tx, pack);
    tx.insert(contentPacks)
      .values({ ...installedRow(pack), importedAt: now })
      .onConflictDoUpdate({ target: contentPacks.area, set: { ...installedRow(pack), importedAt: now } })
      .run();
  });
  return "imported";
}
