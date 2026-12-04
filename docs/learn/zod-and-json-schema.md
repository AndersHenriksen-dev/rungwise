# Zod and JSON Schema code generation

## What problem it solves

Content packs are written by the Python factory and read by the TypeScript app and MCP server. If each side describes
the shape of a lesson by hand, the two descriptions drift, and the app breaks on a pack that the factory thought was
fine. One schema, generated into both languages, makes that drift impossible. Zod also checks data at runtime: types
vanish at build time, so only a runtime parse can catch a malformed file or payload.

## Mental model

- **JSON Schema** is a language-neutral description of a JSON document. It is the single source of truth here.
- **Zod** is a TypeScript library where a schema is a value: `schema.parse(data)` returns typed data or throws, and
  `z.infer<typeof schema>` gives the static type, so the type and the check cannot disagree.
- A **generator** reads each JSON Schema file and writes the matching Zod module. On the Python side
  `datamodel-code-generator` writes Pydantic models from the same files.
- A **`$ref`** points at another schema: `"question.schema.json"` for another file, `"#/$defs/choice"` for a definition
  in the same file. `json-schema-to-zod` does not follow refs (it writes `z.any()`), so `generate.mjs` inlines every
  ref before generating. `datamodel-code-generator` follows them itself and writes one Python module per file.
- A **`title`** on a schema or a `$defs` entry becomes the Python class name (`--use-title-as-name`), which is why each
  question format has one (`NumericQuestion`, `ScenarioQuestion`).

```text
schema/src/json/*.schema.json  ──generate.mjs──────────────>  schema/src/generated/*.ts  (Zod + types)
                               ──generate_pydantic.sh──────>  src/app/lib/schema/*.py    (Pydantic models)
```

## How this repo uses it

- [schema/src/json/](../../schema/src/json/) holds the graph shapes (`concept-node`, `concept-edge`, `depth-level`)
  and the content shapes (`lesson`, `question`, `source`, `content-pack`, `manifest`).
- [schema/scripts/generate.mjs](../../schema/scripts/generate.mjs) inlines refs, runs `json-schema-to-zod` on every
  file and runs Biome's safe fixes and formatter over the output, so generated code passes the same lint as
  hand-written code.
- [schema/scripts/generate_pydantic.sh](../../schema/scripts/generate_pydantic.sh) runs `datamodel-codegen` into
  [src/app/lib/schema/](../../src/app/lib/schema/) and formats it with the repo's ruff config. The content checker in
  Python reads `content/` through these models.
- [schema/src/index.ts](../../schema/src/index.ts) re-exports the schemas and types under clean names.
- The `schema` CI job regenerates both and fails if the committed files differ.

## Commands I will use most

```bash
pnpm --filter @rungwise/schema generate   # Zod and Pydantic in one go; needs uv sync first
```

```ts
import { depthLevelSchema, type DepthLevel } from "@rungwise/schema";
const level: DepthLevel = depthLevelSchema.parse(row.level); // throws on anything else
const result = depthLevelSchema.safeParse(input);            // { success, data | error }, no throw
```

## Common mistakes

- Editing a file in `src/generated/` by hand. The next generate overwrites it and CI fails until it matches.
- Changing a JSON Schema without running generate and committing the output.
- Parsing the same data again deeper inside the app. Parse once at the edge, then pass the typed value.
- Adding `minLength` to the string items of an array. `datamodel-code-generator` then wraps each string in its own
  `RootModel` class, so `list[str]` becomes `list[Step]`. Check string items in code instead.
- Expecting `propertyNames` to be enforced by Zod. `json-schema-to-zod` drops it; Pydantic keeps it.

## Read more

- [Zod docs](https://zod.dev/)
- [JSON Schema: getting started](https://json-schema.org/learn/getting-started-step-by-step)
- [json-schema-to-zod](https://github.com/StefanTerdell/json-schema-to-zod)
- [datamodel-code-generator](https://koxudaxi.github.io/datamodel-code-generator/)
