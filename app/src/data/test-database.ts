import { join } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import type { AppDatabase } from "./database";
import * as schema from "./schema";

const MIGRATIONS = join(__dirname, "..", "..", "drizzle");

/**
 * A SQLite database with the app's real migrations applied, for tests only. It runs the same SQL the phone runs, so a
 * test catches a wrong query or a migration that does not apply.
 *
 * @param file A database file to open, as the phone reopens its file after a restart; in memory when left out.
 */
export function createTestDatabase(file = ":memory:"): AppDatabase & { close(): void } {
  const sqlite = new Database(file);
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: MIGRATIONS });
  return Object.assign(db, { close: () => sqlite.close() });
}
