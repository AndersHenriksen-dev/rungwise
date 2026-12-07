# Technical spec: TypeScript side

Status: approved 2026-12-04. Covers `app/`, `mcp/`, `schema/` and any shared TypeScript package. The Python content factory follows the template's own `python-style.md`. Lives in the repo as `docs/tech-spec.md`.

## 1. TypeScript and React standards

### Tools

| Concern | Choice | Why |
|---|---|---|
| Package manager | pnpm workspaces | One lockfile for every TS package; strict about undeclared dependencies |
| Lint and format | Biome | One fast tool, the TS counterpart to ruff |
| Tests | Jest with `jest-expo` and React Native Testing Library | Expo's supported setup, one runner for logic and components |
| Boundary validation | Zod schemas generated from the shared JSON Schema | Content packs, sync payloads and MCP inputs are parsed once at the edge, as Pydantic does on the Python side |

### Rules

- `strict` mode plus `noUncheckedIndexedAccess`. No `any`; use `unknown` and narrow it.
- Function components and hooks only. No class components.
- Domain logic (FSRS scheduling, mastery, unlocking, failure routing, ranks) lives in plain TypeScript modules with no React imports, so it is testable without rendering and reusable by the MCP server.
- Named exports only.
- Anything that crosses a boundary (a file, the network, SQLite rows, MCP tool input) is parsed with its Zod schema before use. Values the code builds itself use plain types.
- Tests sit next to the code they test as `*.test.ts(x)`. Domain modules are tested directly; components are tested through what the user sees, not their internals.
- No em dashes in comments, docs or commit messages. The template's attribution rule applies: Anders is the only author.

### Learning docs

`docs/learn/` holds one short page per tool or technique the project uses, written so that I can learn from the project, not only use it. Each page answers:

1. What problem the tool solves, and what I would have to do without it.
2. The mental model: how it works underneath, in a few paragraphs and at most one diagram.
3. How this repo uses it, with links to the real files.
4. The three to five commands or APIs I will use most.
5. Common mistakes and how to spot them.
6. Where to read more (official docs first).

A page is written in the same pull request that introduces the tool, and updated when its use in the repo changes. The first pages: pnpm workspaces, Biome, Jest and React Native Testing Library, Zod and JSON Schema code generation, TypeScript strict mode. Later sections of this spec add their own tools to the list. The same rule covers the Python side where a tool is new to me (LangGraph, Langfuse, the MCP SDK).

## 2. App architecture and data layer

### Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Expo SDK 58, React Native, TypeScript | Decided in the main spec |
| Navigation | Expo Router | Routes are files under `app/app/`; the same routes give real, shareable URLs on the web demo |
| Local database | `expo-sqlite` with Drizzle ORM | Typed queries, live queries that re-render screens on change, generated migrations |
| State | SQLite is the single source of truth; Zustand only for UI state | Offline first: every screen reads local data and works without signal |
| Content delivery | Versioned JSON packs in Supabase Storage | New content without an app build; the web demo uses the same path |

### Packages

```text
app/       Expo app: screens, components, the SQLite layer, sync
engine/    pure TypeScript domain logic: FSRS (ts-fsrs), mastery, unlocking, failure routing, ranks. No React, no I/O
schema/    JSON Schema plus the generated Zod schemas and TS types
mcp/       MCP server, reusing engine/ and schema/
```

### Data flow

1. **Content.** The factory publishes `<area>-v<N>.json` packs and a small `manifest.json` to Supabase Storage. When online, the app reads the manifest, downloads any newer pack, parses it with Zod, and imports it into SQLite in one transaction. Content tables are read only in the app.
2. **Answers.** Every answer is written to a local `events` table with a client-made UUIDv7 id. Mastery and FSRS state are derived from the events by `engine/` and stored as a rebuildable cache.
3. **Sync.** A background job pushes unsent events to Supabase (insert, ignoring ids it already has), then pulls every event newer than the last cursor. Resending is always safe, and merging devices is the union of their logs.
4. **Screens** read through Drizzle live queries, so answering a question updates the path, stats and map without manual refreshes.

### Learning docs added by this section

Expo Router, Drizzle with `expo-sqlite`, Zustand, the offline-first event log and sync pattern, FSRS and `ts-fsrs`.

## 3. UI design and design tooling

### Choices

| Concern | Choice | Why |
|---|---|---|
| Styling | NativeWind (Tailwind classes) | Fast iteration with the style on the element; Tailwind is a widely asked-for skill |
| Components | A small set of our own: `Button`, `Card`, `AnswerOption`, `NumberPad`, `ProgressRing`, plus one component per question format | The question formats are custom anyway, and the app gets its own look |
| Design process | Clickable HTML mockups made with Claude, two or three rough variants per screen, before any screen is coded | The cheapest way to compare ideas; the map screen starts here |
| Charts | `react-native-svg` with d3 helpers (`d3-scale`, `d3-shape`) for the stats screen | Full control and light weight. The map screen's renderer is chosen after its concept drawings |

### Rules

- One token file (colours, spacing, radii, type sizes) drives the Tailwind config, with light and dark themes.
- Touch targets are at least 48 dp. Answer controls sit in the bottom half of the screen, within thumb reach.
- Every control has an accessibility label.
- Right and wrong answers give a short vibration through `expo-haptics`.
- The approved mockup for each screen is saved under `docs/design/` and linked from the pull request that builds it.

### Learning docs added by this section

NativeWind and Tailwind, building a small component library, `react-native-svg` with d3, mobile ergonomics (thumb zones, touch targets, accessibility).

## 4. TypeScript tooling and CI

### Choices

| Concern | Choice | Why |
|---|---|---|
| Android build | EAS Build in Expo's cloud, an APK installed directly (`pnpm build:phone`); local builds with `npx expo run:android` are the fallback | No Android Studio needed; the free plan's 15 Android builds a month is plenty when code changes go over the air |
| App updates | Expo Update over the air for JS and asset changes; a new build only when native code changes | Free plan covers 1,000 monthly active users and unlimited updates |
| Web demo | Expo Hosting (`eas deploy`) on the free plan | One command, works with Expo Router's web output; free plan allows 100,000 requests a month. GitHub Pages is the fallback if the free plan changes |
| Monorepo tasks | pnpm `--filter` plus path filters in GitHub Actions | Only changed packages run their checks; no extra tool |
| Claude Code hooks | Mirror the Python template for TS | Biome formats and fixes after each TS edit; TS edits are blocked until the TS style guide has been read in the session; `tsc` and Jest run before Claude stops |

The hosted services above cost $0 a month. The only running cost of the project is the Claude API budget in the main spec.

### CI (GitHub Actions)

Two jobs, one per event, to stay inside the free 2,000 minutes a month (every job is billed as a whole minute):

| Job | Runs when | What it does |
|---|---|---|
| `checks` | A pull request that changes more than `docs/` or root Markdown; a new commit cancels the older run | gitleaks, then only what changed: ruff, mypy and pytest; `biome ci`, `tsc --noEmit` and Jest for the changed packages and their dependents; the schema drift check |
| `release` | A push to `main` that changes `app/`, `content/` or the content code, or a run started by hand on `main` | Uploads changed content packs to Supabase, then on an `app/` or `content/` change exports the web build and runs `eas deploy --prod` to https://rungwise.expo.app |

### Housekeeping

- Node LTS and pnpm versions pinned in `package.json` (`engines` and `packageManager`).
- Dependabot opens one grouped update pull request a month per ecosystem (npm, pip, GitHub Actions).
- A TS style guide at `.claude/reference/typescript-style.md`, written as the counterpart of `python-style.md`, holding the rules in section 1.

### Learning docs added by this section

EAS Build and EAS Update, Expo Hosting, pnpm filtering in CI, Claude Code hooks.
