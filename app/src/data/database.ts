import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import type * as schema from "./schema";

/**
 * The database every data function takes. It is the shape both the expo-sqlite driver (in the app) and the
 * better-sqlite3 driver (in tests) produce, so the same functions run against real SQLite in both.
 */
export type AppDatabase = BaseSQLiteDatabase<"sync", unknown, typeof schema>;
