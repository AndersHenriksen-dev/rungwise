import { router } from "expo-router";
import { useEffect } from "react";
import { AppState, type AppStateStatus, Platform } from "react-native";
import { forgetGreeted } from "@/onboarding/first-run";

/** How long the app may sit in the background before it reopens on the front page instead of the last screen. */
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
  forgetGreeted();
  if (router.canDismiss()) router.dismissAll();
  router.replace("/welcome");
}

/**
 * Sends the app back to the front page when it comes back after a long idle, as a cold start does. Answers are saved
 * to SQLite when submitted, so only an unsubmitted one is
 * dropped.
 */
export function useHomeAfterIdle(): void {
  useEffect(() => {
    // The web build has no front page per visit, and a hidden browser tab is not an idle phone.
    if (Platform.OS === "web") return;
    const subscription = AppState.addEventListener("change", idleWatcher(goHome));
    return () => subscription.remove();
  }, []);
}
