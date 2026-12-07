# Rungwise

A personal micro-learning app for finance and AI: short daily lessons on a shared concept graph, with questions that
go past restating the lesson and a visible climb from foundations to harder, layered material. I use it on my Android
phone on the commute.

> **Education, not financial advice.** Nothing in this app or repo is a recommendation to buy, sell or save in any
> particular way.

Status: milestone 1. The Android app runs on my phone, and a read-only web demo with sample progress is live at
[rungwise.expo.app](https://rungwise.expo.app). The plan is in [docs/spec.md](docs/spec.md) and
[docs/tech-spec.md](docs/tech-spec.md).

## Layout

```text
app/       Expo app (React Native, TypeScript, Expo Router); the SQLite layer and sync in app/src/data/
engine/    pure TypeScript learning logic: FSRS, mastery, unlocking, ranks
schema/    JSON Schema and the Zod schemas generated from it
content/   the lessons and questions: one folder per node, plus areas and sources
qa/        an automated walk through the web build with every content pack
supabase/  backend migrations: the answer log and its row-level security
src/       Python content factory (from milestone 2)
docs/      spec, tech spec and learning notes
```

## How to run

Needs Node 24, pnpm (the version in `package.json`, for example through `corepack enable`) and uv.

```bash
pnpm install
pnpm check && pnpm typecheck && pnpm test     # TypeScript: Biome, tsc, Jest
pnpm --filter @rungwise/app start             # Expo dev server; press a for Android, w for web

uv sync
uv run pytest                                 # Python
```

### Sync (optional)

Without these the app runs fully offline on the phone and never syncs. To sync my answers to Supabase, I set two
variables in `app/.env.local` (git-ignored), apply the backend migration, and sign in once in the app:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

supabase link --project-ref <project-ref> && supabase db push
```

Sign-ups must also be turned off in the dashboard (Authentication, Sign In / Providers). The web build never syncs: it
is a read-only demo with sample progress.

## What I built and why

- 161 lesson nodes in 12 areas: maths foundations, personal finance (Denmark), 9 AI areas (from agents, RAG and
  evaluation to security and regulation) and projects, costs and people. Each node has a lesson and questions at
  several depth levels, and every fact cites a source in [content/sources.yaml](content/sources.yaml).
- An Expo app that works fully offline: a path to the next lesson, five question formats, FSRS spaced repetition,
  unlocking and checkpoints. Answers sync to Supabase behind row-level security.
- A pure TypeScript engine for the learning logic, and JSON Schema as the single contract between the content and the
  app.

The design choices are in [docs/decisions.md](docs/decisions.md).

## With one more day

Not written yet: this fills in as the milestones land.

## Licence

The code is under the [MIT licence](LICENSE). Lessons cite their sources in
[content/sources.yaml](content/sources.yaml), each with its own licence; where a source allows no reuse, the lesson uses
its facts only and copies no text. The sounds are synthesised for this project and the logo was drawn for it.
