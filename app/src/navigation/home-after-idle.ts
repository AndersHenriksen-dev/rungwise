import { router } from "expo-router";
import { useEffect } from "react";
import { AppState, type AppStateStatus } from "react-native";

/** How long the app may sit in the background before it reopens on home instead of the last screen. */
export const IDLE_RESET_MS = 30 * 60 * 1000;

/**
 * Builds an app state listener that calls `onLongIdle` when the app comes back to the foreground at least `limitMs`
 * after it left. The clock is passed in so tests can move time.
 */
export function idleWatcher(
  onLongIdle: () => void,
  now: () => number = Date.now,
  limitMs: number = IDLE_RESET_MS,
): (state: AppStateStatus) => void {
  let leftAt: number | undefined;
  return (state) => {
    if (state === "active") {
      if (leftAt !== undefined && now() - leftAt >= limitMs) onLongIdle();
      leftAt = undefined;
    } else if (leftAt === undefined) {
      leftAt = now();
    }
  };
}

function goHome(): void {
  if (router.canDismiss()) router.dismissAll();
  router.replace("/");
}

/**
 * Sends the app back to home when it comes back after a long idle. A cold start on a phone already opens on home,
 * because the router does not restore screens. Answers are saved to SQLite when submitted, so only an unsubmitted one is
 * dropped.
 */
export function useHomeAfterIdle(): void {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", idleWatcher(goHome));
    return () => subscription.remove();
  }, []);
}
