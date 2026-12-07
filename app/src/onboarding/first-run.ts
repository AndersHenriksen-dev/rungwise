import "expo-sqlite/localStorage/install";
import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

/**
 * Whether this install has been through the welcome and intro, kept in localStorage (expo-sqlite's on the phone, the
 * browser's on web). Its own key, not part of the settings, so clearing one never resets the other.
 */
const KEY = "rungwise.welcomed";

function read(): boolean {
  try {
    return globalThis.localStorage?.getItem(KEY) === "1";
  } catch {
    // An unreadable store shows the intro again, which costs one tap on Skip.
    return false;
  }
}

let welcomed = read();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Remember that the intro is done, so the app opens on the path from now on. */
export function markWelcomed(): void {
  welcomed = true;
  try {
    globalThis.localStorage?.setItem(KEY, "1");
  } catch {
    // Not saving is fine: the intro shows again on the next launch, and Skip is one tap.
  }
  for (const listener of listeners) listener();
}

/** Forget the intro was seen, so the next launch shows it again. Tests use it to start each case fresh. */
export function forgetWelcomed(): void {
  welcomed = false;
  try {
    globalThis.localStorage?.removeItem(KEY);
  } catch {
    // Nothing stored means nothing to forget.
  }
  for (const listener of listeners) listener();
}

/** True once the intro is done or skipped. */
export function useWelcomed(): boolean {
  // The web export renders in Node, where nothing is stored: it draws the path, and a fresh browser then redirects.
  return useSyncExternalStore(
    subscribe,
    () => welcomed,
    () => true,
  );
}

// Whether the front page has been passed since the app started. In memory only, so every cold start on the phone opens
// on the front page. The web build skips it: a reload there is not a fresh visit, and the QA walk opens pages by URL.
let greeted = Platform.OS === "web";
const greetedListeners = new Set<() => void>();

function setGreeted(value: boolean): void {
  greeted = value;
  for (const listener of greetedListeners) listener();
}

function subscribeGreeted(listener: () => void): () => void {
  greetedListeners.add(listener);
  return () => greetedListeners.delete(listener);
}

/** Remember that the front page was passed in this run of the app. */
export function markGreeted(): void {
  setGreeted(true);
}

/** Show the front page again before the path, as after a long idle. */
export function forgetGreeted(): void {
  setGreeted(false);
}

/** True once the front page has been passed since the app started. */
export function useGreeted(): boolean {
  return useSyncExternalStore(
    subscribeGreeted,
    () => greeted,
    () => true,
  );
}
