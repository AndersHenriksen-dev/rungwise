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
const readSchema = (file) => JSON.parse(readFileSync(join(sourceDir, file), "utf8"));

// json-schema-to-zod turns every $ref into z.any(), so refs are inlined first: "other.schema.json" to that
// file and "#/$defs/name" to the definition in the file that holds the ref. None of the schemas is recursive.
const inlineRefs = (node, defs) => {
  if (Array.isArray(node)) return node.map((item) => inlineRefs(item, defs));
  if (node === null || typeof node !== "object") return node;
  const { $ref, $defs, $schema, $id, ...rest } = node;
  const inlined = Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, inlineRefs(value, defs)]));
  if ($ref === undefined) return inlined;
  const target = $ref.startsWith("#/$defs/") ? inlineRefs(defs[$ref.slice(8)], defs) : bundle($ref);
  return { ...target, ...inlined };
};

const bundle = (file) => {
  const schema = readSchema(file);
  return inlineRefs(schema, schema.$defs ?? {});
};

for (const file of readdirSync(sourceDir)
  .filter((name) => name.endsWith(".schema.json"))
  .sort()) {
  const stem = file.replace(".schema.json", "");
  const name = `${toCamel(stem)}Schema`;
  const body = jsonSchemaToZod(bundle(file), { module: "esm", name, type: true });
  const header = `// Generated from src/json/${file} by scripts/generate.mjs. Do not edit by hand.\n`;
  writeFileSync(join(targetDir, `${stem}.ts`), header + body);
}
