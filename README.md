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
app/       Expo app (React Native, TypeScript, Expo Router)
engine/    pure TypeScript learning logic: FSRS, mastery, unlocking, ranks
schema/    JSON Schema and the Zod schemas generated from it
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

## What I built and why

The monorepo skeleton so far. The design choices are in [NOTES.md](NOTES.md) under Decisions.

## With one more day

Not written yet: this fills in as the milestones land.
