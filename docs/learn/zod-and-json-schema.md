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
- A **generator** reads each JSON Schema file and writes the matching Zod module. On the Python side a generator will
  write Pydantic models from the same files (milestone 2).

```text
schema/src/json/*.schema.json  ──generate──>  schema/src/generated/*.ts  (Zod + types)
                               ──generate──>  Pydantic models (factory, milestone 2)
```

## How this repo uses it

- [schema/src/json/depth-level.schema.json](../../schema/src/json/depth-level.schema.json) is the first schema.
- [schema/scripts/generate.mjs](../../schema/scripts/generate.mjs) runs `json-schema-to-zod` on every file and runs
  Biome's safe fixes and formatter over the output, so generated code passes the same lint as hand-written code.
- [schema/src/index.ts](../../schema/src/index.ts) re-exports the schemas and types under clean names.
- The `schema` CI job regenerates and fails if the committed files differ.

## Commands I will use most

```bash
pnpm --filter @rungwise/schema generate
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

## Read more

- [Zod docs](https://zod.dev/)
- [JSON Schema: getting started](https://json-schema.org/learn/getting-started-step-by-step)
- [json-schema-to-zod](https://github.com/StefanTerdell/json-schema-to-zod)
