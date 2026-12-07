# Rungwise

My own micro-learning app for finance and AI. It gives me a 5 minute lesson and a few questions on the commute, works
in flight mode, and shows a visible climb from maths foundations to the EU AI Act.

[Try the web demo](https://rungwise.expo.app) (read-only, sample progress) · [Project page](https://andershenriksen-dev.github.io/projects/rungwise/)
· [How I built it](https://andershenriksen-dev.github.io/blogs/building-my-own-learning-app-for-commutes/)

> **Education, not financial advice.** Nothing in this app or repo is a recommendation to buy, sell or save in any
> particular way.

| Path | Lesson | Question |
|---|---|---|
| <img src="docs/images/path.png" width="240" alt="The path for personal finance in Denmark: a ladder of rungs and a Climb button"> | <img src="docs/images/lesson.png" width="240" alt="A lesson on logarithms with a worked example and formulas"> | <img src="docs/images/question.png" width="240" alt="A multiple choice question on growth factors"> |
| **Number pad** | **Feedback** | **Sitting done** |
| <img src="docs/images/numeric.png" width="240" alt="A numeric question on the built-in number pad"> | <img src="docs/images/feedback.png" width="240" alt="An ordering question answered right, with the explanation"> | <img src="docs/images/summary.png" width="240" alt="The sitting summary: 2 of 4 right, climb again to retry"> |

Finishing a rung is a scripted moment of under 2 seconds, tuned from frame captures:

<img src="docs/images/rung-done.png" width="720" alt="Six frames of the rung done moment: the tap, the button charging, cracks, light leaks, a black and white impact frame, and shards flying out">

## What it does

- **177 lessons in 14 areas:** maths foundations, personal finance in Denmark, 11 AI areas (agents, RAG, evaluation,
  security, regulation and more) and projects, costs and people. Every fact cites a source in
  [content/sources.yaml](content/sources.yaml).
- **3,186 questions in 5 formats** (multiple choice, numeric on a number pad, ordering, spot the error, scenarios) at
  **5 depth levels**, from remember to evaluate. Numeric questions draw fresh numbers on every attempt.
- **A path backed by a concept graph.** A lesson opens when its prerequisites are passed; 3 wrong answers in a row send
  me on a detour to the prerequisite.
- **FSRS spaced repetition** and **a rank that drops when I forget**: a lesson only counts while its predicted recall
  is at least 90%. No XP and no leaderboards.
- **Offline first.** Everything runs from SQLite on the phone; answers sync to Supabase when there is a connection.
- **A rung done moment** with wind-up, impact frames, shards, fireworks, synthesised sounds and haptics.

## How it works

```mermaid
flowchart LR
  C[content/<br>YAML and Markdown] --> K[Python checker<br>schema, graph, answer cues]
  K --> P[(Content packs<br>Supabase bucket)]
  P -->|download| A
  subgraph Phone
    A[Expo app] --> E[engine<br>FSRS, mastery, ranks]
    A --> S[(SQLite)]
  end
  S -->|push, append-only| L[(Supabase<br>answer log)]
  L -->|pull by sequence| S
```

- **One contract.** JSON Schema in `schema/` describes every lesson, question and pack; the app's Zod schemas are
  generated from it and CI fails if they are stale.
- **A pure engine.** `engine/` holds the learning logic with no React and no I/O, so it is tested directly.
- **An append-only answer log.** The phone pushes with `insert ... on conflict do nothing`, row-level security allows
  only select and insert, and the pull cursor is a server sequence, so a phone that was offline for a week still syncs.
- **Content checks before a model.** The checker fails a choice list whose right answer is the giveaway longest option.
  Before the check, the longest option was right in 87% of 1,550 multiple choice questions; now it is 20%.

The design choices and their reasons are in [docs/decisions.md](docs/decisions.md); the plan is in
[docs/spec.md](docs/spec.md) and [docs/tech-spec.md](docs/tech-spec.md).

## What I learned, by part of the stack

| Part | Stack | What I learned |
|---|---|---|
| App | Expo, React Native, Expo Router, NativeWind | One codebase gives me the Android app and a web demo. Over-the-air updates ship JavaScript changes without a new APK, which is how most fixes reach my phone. |
| Offline data | SQLite, Drizzle, `better-sqlite3` in tests | Tests run the real migrations on an in-memory database, so there are no mocks of the data layer to drift from the real one. |
| Sync | Supabase, Postgres row-level security | An append-only log with a server sequence as the cursor makes sync almost trivial. React Native on Android has no default network timeout; a stalled request on the commute blocked the scheduler until every call got a 30 second deadline. |
| Learning logic | TypeScript, `ts-fsrs` | Keeping FSRS, mastery and ranks pure (no React, no I/O) made them the easiest part to test. One FSRS card per lesson, not per question, or reviews come 18 times as often. |
| Contract | JSON Schema, generated Zod | One schema shared by the Python checker and the app means content errors show up in CI, not on the phone. |
| Content checks | Python, Pydantic, pytest | Generated choice lists leak their answers: the longest option was right in 87% of them. A plain script caught it; no model needed. |
| Game feel | React Native Animated, synthesised sounds, haptics | Game feel is many small numbers (50 ms impact frames, 22 shards, a 0.55 s chime). Frame captures made each one easy to judge. |
| QA | Playwright | A walk through the web build with every content pack finds broken screens a unit test cannot. It takes about 10 minutes, so it runs weekly. |
| CI | GitHub Actions, EAS Build | 6 jobs on every push billed 2,055 minutes in 4 days. One job per event, testing only the changed packages, is how it stays inside the free tier. |

## Layout

```text
app/       Expo app (React Native, TypeScript, Expo Router); the SQLite layer and sync in app/src/data/
engine/    pure TypeScript learning logic: FSRS, mastery, unlocking, ranks
schema/    JSON Schema and the Zod schemas generated from it
content/   the lessons and questions: one folder per node, plus areas and sources
qa/        an automated walk through the web build with every content pack
supabase/  backend migrations: the answer log and its row-level security
src/       Python content checker and pack builder (the content factory from milestone 2)
docs/      spec, tech spec, decisions and learning notes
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

## Status

Milestone 1: the Android app runs on my phone and the web demo is live. Still to come: free-text "explain
why" questions graded by an LLM, a content factory that drafts lessons with a model pipeline, and an MCP server.

## Contributing

Fixes, new questions and lesson corrections are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Source available under the [PolyForm Noncommercial licence 1.0.0](LICENSE), code and content alike: free to read, run,
change and share for personal, research, teaching and other noncommercial use. Commercial use needs my permission.

Lessons cite their sources in [content/sources.yaml](content/sources.yaml), each with its own licence; where a source
allows no reuse, the lesson uses its facts only and copies no text. The sounds are synthesised for this project and the
logo was drawn for it.
