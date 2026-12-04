import "expo-sqlite/localStorage/install";

/** The topic the app opens on: the one picked last, kept in localStorage (expo-sqlite's on the phone, the browser's on web). */
const KEY = "rungwise.topic";

export function readLastTopic(): string | undefined {
  try {
    return globalThis.localStorage?.getItem(KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function saveLastTopic(topicId: string): void {
  try {
    globalThis.localStorage?.setItem(KEY, topicId);
  } catch {
    // Not remembering the topic is fine: the app opens on the first topic instead.
  }
}
