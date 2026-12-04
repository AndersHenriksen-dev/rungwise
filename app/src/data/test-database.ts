import { join } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import type { AppDatabase } from "./database";
import * as schema from "./schema";

const MIGRATIONS = join(__dirname, "..", "..", "drizzle");

/**
 * A fresh in-memory SQLite database with the app's real migrations applied, for tests only. It runs the same SQL the
 * phone runs, so a test catches a wrong query or a migration that does not apply.
 */
export function createTestDatabase(): AppDatabase {
  const db = drizzle(new Database(":memory:"), { schema });
  migrate(db, { migrationsFolder: MIGRATIONS });
  return db;
}
