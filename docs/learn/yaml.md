# The `yaml` package

## What problem it solves

Lesson visuals are written as YAML inside a fenced block in `lesson.md`, the same language as the rest of `content/`.
The app reads lesson bodies as text, so it needs a YAML parser of its own to turn a block into data. `yaml` is pure
JavaScript with no dependencies, so it runs the same on Hermes (Android) and in the browser.

## Mental model

`parse(text)` returns plain JavaScript values: objects, arrays, numbers, strings and booleans. It knows nothing about
the shape it should have, so the result goes straight into a Zod schema, like any other data that crossed a boundary.

## How this repo uses it

- [app/src/lesson/visuals/parse-visual.ts](../../app/src/lesson/visuals/parse-visual.ts) parses a ```visual block and
  checks it with `visualSchema` from `@rungwise/schema`. A block that fails is left out of the lesson instead of
  breaking it.
- The Python side reads the same blocks with PyYAML in
  [src/app/lib/content/visuals.py](../../src/app/lib/content/visuals.py) and checks them against the Pydantic models
  generated from the same JSON Schema, so a broken block fails the content check before it ships.

## Commands and APIs I will use most

```ts
import { parse } from "yaml";
const data: unknown = parse("type: lossRecovery\nloss: 0.3");
```

```bash
pnpm --filter @rungwise/app add yaml   # then pin the exact version in package.json
```

## Common mistakes

- Trusting the parsed value's shape. `parse` returns whatever the text says; only the Zod parse gives it a type.
- YAML 1.1 and 1.2 differences: PyYAML reads `yes` and `no` as booleans, `yaml` (1.2) reads them as strings. The
  visual schema has no field where that matters, and the content check catches a mismatch on the Python side.
- Forgetting the space after a colon in flow style: `{ id: a }` is a map, `{id:a}` is a one-key map with a null value.

## Read more

- [eemeli/yaml documentation](https://eemeli.org/yaml/)
