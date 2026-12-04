# TypeScript style guide

How TypeScript is written in this repo, by a human or an agent. It is the counterpart of
[python-style.md](python-style.md) and covers every TypeScript package: `app/`, `engine/`, `schema/` and, from
milestone 3, `mcp/`. The reasons behind the tool choices are in [docs/tech-spec.md](../../docs/tech-spec.md).

**Before writing or editing any `.ts` or `.tsx` file, read this file in full.** A `PreToolUse` hook
([hooks/check_style_guide_read.py](../hooks/check_style_guide_read.py)) blocks `Edit`/`Write` on those files until this
file has been read earlier in the same session.

## 1. Enforcement: what is automatic and what is on you

| Concern | Tool | Command (from the repo root) | Where it runs |
|---|---|---|---|
| Formatting and linting | Biome | `pnpm check` (or `pnpm fix` to apply fixes) | after every edit (hook), CI |
| Type correctness | `tsc` | `pnpm typecheck` | `Stop` hook, CI |
| Tests | Jest | `pnpm test` | `Stop` hook, CI |
| One package only | pnpm filter | `pnpm --filter @rungwise/engine test` | by hand |

The config is in [biome.json](../../biome.json), [tsconfig.base.json](../../tsconfig.base.json) and each package's
`tsconfig.json` and `jest.config.cjs`. If a rule is wrong for this codebase, change the config and say why in the
commit. Do not silence it with `biome-ignore` or `@ts-expect-error` without a comment that says why.

## 2. Packages and where code goes

```text
app/       Expo app: routes in src/app/, components in src/components/, later the SQLite layer and sync
engine/    pure domain logic: FSRS, mastery, unlocking, failure routing, ranks. No React, no I/O
schema/    JSON Schema in src/json/, generated Zod schemas in src/generated/, re-exported from src/index.ts
```

- **Domain logic lives in `engine/`**, never in a component or a hook. If a function decides something about learning
  (is this mastered, what comes next, what rank is this), it belongs in `engine/`, where it is tested without
  rendering and reused by the MCP server.
- **`engine/` imports nothing from React, Expo or the network.** It takes plain values and returns plain values.
- **Packages import each other by name** (`@rungwise/engine`), never by relative path across package folders.
- In `app/`, only files under `src/app/` are routes. Everything else (components, hooks, the data layer) sits outside
  it, imported with the `@/` alias.

## 3. Types

- `strict` plus `noUncheckedIndexedAccess`. An indexed read is `T | undefined`, so handle the `undefined`.
- **No `any`.** Use `unknown` and narrow it. Biome fails the build on an explicit `any`.
- Prefer precise types: a union of literals (`"remember" | "apply"`) over `string` for a closed set, `readonly` arrays
  for inputs a function does not change.
- Use `import type` for imports that are only types. Biome enforces it.
- Name a type for what it is (`DepthLevel`, `ReviewEvent`), not for where it came from.

### Zod at the boundary, plain types inside

The same line as Pydantic and dataclasses on the Python side:

- **Anything that crossed a boundary is parsed with its Zod schema before use.** A content pack, a sync payload, a
  SQLite row, MCP tool input, a URL parameter. Parse once at the edge and pass the typed value inward.
- **Values the code builds itself use plain types.** No schema for something nothing outside the process wrote.
- **Schemas come from `schema/`.** Write or change the JSON Schema in `schema/src/json/`, run `pnpm --filter
  @rungwise/schema generate`, and commit the generated file. Never edit `src/generated/` by hand: CI regenerates it and
  fails on any difference.

## 4. Code shape

- **Named exports only.** The one exception is Expo Router route files under `app/src/app/`, which the router requires
  to `export default`. Biome is configured for exactly that exception.
- **Function components and hooks only.** No class components.
- **Small, pure functions** over large stateful ones. Order a module bottom-up as in the Python guide: helpers first,
  the function that reads like a table of contents last.
- **File names are kebab-case** (`path-placeholder.tsx`, `mastery.ts`). Components are `PascalCase`, functions and
  variables `camelCase`, module-level constants `UPPER_SNAKE_CASE`.
- **Tunables are named constants** at the top of the module with a comment pointing at their source (for example
  `SPEC section 3`), not bare numbers inside a function.
- **Comments say why, not what.** A short TSDoc comment on every exported function or component: one line on what it
  is for, plus anything a name and a type cannot say (units, edge cases, the spec rule it implements).

## 5. React Native and Expo

- **Check the Expo version before using an Expo or React Native API.** Expo changes APIs every SDK release, so read the
  docs for the major version in `app/package.json` (`https://docs.expo.dev/versions/v<major>.0.0/`), not memory.
- **Add Expo and React Native packages with `pnpm exec expo install <package>`** from `app/`, which picks the version
  that matches the SDK. Plain `pnpm add` is for packages with no native code.
- **Never edit `android/` or `ios/` by hand.** They are generated from `app.json` and config plugins, and git-ignored.
- Touch targets are at least 48 dp, answer controls sit in the bottom half of the screen, and every control has an
  accessibility label (see the tech spec, section 3).
- SQLite is the single source of truth for data. Zustand holds UI state only.

## 6. Testing

- Tests sit next to the code as `*.test.ts` or `*.test.tsx`.
- **`engine/` and `schema/`**: test the functions directly with plain inputs. These are the tests that catch a wrong
  mastery rule or a broken schema, so they carry most of the weight.
- **`app/`**: test components through what the user sees, with React Native Testing Library: query by role, label or
  text (`getByRole("button", { name: "Check" })`), never by test id or internal state when a visible query works.
- **Mock at the boundary only**: the network, SQLite, the clock. Never mock the module under test.
- A test name says the behaviour in plain words: `it("looks only at the last 4 answers")`.

## 7. Where this fits in the repo

Indexed from [CLAUDE.md](../../CLAUDE.md). Enforced automatically by Biome after every edit and `tsc` plus Jest before
Claude stops (through [settings.json](../settings.json)), and again in CI, for everything a tool can check; by this
document plus review for the judgement calls in sections 2, 4 and 5.
