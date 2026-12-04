import "expo-sqlite/localStorage/install";
import { useSyncExternalStore } from "react";
import { z } from "zod";
import { DEFAULT_HUE } from "@/theme/palette";

/**
 * My settings, kept on the device in localStorage (expo-sqlite's on the phone, the browser's on web). Read once,
 * checked against a schema since the stored text could be anything, and shared with every screen that reads them.
 */
const Preferences = z.object({
  /** Opens every lesson whatever its prerequisites, to try the whole app. Mastery and progress still count as usual. */
  unlockAll: z.boolean().catch(false),
  /** Light, dark, or whatever the phone is set to. */
  scheme: z.enum(["system", "light", "dark"]).catch("system"),
  /** The primary colour's hue in degrees. Every themed colour is derived from it. */
  hue: z.number().min(0).max(360).catch(DEFAULT_HUE),
});
export type Preferences = z.infer<typeof Preferences>;

const KEY = "rungwise.settings";
const DEFAULTS: Preferences = { unlockAll: false, scheme: "system", hue: DEFAULT_HUE };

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
