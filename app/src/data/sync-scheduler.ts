import type { AppDatabase } from "./database";
import { type SyncRemote, type SyncResult, syncOnce } from "./sync";

/**
 * Run sync in the background without ever running two at once. A request that arrives while a run is going waits for
 * it and then runs once more, so an answer given mid-sync is still pushed promptly.
 */
export function createSyncScheduler(db: AppDatabase, remote: SyncRemote, onError: (error: unknown) => void) {
  let running: Promise<void> | undefined;
  let again = false;
  let last: SyncResult | undefined;

  async function loop(): Promise<void> {
    do {
      again = false;
      try {
        last = await syncOnce(db, remote);
      } catch (error) {
        onError(error);
      }
    } while (again);
    running = undefined;
  }

  return {
    /** Ask for a sync soon. Safe to call often: after every answer, on start and when the app comes to the front. */
    request(): Promise<void> {
      if (running) {
        again = true;
        return running;
      }
      running = loop();
      return running;
    },
    /** The result of the last finished run, for a sync status line. */
    lastResult(): SyncResult | undefined {
      return last;
    },
  };
}

/** The scheduler `createSyncScheduler` returns. */
export type SyncScheduler = ReturnType<typeof createSyncScheduler>;
