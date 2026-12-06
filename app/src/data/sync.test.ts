/** @jest-environment node */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AnswerEvent } from "@rungwise/schema";
import { deviceId, listAnswers, recordAnswer, unsyncedAnswers } from "./answers";
import type { AppDatabase } from "./database";
import { PULL_OVERLAP, type PulledEvent, SYNC_BATCH_SIZE, type SyncRemote, syncCursor, syncOnce } from "./sync";
import { createTestDatabase } from "./test-database";

/** An in-memory stand-in for the `answer_events` table: ignores known ids and numbers rows in arrival order. */
class FakeRemote implements SyncRemote {
  rows: PulledEvent[] = [];
  pushCalls = 0;
  failNextPush = false;

  async push(events: readonly AnswerEvent[]): Promise<void> {
    this.pushCalls += 1;
    if (this.failNextPush) {
      this.failNextPush = false;
      throw new Error("offline");
    }
    for (const event of events) {
      if (!this.rows.some((r) => r.event.id === event.id)) {
        this.rows.push({ seq: this.rows.length + 1, event });
      }
    }
  }

  async pullAfter(afterSeq: number, limit: number): Promise<readonly PulledEvent[]> {
    return this.rows.filter((r) => r.seq > afterSeq).slice(0, limit);
  }
}

const NOW = () => "2026-12-04T09:00:00.000Z";

function answer(db: AppDatabase, questionId: string): AnswerEvent {
  return recordAnswer(db, {
    questionId,
    nodeId: "interest",
    depth: "remember",
    format: "multipleChoice",
    context: "review",
    correct: true,
  });
}

describe("syncOnce", () => {
  it("pushes local answers and marks them synced", async () => {
    const db = createTestDatabase();
    const remote = new FakeRemote();
    answer(db, "q1");
    answer(db, "q2");
    expect(await syncOnce(db, remote, NOW)).toEqual({ pushed: 2, pulled: 2, cursor: 2 });
    expect(unsyncedAnswers(db, 10)).toHaveLength(0);
    expect(remote.rows).toHaveLength(2);
  });

  it("merges two devices into the union of their logs", async () => {
    const phone = createTestDatabase();
    const laptop = createTestDatabase();
    const remote = new FakeRemote();
    answer(phone, "q1");
    answer(laptop, "q2");
    await syncOnce(phone, remote, NOW);
    await syncOnce(laptop, remote, NOW);
    await syncOnce(phone, remote, NOW);
    const ids = (db: AppDatabase) => listAnswers(db).map((e) => e.id);
    expect(ids(phone)).toHaveLength(2);
    expect(ids(phone).sort()).toEqual(ids(laptop).sort());
  });

  it("keeps unsent answers queued when the push fails, and sends them next time", async () => {
    const db = createTestDatabase();
    const remote = new FakeRemote();
    answer(db, "q1");
    remote.failNextPush = true;
    await expect(syncOnce(db, remote, NOW)).rejects.toThrow("offline");
    expect(unsyncedAnswers(db, 10)).toHaveLength(1);
    await syncOnce(db, remote, NOW);
    expect(unsyncedAnswers(db, 10)).toHaveLength(0);
    expect(remote.rows).toHaveLength(1);
  });

  it("pages through more events than one batch", async () => {
    const source = createTestDatabase();
    const target = createTestDatabase();
    const remote = new FakeRemote();
    for (let i = 0; i < SYNC_BATCH_SIZE + 3; i += 1) answer(source, `q${i}`);
    await syncOnce(source, remote, NOW);
    const result = await syncOnce(target, remote, NOW);
    expect(result.pulled).toBe(SYNC_BATCH_SIZE + 3);
    expect(listAnswers(target)).toHaveLength(SYNC_BATCH_SIZE + 3);
    expect(syncCursor(target)).toBe(SYNC_BATCH_SIZE + 3);
  });

  it("re-reads a small overlap before the cursor, so a late-committed row is not missed", async () => {
    const db = createTestDatabase();
    const other = createTestDatabase();
    const remote = new FakeRemote();
    for (let i = 0; i < PULL_OVERLAP + 5; i += 1) answer(other, `q${i}`);
    await syncOnce(other, remote, NOW);
    await syncOnce(db, remote, NOW);
    const late = answer(other, "late");
    remote.rows.splice(remote.rows.length - 1, 0, { seq: remote.rows.length, event: late });
    await syncOnce(db, remote, NOW);
    expect(listAnswers(db).some((e) => e.id === late.id)).toBe(true);
  });

  it("keeps answers, the device id and the cursor across a restart, and pushes what was unsent", async () => {
    const dir = mkdtempSync(join(tmpdir(), "rungwise-"));
    const file = join(dir, "rungwise.db");
    try {
      const remote = new FakeRemote();
      const before = createTestDatabase(file);
      answer(before, "q1");
      await syncOnce(before, remote, NOW);
      const offline = answer(before, "q2");
      const id = deviceId(before);
      before.close();

      const after = createTestDatabase(file);
      expect(listAnswers(after).map((e) => e.questionId)).toEqual(["q1", "q2"]);
      expect(deviceId(after)).toBe(id);
      expect(syncCursor(after)).toBe(1);
      expect(unsyncedAnswers(after, 10).map((e) => e.id)).toEqual([offline.id]);
      expect(await syncOnce(after, remote, NOW)).toMatchObject({ pushed: 1, cursor: 2 });
      after.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
