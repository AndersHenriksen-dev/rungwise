import type { AppDatabase } from "./database";
import { type SyncRemote, type SyncResult, syncOnce } from "./sync";

/**
 * How often to try again while answers wait to be pushed and the app is open. Sync already runs after every answer and
 * when the app comes to the front; this covers signal coming back while I sit on the same screen.
 */
export const SYNC_RETRY_MS = 60_000;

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
    /** Resolves once no run is going, without starting one. Sign-out waits on it so no run writes after the wipe. */
    idle(): Promise<void> {
      return running ?? Promise.resolve();
    },
    /** The result of the last finished run, for a sync status line. */
    lastResult(): SyncResult | undefined {
      return last;
    },
  };
}

/** The scheduler `createSyncScheduler` returns. */
export type SyncScheduler = ReturnType<typeof createSyncScheduler>;

/**
 * Call `retry` every `intervalMs` while `hasPending` says there is something to send. Cheap when nothing is pending: one
 * small read a minute. Returns a function that stops the timer.
 */
export function retryWhilePending(
  hasPending: () => boolean,
  retry: () => Promise<void>,
  intervalMs: number = SYNC_RETRY_MS,
): () => void {
  const timer = setInterval(() => {
    try {
      if (hasPending()) void retry();
    } catch (error: unknown) {
      // A failed check skips this round; the timer tries again next interval.
      console.warn("Sync retry check failed", error);
    }
  }, intervalMs);
  return () => clearInterval(timer);
}
