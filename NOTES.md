# Notes

Written while working, not afterwards. The README and the spoken summary are built from this file.

## Goal

Milestone 1: a daily learning app on my Android phone for the personal finance (Denmark) area, about 25 nodes,
usable offline on the commute. The full definition of done is in [docs/spec.md](docs/spec.md), section 9.

- **Deliverable:** the Android app installed on my phone, the web demo live, CI green.
- **Out of scope:** the content factory, LLM grading, the MCP server and the map screen (milestones 2 to 4).
- **Time:** about three weekends. If it runs long, the stats screen and polish go first; the path, lessons, the five
  non-free-text formats, FSRS reviews, unlocking and one checkpoint stay.

## Google Play release

- **Goal:** the app ready for a Google Play closed test before paying the $25 developer fee.
- **Deliverable:** accounts (Google or email and password, required, deletable), privacy and deletion pages, a
  production build profile, and the store answers and plan in [docs/play-store/](docs/play-store/README.md).
- **Out of scope:** the dashboard clicks (Supabase, Google Cloud, Play Console), the payment and the test itself.
- **Personal data:** `auth.users` (email; name and picture from Google), `answer_events.response` (free text answers)
  and `answer_events.device_id`. The app keeps the email in localStorage (`rungwise.account`) and logs none of it.

## Assumptions

One line each: what I am taking to be true, and why nothing in the input settles it.

- "Repeated failure" is 3 wrong answers in a row as a node's latest answers; the detour ends after 3 correct answers at
  the prerequisite. The spec gives no number.
- "Mastered at apply" means the apply level itself is mastered (3 of the last 4 apply answers correct), not any level
  at or above it.
- A checkpoint opens when every node in its section is mastered at apply, and its 10 questions draw on every node up
  to it.
- Answers on a phone from before accounts belong to whoever signs in first on it, since only I had a phone then.
- One person per account, so two devices pushing at the same moment is rare; the 50-row pull overlap covers the
  one race that remains (a sequence number handed out before its transaction commits).
- Content ids (node, lesson, question) are stable across pack versions. Answers refer to them by id, and a pack import
  never touches the answer log.

## Decisions

In [docs/decisions.md](docs/decisions.md), one line each, appended as I go. It is long: `grep` it rather than reading it whole.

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
