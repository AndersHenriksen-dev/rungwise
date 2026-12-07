# CLAUDE.md

Rungwise: my personal micro-learning app for finance and AI. A monorepo with a Python content factory (`src/`,
`tests/`) and TypeScript packages (`app/`, `engine/`, `schema/`) in one pnpm workspace. What it is and why is in
[docs/spec.md](docs/spec.md); how the TypeScript side is built is in [docs/tech-spec.md](docs/tech-spec.md). Read both
before planning any feature.

## Run things

```bash
uv sync                      # install the toolchain into .venv
uv run pytest                # the tests, quiet: only failures print in full
uv run pre-commit install    # optional: the same checks plus a secret scan on every commit
uv add <package>             # add a dependency when the work needs it, not before
uv run ruff check . && uv run ruff format --check . && uv run mypy src && uv run pytest   # what CI checks (Python)

pnpm install                 # install every TypeScript package (Node 24, pnpm from packageManager)
pnpm check                   # Biome lint and format check; `pnpm fix` applies the fixes
pnpm typecheck && pnpm tq    # tsc, then Jest across app/, engine/ and schema/ printing only failures
pnpm --filter @rungwise/app start            # the Expo dev server
pnpm --filter @rungwise/schema generate      # regenerate Zod schemas after a JSON Schema change
pnpm qa:walk                 # walk the web app with every pack loaded; report in outputs/qa/report.md
pnpm qa:shots                # screenshot every screen from the walk's build, light and dark, in outputs/qa/shots/
pnpm qa:visuals --areas <id> # one picture per lesson visual of those areas, light and dark, in outputs/qa/visuals/
```

## Must-read files and the index

- Before editing `.py`: [.claude/reference/python-style.md](.claude/reference/python-style.md). Before editing `.ts` or
  `.tsx`: [.claude/reference/typescript-style.md](.claude/reference/typescript-style.md). A hook enforces both.
- Before planning a feature: [docs/spec.md](docs/spec.md) and [docs/tech-spec.md](docs/tech-spec.md).
- Before a branch, commit or pull request: [.claude/reference/git-workflow.md](.claude/reference/git-workflow.md).
- Introducing or changing a tool: its page in [docs/learn/](docs/learn/), in the same pull request.
- Every other file (hooks, CI scripts, skills, commands, settings) is listed in [.claude/index.md](.claude/index.md).
  Look it up there when the task touches it.

## Token budget

Tokens are the main cost of working here, so every agent keeps them low without losing quality.

- Tests: `pnpm tq` (or `pnpm tq engine`) prints only failures and one count line per package. `uv run pytest` is quiet
  by default. Run only the tests for what changed while fixing, and the full suite once at the end.
- Read files in part (`grep`, line ranges) when only a section matters, and do not re-read a file already in context.
- Past decisions are in [docs/decisions.md](docs/decisions.md): `grep` it, do not read it whole.
- Subagents run on Haiku unless the work needs deeper judgement. One combined code and security review per pull request.
- Screenshots: look only at the screens the change touched, at `--scale 1`.
- Git text is short (see git-workflow.md): nobody but agents reads it.

## Rules

- **Say what the job is before writing code.** Read the task, then state the goal in one sentence, the deliverable, and
  what is out of scope. Write all three into `NOTES.md`. If the task is open ended, say how long the work should take
  and what gets cut first.
- **Check the data before building on it.** Run the `data-intake-check` skill on everything in `data/raw/`, and log
  every doubt in `NOTES.md` under "Data I do not trust" with the row counts. Finding a problem after building on it
  costs more than finding it first.
- **Never modify files in `data/raw/`.** It is the input exactly as it arrived, and the permissions in
  `.claude/settings.json` deny writing there. Derived data goes to `data/processed/`, results to `outputs/`. Both are
  git-ignored, so every result has to be reproducible from `data/raw/` and the code.
- **Build the smallest thing that answers the question first.** Make it work end to end, then add a few tests that
  prove it works, then improve it. A half-finished general solution is worth less than a narrow one that runs.
- **Prefer the simplest mechanism that does the job.** A plain function, a script or an existing integration beats an
  agent unless the task needs judgement on unstructured input. Where an agent is the right answer, say in `NOTES.md`
  which part needs judgement and why nothing simpler covers it.
- **Log assumptions in `NOTES.md` and decisions in `docs/decisions.md` as you go**, not at the end. One line each:
  what was decided, and the reason. An assumption nobody wrote down is indistinguishable from a bug later.
- **Treat personal and sensitive data with care.** Keep it out of logs, printed output, commit messages and files in
  `outputs/` unless the task needs it there. Name the columns that hold it in `NOTES.md`.
- **Never commit secrets or input data.** `.env`, `data/` and `outputs/` are git-ignored. Never read `.env`.
- Personal notes and overrides go in `CLAUDE.local.md` and `.claude/settings.local.json`, which are git-ignored.
  Anything that should apply to anyone working here, especially a hook, goes in the tracked files.
- Python follows [.claude/reference/python-style.md](.claude/reference/python-style.md) in full: types everywhere,
  Google-style docstrings, pure functions with I/O at the edges, modules ordered bottom-up so they read like a book,
  KISS, DRY and LEAN. Two rules from it decide most object shapes here: **Pydantic for anything that crossed a
  boundary** (a file, a request, an argument), parsed once at the edge into a `Strict` model, and
  **`@dataclass(frozen=True, slots=True)` for values the code builds itself**. A module's tunables go in one YAML file
  at the mirrored path under `config/`, read with `config_for(__name__, Shape)`, never as literals in the code.

## Attribution: the agent never credits itself

Anders is the only author of everything here: commits, pull request bodies, comments and docs. No `Co-Authored-By:`
trailer naming a tool, agent or model, no "Generated with" line, and no text that says an AI tool built or helped with
the work. Never override `user.name`, `user.email` or `--author`.

## Writing style (everything that is not Python)

- Never use em dashes anywhere: README, notes, docs, comments, commit messages. Use commas, colons, full stops or
  parentheses.
- Plain English, short sentences, numbers instead of adjectives, no hype words. `README.md` and `NOTES.md` in first
  person singular.
- Write about the code and the results as they are now, not about how they got there. Leave out what was tried and
  dropped, unless a reader needs it to avoid going back to it.

## Git

Follow [.claude/reference/git-workflow.md](.claude/reference/git-workflow.md) in full, with
[agent-guardrails.md](.claude/reference/agent-guardrails.md) for what needs asking and
[git-guide.md](.claude/reference/git-guide.md) for everything a human does by hand: one branch per task named
`category/description-with-dashes`, commits as `tag(scope): Header` with a body that says why and not how, one working
step per commit, rebase onto `main` and never merge it in, squash merge. Author is
`Anders Henriksen <anhenr.dev@gmail.com>`, never overridden. The
[commit-push-pr](.claude/commands/commit-push-pr.md) command runs the whole sequence. An agent opens a pull request when
the task asks for one, and never merges it.

## Layout

```text
.claude/              how Claude works here: style guide, git workflow, commands, skills, hooks, permissions
data/
|-- raw/              the input exactly as it arrived: read only, git-ignored
`-- processed/        derived data, rebuildable from raw/ and the code: git-ignored
outputs/              results meant to be read or handed over: git-ignored
docs/                 spec.md, tech-spec.md, content/ (format and style), learn/ (one page per tool), design/
src/app/
|-- lib/shared/       the config reader, and where the project reads and writes
`-- config/shared/    one YAML file per module under lib/, at the same path
tests/shared/         the tests for those modules, at the same path again
NOTES.md              goal, assumptions, data I do not trust, next day (decisions: docs/decisions.md)
app/                  Expo app (Expo Router): routes in src/app/, components in src/components/
engine/               pure TypeScript learning logic: FSRS, mastery, unlocking, ranks. No React, no I/O
schema/               JSON Schema (src/json/) and the Zod schemas generated from it (src/generated/)
qa/                   the automated walk through the web build with every content pack (pnpm qa:walk)
```

The Python package is still the template's `src/app/`. It becomes `src/factory/` when the content factory starts
(milestone 2), as the spec's repo layout says.

A module, its config and its tests sit at the same path under `lib/`, `config/` and `tests/`, which is also how CI
decides which tests a commit needs. Add an area when there is code for it: `shared/` is the only one the template
ships, because an empty folder is worse than no folder. The same goes for `docs/`, which is listed above so that
writing lands in one predictable place, and created by whatever first writes to it. The three git-ignored folders are
the exception: their `.gitkeep` is what makes the structure survive a clone.
