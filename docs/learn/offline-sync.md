# The offline-first event log and sync

## What problem it solves

I answer questions on the commute, often with no signal, and may later use a second device. The usual way to sync is
to send each device's current state (mastery, review dates) and resolve conflicts when two devices disagree. That is
hard to get right and loses data. Here nothing that can conflict is ever synced: only answers are, and an answer never
changes after it is given.

## Mental model

- **The log is the truth.** Every answer is one row in `answer_events`, appended and never updated. Mastery, FSRS
  state and ranks are computed from the log by `engine/`, so they can always be rebuilt.
- **Ids made on the device.** Each event gets a UUIDv7: 48 bits of millisecond time and 74 random bits. It is unique
  without asking the server, and sorts by time. A resent event carries the same id, so the server recognises it.
- **Push, then pull.** A sync sends every unsent local event (`insert ... on conflict do nothing`), then fetches every
  server event with a sequence number above the cursor. Both steps are safe to repeat, so a sync cut off half way is
  fixed by the next one.
- **Merge is a union.** Two devices that both sync end up with the same set of events. There is nothing to resolve.
- **The cursor is the server's arrival order**, not the answer time: a phone offline for a week pushes week-old
  answers, and a cursor on answer time would skip them. Each pull also re-reads the last 50 sequence numbers, because
  Postgres numbers a row when it is inserted, not when it commits.

```text
phone A ──push──> answer_events (seq 1, 2, 3, ...) <──push── phone B
phone A <──pull seq > cursor──┘           └──pull seq > cursor──> phone B
```

## How this repo uses it

- [schema/src/json/answer-event.schema.json](../../schema/src/json/answer-event.schema.json): the event, shared by
  the app, Supabase and the engine.
- [app/src/data/answers.ts](../../app/src/data/answers.ts): `recordAnswer` appends; nothing else writes answers.
- [app/src/data/sync.ts](../../app/src/data/sync.ts): one sync run against any `SyncRemote`;
  [sync.test.ts](../../app/src/data/sync.test.ts) shows the two-device merge, a failed push and paging.
- [app/src/data/sync-scheduler.ts](../../app/src/data/sync-scheduler.ts): runs sync after answers, on app start and
  when the app comes to the front, never two at once, and retries every minute while answers wait to be pushed.
- [app/src/data/timed-fetch.ts](../../app/src/data/timed-fetch.ts): a deadline on every request. Android's React
  Native networking has none, so without it one request stalled in a tunnel would hold up every sync after it.
- [app/src/data/supabase-remote.ts](../../app/src/data/supabase-remote.ts) and
  [supabase/migrations/](../../supabase/migrations/): the server side.

## Commands I will use most

```ts
const record = useRecordAnswer();
record({ questionId, nodeId, depth, format, context: "lesson", correct });   // stored at once, synced later
const log = useAnswerLog();                                                   // the whole log, live, oldest first
```

## Common mistakes

- Updating or deleting an event to "fix" it. Add a new event instead; the log is the history.
- Using `answeredAt` as the sync cursor (see above).
- Storing derived state (mastery, due dates) as if it were the truth. It is a cache of the log.
- Trusting the network layer to give up. A request with no deadline on a dead connection never settles, and a
  scheduler that waits for the current run before starting the next one waits with it.
- Sorting events by time strings with mixed offsets. The app stores every time in UTC for that reason.

## Read more

- [RFC 9562: UUID version 7](https://www.rfc-editor.org/rfc/rfc9562#name-uuid-version-7)
- [Martin Kleppmann, Designing Data-Intensive Applications, chapter 11 (event logs)](https://dataintensive.net/)
- [Supabase: upsert with ignoreDuplicates](https://supabase.com/docs/reference/javascript/upsert)
