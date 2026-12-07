import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * The local SQLite tables. Content tables are filled only by the pack importer and are read only to the rest of the
 * app; `answerEvents` is append only. Change a table here, then run `pnpm --filter @rungwise/app db:generate` to write
 * the migration.
 */

/** One concept in the shared DAG, as `ConceptNode` in `@rungwise/schema`. */
export const nodes = sqliteTable("nodes", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  area: text("area").notNull(),
});

/** A prerequisite edge: `fromId` must be mastered before `toId` unlocks. */
export const edges = sqliteTable(
  "edges",
  {
    fromId: text("from_id").notNull(),
    toId: text("to_id").notNull(),
    area: text("area").notNull(),
  },
  (table) => [primaryKey({ columns: [table.fromId, table.toId] }), index("edges_to_idx").on(table.toId)],
);

/** A lesson. The full pack entry is kept as JSON in `body`, so the content shape can grow without a migration. */
export const lessons = sqliteTable(
  "lessons",
  {
    id: text("id").primaryKey(),
    nodeId: text("node_id").notNull(),
    area: text("area").notNull(),
    title: text("title").notNull(),
    body: text("body", { mode: "json" }).notNull(),
  },
  (table) => [index("lessons_node_idx").on(table.nodeId)],
);

/** A question. Columns hold what queries filter on; the full entry is JSON in `body`. */
export const questions = sqliteTable(
  "questions",
  {
    id: text("id").primaryKey(),
    nodeId: text("node_id").notNull(),
    area: text("area").notNull(),
    depth: text("depth").notNull(),
    format: text("format").notNull(),
    body: text("body", { mode: "json" }).notNull(),
  },
  (table) => [index("questions_node_idx").on(table.nodeId)],
);

/** A cited source, shown under a lesson. */
export const sources = sqliteTable("sources", {
  id: text("id").primaryKey(),
  area: text("area").notNull(),
  body: text("body", { mode: "json" }).notNull(),
});

/** Which version of each area's content pack is installed. */
export const contentPacks = sqliteTable("content_packs", {
  area: text("area").primaryKey(),
  version: integer("version").notNull(),
  validAsOf: text("valid_as_of").notNull(),
  /** The area's node ids in path order, as the pack's `route`. */
  route: text("route", { mode: "json" }).$type<string[]>().notNull(),
  /** The area's display name and its topic ("finance", "ai" or "management"), from the pack. Empty for packs that predate them. */
  title: text("title"),
  topic: text("topic"),
  /** Named parts of the area, each from its start node to the next section's start. Empty when the pack names none. */
  sections: text("sections", { mode: "json" }).$type<{ title: string; startNodeId: string }[]>(),
  importedAt: text("imported_at").notNull(),
});

/**
 * The append-only answer log, one row per `AnswerEvent`. `syncedAt` is the only column ever updated: it is local
 * bookkeeping for the push, not part of the event.
 */
export const answerEvents = sqliteTable(
  "answer_events",
  {
    id: text("id").primaryKey(),
    questionId: text("question_id").notNull(),
    nodeId: text("node_id").notNull(),
    depth: text("depth").notNull(),
    format: text("format").notNull(),
    context: text("context").notNull(),
    checkpointId: text("checkpoint_id"),
    correct: integer("correct", { mode: "boolean" }).notNull(),
    answeredAt: text("answered_at").notNull(),
    deviceId: text("device_id").notNull(),
    response: text("response", { mode: "json" }),
    syncedAt: text("synced_at"),
  },
  (table) => [index("answer_events_node_idx").on(table.nodeId), index("answer_events_unsynced_idx").on(table.syncedAt)],
);

/** Small key-value store for the device id and the sync cursor. */
export const meta = sqliteTable("meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});
