# Biome

## What problem it solves

TypeScript code needs a formatter (so nobody argues about layout) and a linter (so common bugs fail fast). The usual
pair is Prettier plus ESLint: two tools, two configs, many plugins, and slow runs. Biome does both in one fast binary
with one config file. It is the TypeScript counterpart of ruff on the Python side.

## Mental model

Biome parses each file once into a syntax tree. The formatter prints the tree back in one canonical layout, so
formatting is never a matter of opinion. The linter walks the same tree and reports rules that match, some of which
have safe automatic fixes. `biome check` runs both plus import sorting; `biome ci` is the same check, read only, with
output meant for CI.

## How this repo uses it

- [biome.json](../../biome.json) at the root covers `app/`, `engine/`, `schema/` and the root JSON files. It uses the
  recommended rules plus three of mine: no `any`, named exports only, and `import type` for type-only imports.
- Named exports are switched off for Expo Router route files under `app/src/app/`, which must `export default`.
- The [format_typescript.py](../../.claude/hooks/format_typescript.py) hook runs `biome check --write` on every
  TypeScript file Claude edits.
- CI runs `pnpm exec biome ci .` in the `ts-checks` job.

## Commands I will use most

```bash
pnpm check                         # check everything, change nothing
pnpm fix                           # apply formatting and safe fixes
pnpm exec biome check --write app/src/components/path-placeholder.tsx
pnpm exec biome explain noExplicitAny   # what a rule means and why
```

## Common mistakes

- Silencing a rule with a `biome-ignore` comment instead of fixing the code. If a rule is wrong for this repo, change
  `biome.json` and say why in the commit.
- Formatting generated files by hand. `schema/src/generated/` is formatted by the generate script itself.
- VS Code formatting with Prettier instead of Biome. The workspace settings pick Biome; install the Biome extension.

## Read more

- [Biome docs](https://biomejs.dev/guides/getting-started/)
- [Rule list](https://biomejs.dev/linter/rules/)
