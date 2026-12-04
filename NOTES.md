# Notes

Written while working, not afterwards. The README and the spoken summary are built from this file.

## Goal

Milestone 1: a daily learning app on my Android phone for the personal finance (Denmark) area, about 25 nodes,
usable offline on the commute. The full definition of done is in [docs/spec.md](docs/spec.md), section 9.

- **Deliverable:** the Android app installed on my phone, the web demo live, CI green.
- **Out of scope:** the content factory, LLM grading, the MCP server and the map screen (milestones 2 to 4).
- **Time:** about three weekends. If it runs long, the stats screen and polish go first; the path, lessons, the five
  non-free-text formats, FSRS reviews, unlocking and one checkpoint stay.

## Assumptions

One line each: what I am taking to be true, and why nothing in the input settles it.

## Decisions

One line each: what I chose, and the reason. Include the options I chose against where that is the interesting part.

- Routes live in `app/src/app/`, not `app/app/` as the tech spec says: it is Expo's default layout from SDK 58, so the
  docs and tooling match without extra config.
- TypeScript 6.0 everywhere, not 7: Expo SDK 58 pins `~6.0`, and one compiler version across packages keeps `tsc`
  results consistent.
- `engine/` and `schema/` run Jest through `@swc/jest`; `app/` through `jest-expo`. One runner, two transformers,
  because only the app needs the React Native Babel preset.
- The Python package stays `src/app/` until the factory starts in milestone 2, then becomes `src/factory/`.
- Claude Code hooks are Python run with `uv run --no-project`, like the template's, so one hook language serves both
  sides and runs the same on Windows.
- The web deploy job exists but is off until the repository variable `EXPO_WEB_DEPLOY` is `true` and the `EXPO_TOKEN`
  secret is set.

## Data I do not trust

From the `data-intake-check` skill, plus anything else noticed while building. One bullet per problem:

- What is wrong.
- How many rows, and how to find them again (the column and the filter).
- What was done: handled, ignored on purpose, or still open.
- The assumption that is now baked in, if there is one.

Problems that can change an answer go first.

## Next day

The first thing I would do with more time, and what it would buy. Then the check that would most raise confidence in
the result.
