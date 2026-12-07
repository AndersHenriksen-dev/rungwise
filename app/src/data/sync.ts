import type { AnswerEvent } from "@rungwise/schema";
import { eq, inArray } from "drizzle-orm";
import { insertEvents, markSynced, unsyncedAnswers } from "./answers";
import type { AppDatabase } from "./database";
import { answerEvents, meta } from "./schema";

/** Events sent or fetched per request. Supabase caps a select at 1,000 rows by default. */
export const SYNC_BATCH_SIZE = 500;

/**
 * How many server sequence numbers before the cursor each pull starts at. Postgres hands out sequence numbers when a
 * row is inserted, not when its transaction commits, so a row can become visible after a higher one was already
 * pulled. Re-reading a small overlap catches it; the rows already held are ignored on insert.
 */
export const PULL_OVERLAP = 50;

const CURSOR_KEY = "sync_cursor";
const OWNER_KEY = "owner_user_id";

/** One event as the server returns it, with the sequence number the server gave it on arrival. */
export type PulledEvent = { readonly seq: number; readonly event: AnswerEvent };

/** The server side of sync. Supabase in the app, a fake in tests. */
export type SyncRemote = {
  /** Store events, ignoring any id the server already has. Must be safe to call again with the same events. */
  push(events: readonly AnswerEvent[]): Promise<void>;
  /** Events with a sequence number above `afterSeq`, lowest first, at most `limit` of them. */
  pullAfter(afterSeq: number, limit: number): Promise<readonly PulledEvent[]>;
};

/** What one sync run did. */
export type SyncResult = { readonly pushed: number; readonly pulled: number; readonly cursor: number };

/** The highest server sequence number this device has pulled, or 0 before the first pull. */
export function syncCursor(db: AppDatabase): number {
  const row = db.select({ value: meta.value }).from(meta).where(eq(meta.key, CURSOR_KEY)).get();
  return row ? Number(row.value) : 0;
}

function saveCursor(db: AppDatabase, cursor: number): void {
  db.insert(meta)
    .values({ key: CURSOR_KEY, value: String(cursor) })
    .onConflictDoUpdate({ target: meta.key, set: { value: String(cursor) } })
    .run();
}

async function pushAll(db: AppDatabase, remote: SyncRemote, now: () => string): Promise<number> {
  let pushed = 0;
  for (;;) {
    const batch = unsyncedAnswers(db, SYNC_BATCH_SIZE);
    if (batch.length === 0) return pushed;
    await remote.push(batch);
    markSynced(
      db,
      batch.map((e) => e.id),
      now(),
    );
    pushed += batch.length;
  }
}

async function pullAll(
  db: AppDatabase,
  remote: SyncRemote,
  now: () => string,
): Promise<{ pulled: number; cursor: number }> {
  let cursor = syncCursor(db);
  let after = Math.max(0, cursor - PULL_OVERLAP);
  let pulled = 0;
  for (;;) {
    const page = await remote.pullAfter(after, SYNC_BATCH_SIZE);
    insertEvents(
      db,
      page.map((p) => p.event),
      now(),
    );
    pulled += page.length;
    for (const { seq } of page) {
      after = Math.max(after, seq);
      cursor = Math.max(cursor, seq);
    }
    saveCursor(db, cursor);
    if (page.length < SYNC_BATCH_SIZE) return { pulled, cursor };
  }
}

/**
 * One sync run: push every unsent local answer, then pull every server event since the cursor. Pushing first means a
 * pull never misses this device's own answers. Every step is safe to repeat, so a run cut off by lost signal is fixed
 * by the next run, and merging two devices is the union of their logs.
 *
 * @param now Returns the current time as an ISO string; a parameter so tests control the clock.
 */
export async function syncOnce(
  db: AppDatabase,
  remote: SyncRemote,
  now: () => string = () => new Date().toISOString(),
): Promise<SyncResult> {
  const pushed = await pushAll(db, remote, now);
  const { pulled, cursor } = await pullAll(db, remote, now);
  return { pushed, pulled, cursor };
}

/**
 * Remove every answer and the sync cursor from this phone, as signing out does, so the next account to sign in starts
 * from its own log. The device id stays: it names the phone, not the person. Answers not yet pushed are lost, so the
 * caller syncs first and warns when that fails.
 */
export function forgetLocalProgress(db: AppDatabase): void {
  db.transaction((tx) => {
    tx.delete(answerEvents).run();
    tx.delete(meta)
      .where(inArray(meta.key, [CURSOR_KEY, OWNER_KEY]))
      .run();
  });
}

/** The account whose answers this phone holds, or `undefined` before accounts or after a sign-out. */
export function progressOwner(db: AppDatabase): string | undefined {
  return db.select({ value: meta.value }).from(meta).where(eq(meta.key, OWNER_KEY)).get()?.value;
}

/**
 * Hand the phone's progress to `userId`. Progress that belongs to another account is wiped first, in the same
 * transaction, so two accounts never share a log; progress with no owner (from before accounts) is kept.
 */
export function claimLocalProgress(db: AppDatabase, userId: string): void {
  const owner = progressOwner(db);
  if (owner === userId) return;
  if (owner !== undefined) forgetLocalProgress(db);
  db.insert(meta)
    .values({ key: OWNER_KEY, value: userId })
    .onConflictDoUpdate({ target: meta.key, set: { value: userId } })
    .run();
}
