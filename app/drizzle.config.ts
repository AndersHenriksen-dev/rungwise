import { defineConfig } from "drizzle-kit";

/** drizzle-kit reads this to write migrations from src/data/schema.ts into drizzle/. */
export default defineConfig({
  dialect: "sqlite",
  driver: "expo",
  schema: "./src/data/schema.ts",
  out: "./drizzle",
});
