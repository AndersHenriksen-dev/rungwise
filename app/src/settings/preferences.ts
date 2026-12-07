import "expo-sqlite/localStorage/install";
import { useSyncExternalStore } from "react";
import { z } from "zod";
import { DEFAULT_HUE } from "@/theme/palette";

/** The chime's loudness before I change it: a cue, not a fanfare. */
const DEFAULT_VOLUME = 60;

/**
 * My settings, kept on the device in localStorage (expo-sqlite's on the phone, the browser's on web). Read once,
 * checked against a schema since the stored text could be anything, and shared with every screen that reads them.
 */
const Preferences = z.object({
  /** Opens every lesson whatever its prerequisites, to try the whole app. Mastery and progress still count as usual. */
  unlockAll: z.boolean().catch(false),
  /** Lists every reference card in the Notes tab, not only those of rungs I have studied. */
  unlockAllNotes: z.boolean().catch(false),
  /** Light, dark, or whatever the phone is set to. */
  scheme: z.enum(["system", "light", "dark"]).catch("system"),
  /** The primary colour's hue in degrees. Every themed colour is derived from it. */
  hue: z.number().min(0).max(360).catch(DEFAULT_HUE),
  /** Plays the chime for a finished rung. The tap still comes with sound off. */
  soundOn: z.boolean().catch(true),
  /** Every haptic: the answer buzz and the rung-done taps and rumble. */
  vibrationOn: z.boolean().catch(true),
  /** The chime's loudness, 0 to 100, as a share of the phone's own volume. */
  volume: z.number().int().min(0).max(100).catch(DEFAULT_VOLUME),
});
export type Preferences = z.infer<typeof Preferences>;

const KEY = "rungwise.settings";
const DEFAULTS: Preferences = {
  unlockAll: false,
  unlockAllNotes: false,
  scheme: "system",
  hue: DEFAULT_HUE,
  soundOn: true,
  vibrationOn: true,
  volume: DEFAULT_VOLUME,
};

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

/** The settings as they are now, for code outside React, such as the chime. */
export function getPreferences(): Preferences {
  return current;
}

/** The settings, redrawing the calling component whenever they change. */
export function usePreferences(): Preferences {
  // The web export renders in Node, where nothing is stored yet, so it draws the defaults.
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => DEFAULTS,
  );
}
