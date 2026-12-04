# Handoff: personal micro-learning app (finance, AI, tech)

## Your first job

Do not write code yet. Run a specification interview with Anders, the owner and only user, and turn the answers into `SPEC.md`. Use this handoff as the starting point. Everything under "Decided" is settled, so build on it instead of reopening it. Everything under "Open questions" needs his answer. Ask in small batches (3 to 5 questions at a time), suggest a default for each question, and move on when he accepts. When the spec is complete, ask him to approve it before any implementation starts.

## Who this is for

Anders is an AI engineer in Copenhagen with a finance background (credit risk, asset management) and an MSc in AI. He is strong in Python, SQL, CI/CD, Azure, Claude Code, multi-agent workflows, agent evaluation and guardrails.

The project has two goals, in this order:

1. **A daily learning tool for himself.** He uses it on his phone, mostly on the commute to and from work.
2. **A public portfolio piece.** His professional work is confidential, so he has no public code to show employers. Danish AI engineering job postings he targets keep asking for skills this project should demonstrate:
   - RAG and retrieval over documents
   - An agent orchestration framework (Claude Agent SDK, LangGraph or similar), written as real code
   - A self-built MCP server (he has used MCP servers but never built one)
   - LLM-as-judge evaluation running in CI
   - TypeScript
   - Observability and tracing

He is the only user. It is not a product: no payments, no multi-tenancy, no marketing site, no support burden. It should still be clean enough to show publicly.

## Why it exists

He tried existing micro-learning apps for personal finance and for AI tools. He likes the concept (short daily lessons, streaks) but has three complaints:

1. **The quizzes are boring.** When a lesson is one sentence, the quiz can only restate that sentence in other words.
2. **The content is too shallow and easy.**
3. **There is no sense of climbing.** Concepts don't visibly build on each other, so there's no feeling of progressing to harder, layered material.

Every design decision below exists to fix one of these three.

## Decided

### Structure (Duolingo-style)
- **Topics** are like Duolingo's languages: Finance, AI, Tech.
- **Areas** sit inside topics. For Finance these are personal finance, microeconomics and macroeconomics. The areas for AI and Tech are not decided yet.
- **One shared concept graph (a DAG) covers everything.** It is not one graph per area. Concepts cross areas (discounting belongs to personal finance and micro, compound growth to macro, and gradient descent needs calculus), and separate graphs would duplicate them and drift apart.
- **A shared maths foundation** (percentages, exponents, series, logarithms, basic statistics and calculus) sits underneath all topics.
- **Each area is a route through the shared graph,** so the topic → area → concept hierarchy still works in the interface.

### Nodes and depth
- **One node is one idea:** about 3 minutes of learning, and testable in several different ways.
- **Each node has depth levels** that follow Bloom's taxonomy: remember, understand, apply, analyse, evaluate. A higher depth must not be passable by paraphrasing the lesson. This is the main fix for complaint 1.
- **Lessons must go deeper than the apps he is replacing.** That means derivations, worked examples with real numbers, and the "why", not only the definition.

### Interface: show a path, keep the graph behind the scenes
- **The main screen is a path,** with the next best lesson always obvious. Duolingo moved from a branching tree to a linear path in 2022, partly because choosing what to do next wore learners out.
- **The graph decides what comes next** and **works out why he is failing.** Repeated failure at a node should route him back to the weak prerequisite.
- **A separate map screen** shows the whole graph and his mastery across it. That covers the "climbing the ranks" feeling.

### Questions (mobile, one thumb)
- **Formats:** multiple choice with plausible distractors, numeric answers on a number pad, ordering steps, spot the error, and "which option wins, and why" scenarios.
- **Fresh numbers every attempt:** numeric questions are parameterised.
- **Free-text "explain why" answers** are graded by an LLM. When he is offline they are queued and graded once he is back online.
- **No long typing.**

### Mastery and progression
- **Mastery is tracked per node and per depth level.**
- **Spaced repetition** (FSRS or similar) handles decay and schedules reviews.
- **Unlocking:** a node unlocks when its prerequisites reach a mastery threshold.
- **Checkpoint ("boss") quizzes** mix earlier concepts (interleaving) and must be passed to move on.
- **Ranks reflect depth of mastery,** not XP earned by grinding easy lessons.
- **No placement test.** He explicitly does not want one.

### Content factory (Python)
Content is the real bottleneck, and this pipeline is the main AI engineering showcase.
- **RAG over chosen sources,** with citations stored on every lesson.
- **The graph is generated, then reviewed:** the model proposes nodes and edges, and Anders approves them. Validate that the graph has no cycles and that node sizes are consistent.
- **A generate → critique → verify pipeline** produces lessons and questions, built with a real orchestration framework.
- **Numeric answers are computed in Python, never by the model.**
- **An LLM judge with a rubric** fails questions that restate the lesson, have more than one correct answer, have implausible distractors, don't fit their depth level, or aren't grounded in a source.
- **Evals run in CI** as regression tests, and the results are reported in the README. Example: "share of restating questions went from X% to Y%".
- **Content is versioned.** Each lesson stores its source and a "valid as of" date, so it can be regenerated when rules change. Danish tax rules change often; for example, the aktiesparekonto deposit limit is set to change from 2027.
- **Tracing with Langfuse,** or an equivalent tool.
- **Content is generated ahead of time, never live in the app.** That keeps the app fast, cheap to run and usable offline.

### MCP server
- **Exposes the curriculum and his progress,** so Claude can quiz him, explain a node, or pick his next lesson from any Claude client.

### App
- **React Native with Expo, in TypeScript.**
- **Android first.** He uses Android and doesn't need an app store for personal use.
- **Offline first:** the app downloads his next lessons and reviews in advance, because signal on the commute can drop out.
- **An Expo web build** gives a public demo link for recruiters, who won't install an app.

### Backend
- **Supabase or plain Postgres,** with a nodes table and an edges table. A graph database is not needed.
- **Minimal single-user auth.**

### Milestones
Each milestone must be shippable and usable on its own.
1. **App plus the personal finance (Denmark) area,** about 25 nodes, content checked by hand. He uses it daily on the commute. Target: about three weekends.
2. **The content factory with evals in CI.**
3. **The AI topic,** to prove the engine works for any subject. Also the MCP server.
4. **Mastery polish and the map screen.**

## Seed content for milestone 1

This is a starting point for the graph. Pick about 25 nodes for milestone 1; the rest comes later.

**Maths foundation:** percentages and growth factors, exponents, geometric series, logarithms.

**Personal finance ladder** (Anders has already worked through this ladder and liked the progression):
1. Simple vs. compound growth: FV = PV × (1 + r)ⁿ. The Rule of 72.
2. Getting the rate right: after-tax rate r × (1 − t); monthly rate (1 + r)^(1/12) − 1; real rate (1 + r) ÷ (1 + inflation) − 1. Rate and number of periods must use the same unit.
3. Present value and discounting: PV = FV ÷ (1 + r)ⁿ.
4. Future value of regular deposits: FV = PMT × [(1 + r)ⁿ − 1] ÷ r, derived from a geometric series. Deposits at the start vs. the end of each period.
5. Present value of a payment stream: PV = PMT × [1 − (1 + r)⁻ⁿ] ÷ r. Rearranged for PMT, this is the loan payment and the spend-down formula. Perpetuity: PMT = PV × r ("living off the growth").
6. The combined equation FV = PV(1 + r)ⁿ + PMT × [(1 + r)ⁿ − 1] ÷ r: solving for any unknown, and solving for n with logarithms.
7. Where the formulas stop working: progressive tax, changing limits and variable returns. Year-by-year simulation, then Monte Carlo. Sequence-of-returns risk and withdrawal rates.

**Danish layer** (every fact must come from a current official source, not from memory):
- Aktiesparekonto: deposit limit, 17% tax on yearly gains, and the 2027 changes once they are law.
- Lagerbeskatning vs. realisationsbeskatning.
- Aktieindkomst: 27% and 42% rates, and the progression limit.
- Skat's positivliste and how it affects ETF taxation.
- Pensions: PAL-skat (15.3%), ratepension, livrente, aldersopsparing, payout ages and folkepension.
- Costs: ÅOP, kurtage, currency fees, månedsopsparing.

Exercises can use Anders's own numbers, but keep them in private config or the database, never in the public repo.

## Constraints

- **Keep it fully separate from his employer:** his own laptop, accounts and time, and no employer code or data. Remind him to check his employment contract for a side-project or IP clause.
- **Education, not financial advice.** Say so clearly in the app and the README.
- **Copy ideas, not content.** Daily lessons and streaks are fine to use. Other apps' lesson text, quizzes and design are not.
- **Check source licences.** Some sources (for example Khan Academy, CC BY-NC-SA) allow non-commercial use with conditions. Record the licence of every source.
- **API costs:** set a budget, cache everything, and generate content in batches.
- **Never commit secrets.**

## Portfolio deliverables

- A public GitHub repo.
- A README with an architecture diagram, eval results, cost per generated lesson, and an honest "what I'd do next" section.
- The Expo web demo link.
- A short demo video.
- **Never claim a capability the project doesn't have.** He would rather name a gap than be caught out in an interview.

## Open questions for the spec session

1. Orchestration framework: Claude Agent SDK, LangGraph, or another option? Weigh which one Danish postings ask for most against which fits the pipeline best.
2. Which models to use for generation, critique and judging, and the monthly API budget.
3. The areas for the AI and Tech topics.
4. Exact rules for node size, and how many questions per node and per depth level.
5. Mastery model details: FSRS parameters, the unlock threshold, how often checkpoints come, and how ranks are calculated.
6. Local storage and sync: expo-sqlite or similar, and how conflicts are handled.
7. Auth: Supabase magic link, a single hard-coded user, or something else.
8. Repo structure: a monorepo with a Python content factory and a TypeScript app?
9. CI: GitHub Actions? Which evals run on every pull request and which run nightly?
10. The eval rubric: criteria, pass thresholds, and how a human labelled set is built to check the judge itself.
11. How Anders reviews and approves generated graph nodes: through Claude via the MCP server, a small admin screen, or pull requests on content files.
12. Content language: English with Danish terms for Danish rules, or fully Danish for the Danish layer?
13. Reminders and notifications for the commute.
14. What the map screen shows and how it reads on a phone.
15. Which stats he wants about his own learning.
16. Definition of done for milestone 1.

## Working style

- Anders prefers direct, concise answers. Lead with the answer or the recommendation.
- Never use em dashes in anything written for him, including the spec and the README.
- When a decision has a sensible default, propose it rather than asking an open question.
