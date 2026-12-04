/** @jest-environment node */
import { recordAnswer } from "./answers";
import type { PulledEvent, SyncRemote } from "./sync";
import { createSyncScheduler } from "./sync-scheduler";
import { createTestDatabase } from "./test-database";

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
