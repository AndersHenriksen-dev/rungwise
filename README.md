# Rungwise

A personal micro-learning app for finance and AI: short daily lessons on a shared concept graph, with questions that
go past restating the lesson and a visible climb from foundations to harder, layered material. I use it on my Android
phone on the commute.

> **Education, not financial advice.** Nothing in this app or repo is a recommendation to buy, sell or save in any
> particular way.

Status: milestone 1 in progress (the app plus the personal finance (Denmark) area). The plan is in
[docs/spec.md](docs/spec.md) and [docs/tech-spec.md](docs/tech-spec.md).

## Layout

```text
app/       Expo app (React Native, TypeScript, Expo Router); the SQLite layer and sync in app/src/data/
engine/    pure TypeScript learning logic: FSRS, mastery, unlocking, ranks
schema/    JSON Schema and the Zod schemas generated from it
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

The monorepo skeleton so far. The design choices are in [docs/decisions.md](docs/decisions.md).

## With one more day

Not written yet: this fills in as the milestones land.
