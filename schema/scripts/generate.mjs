// Generate one Zod schema module per JSON Schema file in src/json/.
// CI runs this and fails when the committed output differs, so the generated files never drift.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { jsonSchemaToZod } from "json-schema-to-zod";

const sourceDir = fileURLToPath(new URL("../src/json/", import.meta.url));
const targetDir = fileURLToPath(new URL("../src/generated/", import.meta.url));
mkdirSync(targetDir, { recursive: true });

const toCamel = (stem) => stem.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

for (const file of readdirSync(sourceDir)
  .filter((name) => name.endsWith(".schema.json"))
  .sort()) {
  const stem = file.replace(".schema.json", "");
  const schema = JSON.parse(readFileSync(join(sourceDir, file), "utf8"));
  const name = `${toCamel(stem)}Schema`;
  const body = jsonSchemaToZod(schema, { module: "esm", name, type: true });
  const header = `// Generated from src/json/${file} by scripts/generate.mjs. Do not edit by hand.\n`;
  writeFileSync(join(targetDir, `${stem}.ts`), header + body);
}
