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

- "Repeated failure" is 3 wrong answers in a row as a node's latest answers; the detour ends after 3 correct answers at
  the prerequisite. The spec gives no number.
- "Mastered at apply" means the apply level itself is mastered (3 of the last 4 apply answers correct), not any level
  at or above it.
- A checkpoint opens when every node in its section is mastered at apply, and its 10 questions draw on every node up
  to it.
- One person uses the backend, so two devices pushing at the same moment is rare; the 50-row pull overlap covers the
  one race that remains (a sequence number handed out before its transaction commits).
- Content ids (node, lesson, question) are stable across pack versions. Answers refer to them by id, and a pack import
  never touches the answer log.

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
- FSRS memory is one card per node, not per question or depth level: the rank and the review queue are per node, and
  18 cards per node would make reviews 18 times as frequent.
- Answers on one node less than 30 minutes apart are one FSRS review, graded Good (all correct), Hard (half or more)
  or Again. Easy is never given, because the app does not ask for a self-rating.
- FSRS-7 through `defineScheduler`, not `DefaultScheduler()`: the latter is async, and the engine is pure and sync.
- Checkpoints cut the path into ceil(n / 6) sections as evenly as possible: 25 nodes give 5 sections of 5. A
  checkpoint's id is the id of its section's last node, so it survives content edits elsewhere.
- An area's path includes the maths foundation nodes it depends on, so one path covers milestone 1.
- The streak walks back day by day in my time zone; a freeze is only spent when a counting day lies behind the gap.
- Drizzle ORM 0.45 and drizzle-kit 0.31, the current stable releases, not the 1.0 release candidates the Drizzle docs
  now point at: a data layer should not sit on a release candidate.
- Data functions take `AppDatabase`, the sync Drizzle type both expo-sqlite and better-sqlite3 produce, so the tests
  run the real migrations and queries against in-memory SQLite instead of a mock. better-sqlite3 is a dev dependency only.
- Lessons, questions and sources are stored as id columns plus the full pack entry as JSON, so the content shape can
  grow without a migration.
- The sync cursor is the server's `seq` column (arrival order), not `answered_at`: a phone that was offline for a week
  pushes old answers late, and a time cursor would skip them on other devices.
- Push uses `insert ... on conflict do nothing`, so `answer_events` needs only select and insert policies. With no
  update or delete policy, the log is append only through the API.
- All event times are stored in UTC, so the text column sorts in time order.
- The content-packs bucket is public: the web demo loads content without a login, and the content is public anyway.
- The web build is always the demo (no Supabase client is created on web). Demo answers are made on first open from
  the installed content and stay in the browser.
- The database is opened with `openDatabaseAsync`: on web, `openDatabaseSync` throws until the SQLite worker loads.
  Checked by exporting the web build and loading it in Chromium.
- Hermes has no `crypto.getRandomValues`, so the app installs the one from expo-crypto before making UUIDv7 ids.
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
