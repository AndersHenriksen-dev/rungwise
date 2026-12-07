# SPEC: personal micro-learning app (Finance and AI)

Status: approved 2026-12-04 (budget tightened the same day).

## 1. Goals

1. A daily learning tool for me, used on my Android phone on the commute.
2. A public portfolio piece that shows, in real code: RAG over documents, an orchestration framework, a self-built MCP server, LLM-as-judge evals in CI, TypeScript, and observability.

Every feature exists to fix one of three complaints about existing apps: boring quizzes, shallow content, and no sense of climbing.

Three rules follow from those complaints and shape everything below:

- **A higher depth level cannot be passed by paraphrasing the lesson.** Questions climb Bloom's taxonomy, and the
  judge fails any question that only restates the text.
- **The path hides the graph.** The main screen always shows the next best lesson, as in a linear course path; the
  concept graph decides what comes next and why I am failing, and the map screen shows it in full.
- **Ideas, not content, from other apps.** Short daily lessons and streaks are fair to reuse; another app's lesson
  text, quizzes and design are not.

Not in scope: payments, multiple users, a marketing site, an app store release, live content generation in the app, reminders and notifications (for now), a placement test.

## 2. Curriculum

### Topics and areas

There are three topics. The Tech topic from the handoff is dropped.

| Topic | Areas |
|---|---|
| Finance | Personal finance (Denmark), microeconomics, macroeconomics, debt and credit, starting a company, private debt, private capital |
| AI | Agent and workflow graph types (chains, routers, orchestrator-worker, multi-agent), LLMOps (evals, tracing, deployment, cost), best practices (general and per model provider) |
| Management | Projects, costs and people: priorities from day one, estimating and budgets, cost control, and getting decisions made |

The AI topic teaches generative AI only, and only what goes beyond my MSc in AI. Classical machine learning and deep learning foundations are left out unless a generative AI node needs one as a prerequisite.

A shared maths foundation (percentages, exponents, series, logarithms, basic statistics and calculus) sits under Finance and AI. All concepts live in one shared DAG; each area is a route through it.

### Node size

- One node is one idea.
- A lesson is up to about 1,000 words (5 to 7 minutes) and may hold a few closely related formulas. Anything larger is split.
- A node has at most 3 direct prerequisites.
- Lessons include derivations, worked examples with real numbers, and the "why".

### Questions per node

| Depth level (Bloom) | Questions |
|---|---|
| Remember | 4 |
| Understand | 4 |
| Apply | 4 |
| Analyse | 3 |
| Evaluate | 3 |

About 18 per node. A parameterised numeric question counts as one template that generates fresh numbers on every attempt. Formats: multiple choice, numeric on a number pad, ordering steps, spot the error, "which option wins, and why" scenarios, and short free-text "explain why" answers graded by an LLM.

### Language

English throughout. Danish terms are kept as they are and explained on first use, for example "aktiesparekonto (share savings account)".

## 3. Learning model

- **Spaced repetition:** FSRS through `ts-fsrs`, target retention 90%. Start from default parameters; re-fit them to my own review log after about 1,000 reviews.
- **Mastery:** tracked per node and per depth level. A level is mastered when 3 of my last 4 answers at that level are correct.
- **Unlocking:** a node unlocks when every prerequisite is passed: one depth level mastered, which one passed sitting does. Later sittings take a node a level deeper.
- **Checkpoints:** one every 5 to 6 nodes on the path. 10 interleaved questions from earlier nodes; 8 correct to pass. Passing is required to move on.
- **Ranks:** a score equal to the sum, over all nodes, of the highest mastered depth level (1 to 5), counting a node only while its predicted retrievability is at or above the target. Forgetting lowers the rank. No XP.
- **Failure routing:** repeated failure at a node sends me back to the prerequisite with the weakest mastery.
- **Streak:** a day counts after one lesson or 5 reviews. 2 streak freezes per month.

## 4. App

- React Native with Expo, TypeScript. Android first, installed outside the app store. An Expo web build gives a public demo link.
- **Main screen:** a path with the next best lesson always obvious. The graph chooses what comes next.
- **Map screen:** not specified yet. It will be designed iteratively, starting from cheap concept drawings, before anything is built. It lands in milestone 4.
- **Stats screen:** streak, rank and its trend, nodes mastered per depth level, predicted retention for the next 7 days, accuracy by question format, and the weakest prerequisites (the nodes that most often cause failures further up). No leaderboards.
- **Disclaimer:** "Education, not financial advice" is shown in the app.

### Offline and sync

- `expo-sqlite` on the phone.
- Lessons and questions arrive as versioned, read-only content packs. The app downloads the next lessons and due reviews ahead of time.
- Every answer goes into an append-only event log, synced to Supabase when online. Merging two devices is the union of their logs; mastery and FSRS state are recomputed from the merged log. There are no conflicts to resolve.
- Free-text answers given offline are queued and graded when back online.

### Backend and auth

- Supabase (Postgres) with `nodes` and `edges` tables. No graph database.
- Supabase auth with Google or email and password, open to anyone, and required before the app opens (except the web
  demo). Row-level security on every table, so each account sees only its own answers. Settings can delete the account.
- The web demo runs in a read-only demo mode with sample progress. No login, and no access to my data.
- My own numbers for personal exercises live in private config or the database, never in the public repo.

## 5. Content factory (Python)

- **Orchestration:** LangGraph for the generate, critique, verify pipeline (a fixed graph with retry loops).
- **Models:** Sonnet generates; Opus critiques and judges; Haiku runs cheap checks (citation lookup) and grades free-text answers for the app. Model IDs live in config.
- **Budget:** a hard cap of $10 per month and $2 per run, both enforced in code before any request is sent. All bulk generation and judging goes through the Batch API (50% off) with prompt caching. Estimated cost is about $0.40 per node (lesson plus 18 questions, two critique rounds, judged), so a 25-node area costs about $10 once.
- **Judge cache:** every judge verdict is stored against a hash of the question, the rubric and the judge model. A question is only judged again when one of the three changes.
- **RAG** over chosen sources, with a citation stored on every lesson and the licence of every source recorded. Danish facts come only from current official sources.
- **Numeric answers** are computed in Python, never by a model.
- **Graph generation:** the model proposes nodes and edges; validation checks for cycles, node size and the 3-prerequisite limit.
- **Review:** the factory writes nodes, edges, lessons and questions as YAML and Markdown into `content/` and opens a pull request. I review the diff and merge. Review through Claude via the MCP server may be added in milestone 3.
- **Versioning:** every lesson stores its sources and a "valid as of" date, so it can be regenerated when rules change (for example the aktiesparekonto changes from 2027).
- **Tracing:** Langfuse.

## 6. Evals

### Rubric

Binary pass or fail per criterion. A question passes only if it passes all five:

1. Does not restate the lesson.
2. Has exactly one correct answer.
3. Every distractor is plausible.
4. Fits its depth level.
5. Is grounded in a cited source.

### Checking the judge

- I hand-label about 100 questions as a gold set.
- The judge must agree with my labels on at least 85% of them before its scores are trusted.

### In CI (GitHub Actions)

| When | What runs |
|---|---|
| Every pull request | Ruff, mypy, pytest; TypeScript type check and tests; graph validation; numeric answer checks; the judge on a fixed sample of about 20 questions |
| Nightly | The judge on questions whose hash has no cached verdict (normally few or none); the per-criterion trend is written to the README |
| Manual | A full re-judge of every question, run by hand when the rubric or judge model changes |

CI fails if any criterion's failure rate gets worse by more than 5 percentage points.

## 7. MCP server

Written in TypeScript in `mcp/`. Exposes the curriculum and my progress so any Claude client can quiz me, explain a node, or pick my next lesson. The Claude Agent SDK is used here in milestone 3, so the repo shows both LangGraph and the Agent SDK.

## 8. Repo structure

A monorepo created from `AndersHenriksen-dev/claude-python-template`, cloned locally into `skriveboard/programming/`.

```text
src/factory/     Python content factory (uv, pytest, the template's CI and hooks)
tests/           tests for the factory, at mirrored paths
app/             Expo app, TypeScript
mcp/             MCP server, TypeScript
content/         reviewed nodes, edges, lessons and questions (YAML and Markdown)
schema/          JSON Schema, the single source for Pydantic models and TS types
docs/            this spec (as docs/spec.md) and longer writing
```

The template's rules apply: no em dashes, Anders as sole author, no secrets or personal data committed.

## 9. Milestones

Each milestone is shippable and usable on its own.

### Milestone 1: app plus personal finance (Denmark)

Target: about three weekends. Done when all of these are true:

- About 25 nodes (maths foundation plus the personal finance ladder and its Danish layer). Every lesson and question checked by hand. Every Danish fact cited to an official source with a "valid as of" date.
- The Android app is installed on my phone, has been used on at least 10 commute days, and works in flight mode.
- Path, lessons, all five non-free-text question formats, FSRS reviews, unlocking and one checkpoint work. LLM grading of free-text answers can wait for milestone 2.
- The web demo link is live. The README has the education-not-advice disclaimer, setup steps and an honest "what's next".
- CI is green. No secrets or personal numbers in the repo.

### Milestone 2: content factory with evals in CI

LangGraph pipeline, RAG with citations, the judge and the gold set, the CI eval jobs, Langfuse tracing, the budget cap, and LLM grading of free-text answers. The README reports eval results and cost per generated lesson.

### Milestone 3: AI topic and MCP server

The AI topic's three areas generated through the factory, proving the engine works for any subject. The MCP server.

### Milestone 4: mastery polish and the map screen

The map screen (after the concept drawings), the stats screen, rank tuning and FSRS re-fitting. The remaining Finance areas follow after milestone 4, in an order to be decided.

## 10. Constraints

- Fully separate from my employer: my own laptop, accounts and time. No employer code or data.
- Education, not financial advice, stated in the app and the README.
- Copy ideas, not content, from other apps.
- Record the licence of every source.
- Never commit secrets.
- Never claim a capability the project does not have.

## 11. Portfolio deliverables

A public GitHub repo; a README with an architecture diagram, eval results, cost per generated lesson and a "what I'd do next" section; the web demo link; a short demo video.

## 12. Still open

- The map screen design (concept drawings first).
- Reminders and notifications (deferred).
- The order of the remaining Finance areas after milestone 4.
- The exact source list for each area, with licences.
