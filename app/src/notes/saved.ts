import "expo-sqlite/localStorage/install";
import { useSyncExternalStore } from "react";
import { z } from "zod";

/**
 * The reference cards I starred, by node id, kept on the device in localStorage (expo-sqlite's on the phone, the
 * browser's on web). Read once, checked against a schema since the stored text could be anything.
 */
const KEY = "rungwise.saved-notes";
const Saved = z.array(z.string());
const NONE: readonly string[] = [];

function load(): readonly string[] {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return raw ? Saved.parse(JSON.parse(raw)) : NONE;
  } catch {
    return NONE;
  }
}

let current: readonly string[] = load();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Star a card, or unstar it if it is starred, then redraw every screen that reads the list. */
export function toggleSaved(nodeId: string): void {
  current = current.includes(nodeId) ? current.filter((id) => id !== nodeId) : [...current, nodeId];
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(current));
  } catch {
    // Not saving is fine: the star still holds until the app closes.
  }
  for (const listener of listeners) listener();
}

/** The starred node ids, redrawing the calling component whenever they change. */
export function useSavedNotes(): readonly string[] {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => NONE,
  );
}
