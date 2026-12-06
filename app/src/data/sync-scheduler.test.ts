/** @jest-environment node */
import { hasUnsyncedAnswers, recordAnswer } from "./answers";
import type { PulledEvent, SyncRemote } from "./sync";
import { createSyncScheduler, retryWhilePending } from "./sync-scheduler";
import { createTestDatabase } from "./test-database";
import { fetchWithTimeout } from "./timed-fetch";

describe("createSyncScheduler", () => {
  it("never runs two syncs at once, and runs once more for a request made mid-run", async () => {
    const db = createTestDatabase();
    let active = 0;
    let maxActive = 0;
    let pushes = 0;
    const remote: SyncRemote = {
      async push() {
        active += 1;
        maxActive = Math.max(maxActive, active);
        pushes += 1;
        await new Promise((resolve) => setTimeout(resolve, 5));
        active -= 1;
      },
      async pullAfter(): Promise<readonly PulledEvent[]> {
        return [];
      },
    };
    const scheduler = createSyncScheduler(db, remote, () => {});
    recordAnswer(db, {
      questionId: "q",
      nodeId: "n",
      depth: "apply",
      format: "numeric",
      context: "lesson",
      correct: true,
    });
    const first = scheduler.request();
    recordAnswer(db, {
      questionId: "q",
      nodeId: "n",
      depth: "apply",
      format: "numeric",
      context: "lesson",
      correct: true,
    });
    const second = scheduler.request();
    scheduler.request();
    await Promise.all([first, second]);
    expect(maxActive).toBe(1);
    expect(pushes).toBe(2);
    expect(scheduler.lastResult()).toEqual({ pushed: 0, pulled: 0, cursor: 0 });
  });

  it("reports a failed run and keeps working", async () => {
    const db = createTestDatabase();
    const errors: unknown[] = [];
    const remote: SyncRemote = {
      async push() {
        throw new Error("offline");
      },
      async pullAfter() {
        return [];
      },
    };
    const scheduler = createSyncScheduler(db, remote, (e) => errors.push(e));
    recordAnswer(db, {
      questionId: "q",
      nodeId: "n",
      depth: "apply",
      format: "numeric",
      context: "lesson",
      correct: true,
    });
    await scheduler.request();
    expect(errors).toHaveLength(1);
  });
});

describe("offline and reconnecting", () => {
  afterEach(() => jest.useRealTimers());

  it("does not let a stalled request block the syncs after it", async () => {
    jest.useFakeTimers();
    const db = createTestDatabase();
    const errors: unknown[] = [];
    let online = false;
    const timed = fetchWithTimeout(1_000, (_input, init) =>
      online
        ? Promise.resolve(new Response("ok"))
        : new Promise((_resolve, reject) =>
            init?.signal?.addEventListener("abort", () => reject(new Error("aborted"))),
          ),
    );
    const pushed: string[] = [];
    const remote: SyncRemote = {
      async push(events) {
        await timed("https://example.test/push");
        pushed.push(...events.map((e) => e.id));
      },
      async pullAfter(): Promise<readonly PulledEvent[]> {
        return [];
      },
    };
    const scheduler = createSyncScheduler(db, remote, (error) => errors.push(error));
    const event = recordAnswer(db, {
      questionId: "q",
      nodeId: "n",
      depth: "apply",
      format: "numeric",
      context: "lesson",
      correct: true,
    });
    const stalledRun = scheduler.request();
    await jest.advanceTimersByTimeAsync(1_000);
    await stalledRun;
    expect(errors).toHaveLength(1);
    online = true;
    await scheduler.request();
    expect(pushed).toEqual([event.id]);
    expect(hasUnsyncedAnswers(db)).toBe(false);
  });

  it("retries every interval while answers wait, and not once they are sent", () => {
    jest.useFakeTimers();
    let pending = true;
    const retry = jest.fn(async () => {});
    const stop = retryWhilePending(() => pending, retry, 60_000);
    jest.advanceTimersByTime(120_000);
    expect(retry).toHaveBeenCalledTimes(2);
    pending = false;
    jest.advanceTimersByTime(120_000);
    expect(retry).toHaveBeenCalledTimes(2);
    pending = true;
    stop();
    jest.advanceTimersByTime(120_000);
    expect(retry).toHaveBeenCalledTimes(2);
  });
});
