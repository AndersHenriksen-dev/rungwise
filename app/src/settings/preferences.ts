import "expo-sqlite/localStorage/install";
import { useSyncExternalStore } from "react";
import { z } from "zod";

/**
 * My settings, kept on the device in localStorage (expo-sqlite's on the phone, the browser's on web). Read once,
 * checked against a schema since the stored text could be anything, and shared with every screen that reads them.
 */
const Preferences = z.object({
  /** Opens every lesson whatever its prerequisites, to try the whole app. Mastery and progress still count as usual. */
  unlockAll: z.boolean().catch(false),
});
export type Preferences = z.infer<typeof Preferences>;

const KEY = "rungwise.settings";
const DEFAULTS: Preferences = { unlockAll: false };

function load(): Preferences {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return raw ? Preferences.parse(JSON.parse(raw)) : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

let current: Preferences = load();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Change some settings, save them and redraw every screen that reads them. */
export function updatePreferences(change: Partial<Preferences>): void {
  current = { ...current, ...change };
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(current));
  } catch {
    // Not saving is fine: the change still holds until the app closes.
  }
  for (const listener of listeners) listener();
}

export function usePreferences(): Preferences {
  // The web export renders in Node, where nothing is stored yet, so it draws the defaults.
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => DEFAULTS,
  );
}
