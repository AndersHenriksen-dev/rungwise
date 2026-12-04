import { drizzle } from "drizzle-orm/expo-sqlite";
import { getRandomValues } from "expo-crypto";
import { openDatabaseAsync } from "expo-sqlite";
import * as schema from "./schema";

/** The one database file on the phone. The web demo uses the same name in the browser's storage. */
export const DATABASE_NAME = "rungwise.db";

// Hermes has no crypto.getRandomValues, and uuidv7 would fall back to Math.random without it.
function installRandomValues(): void {
  const target = globalThis as { crypto?: { getRandomValues?: unknown } };
  if (typeof target.crypto?.getRandomValues === "function") return;
  target.crypto = { ...(target.crypto ?? {}), getRandomValues };
}

/**
 * Open the app database with change events on, which `useLiveQuery` needs to re-render screens after a write.
 * The first open is async because on web it waits for the SQLite worker to load; every query after it is sync.
 * Call once; `DataProvider` does.
 */
export async function openAppDatabase() {
  installRandomValues();
  const sqlite = await openDatabaseAsync(DATABASE_NAME, { enableChangeListener: true });
  return drizzle(sqlite, { schema });
}

/** The database type the app holds: the expo-sqlite driver over the app schema. */
export type ExpoAppDatabase = Awaited<ReturnType<typeof openAppDatabase>>;
