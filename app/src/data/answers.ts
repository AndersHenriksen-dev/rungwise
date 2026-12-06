import type { Answer } from "@rungwise/engine";
import type { AnswerEvent } from "@rungwise/schema";
import { asc, eq, inArray, isNull } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import type { AppDatabase } from "./database";
import { answerEvents, meta } from "./schema";

const DEVICE_ID_KEY = "device_id";

/** What a screen passes when the learner answers: everything in an `AnswerEvent` except what this module adds. */
export type AnswerInput = Omit<AnswerEvent, "id" | "deviceId" | "answeredAt"> & { readonly answeredAt?: Date };

type AnswerEventRow = typeof answerEvents.$inferSelect;

/** Map a stored row back to an `AnswerEvent`. The columns are only ever written from parsed events. */
export function toAnswerEvent(row: AnswerEventRow): AnswerEvent {
  const event: AnswerEvent = {
    id: row.id,
    questionId: row.questionId,
    nodeId: row.nodeId,
    depth: row.depth as AnswerEvent["depth"],
    format: row.format as AnswerEvent["format"],
    context: row.context as AnswerEvent["context"],
    correct: row.correct,
    answeredAt: row.answeredAt,
    deviceId: row.deviceId,
  };
  if (row.checkpointId !== null) event.checkpointId = row.checkpointId;
  if (row.response !== null) event.response = row.response;
  return event;
}

/**
 * This install's device id, made on first use and kept in `meta`. Merging two devices' logs keeps every row, and the
 * device id says which phone each came from.
 */
export function deviceId(db: AppDatabase): string {
  const row = db.select({ value: meta.value }).from(meta).where(eq(meta.key, DEVICE_ID_KEY)).get();
  if (row) return row.value;
  const id = uuidv7();
  db.insert(meta).values({ key: DEVICE_ID_KEY, value: id }).onConflictDoNothing().run();
  return id;
}

/**
 * Append one answer to the local log with a fresh UUIDv7 id, and return the stored event. This is the only way the app
 * writes an answer; rows are never updated or deleted afterwards.
 */
export function recordAnswer(db: AppDatabase, input: AnswerInput): AnswerEvent {
  const { answeredAt, ...rest } = input;
  const event: AnswerEvent = {
    ...rest,
    id: uuidv7(),
    deviceId: deviceId(db),
    answeredAt: (answeredAt ?? new Date()).toISOString(),
  };
  insertEvents(db, [event], null);
  return event;
}

/**
 * Insert events, keeping the row already stored when an id exists. Used by `recordAnswer` and by the pull side of
 * sync, which is why a second copy of an event is never an error.
 *
 * @param syncedAt `null` for a new local answer that still has to be pushed; the pull time for events that came from
 *   the server.
 */
export function insertEvents(db: AppDatabase, events: readonly AnswerEvent[], syncedAt: string | null): void {
  if (events.length === 0) return;
  const rows = events.map((e) => ({
    id: e.id,
    questionId: e.questionId,
    nodeId: e.nodeId,
    depth: e.depth,
    format: e.format,
    context: e.context,
    checkpointId: e.checkpointId ?? null,
    correct: e.correct,
    // Stored in UTC so the text column sorts in time order whatever offset the event arrived with.
    answeredAt: new Date(e.answeredAt).toISOString(),
    deviceId: e.deviceId,
    response: e.response ?? null,
    syncedAt,
  }));
  db.insert(answerEvents).values(rows).onConflictDoNothing().run();
}

/** Mark pushed events as acknowledged by the server, so the next push skips them. */
export function markSynced(db: AppDatabase, ids: readonly string[], syncedAt: string): void {
  if (ids.length === 0) return;
  db.update(answerEvents)
    .set({ syncedAt })
    .where(inArray(answerEvents.id, [...ids]))
    .run();
}

/** Every answer in the log, oldest first: the input the engine recomputes mastery and FSRS state from. */
export function listAnswers(db: AppDatabase): AnswerEvent[] {
  return db
    .select()
    .from(answerEvents)
    .orderBy(asc(answerEvents.answeredAt), asc(answerEvents.id))
    .all()
    .map(toAnswerEvent);
}

/** Answers written on this device that the server has not acknowledged yet, oldest first. */
export function unsyncedAnswers(db: AppDatabase, limit: number): AnswerEvent[] {
  return db
    .select()
    .from(answerEvents)
    .where(isNull(answerEvents.syncedAt))
    .orderBy(asc(answerEvents.id))
    .limit(limit)
    .all()
    .map(toAnswerEvent);
}

/** Map a stored event to the engine's `Answer` shape. */
export function toEngineAnswer(event: AnswerEvent): Answer {
  const answer = {
    nodeId: event.nodeId,
    depth: event.depth,
    correct: event.correct,
    answeredAt: new Date(event.answeredAt),
    context: event.context,
  };
  return event.checkpointId === undefined ? answer : { ...answer, checkpointId: event.checkpointId };
}

/** Whether any answer written on this device still waits for the server, so a retry has something to send. */
export function hasUnsyncedAnswers(db: AppDatabase): boolean {
  return unsyncedAnswers(db, 1).length > 0;
}
