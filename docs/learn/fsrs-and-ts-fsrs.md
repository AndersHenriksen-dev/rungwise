# FSRS and ts-fsrs

## What problem it solves

Reviewing everything every day wastes time on what I already know, and reviewing on fixed intervals (1, 3, 7 days)
ignores that some ideas stick and others do not. A spaced repetition scheduler decides, per item, when the next review
should happen so that I am just about to forget it. FSRS (Free Spaced Repetition Scheduler) is the scheduler Anki now
uses; it is fitted on hundreds of millions of real reviews and beats the older SM-2 rules. Without it I would hand-tune
intervals and still review too often or too late.

## Mental model

FSRS keeps three numbers per item (here, per node):

- **Stability (S):** the number of days until recall probability falls to 90%. It grows after each successful review,
  more when the review was harder to get right.
- **Difficulty (D):** from 1 to 10, how hard the item is for me. Wrong answers push it up.
- **Retrievability (R):** the predicted probability of recalling the item right now. It is not stored: it follows from
  S and the time since the last review through a forgetting curve that starts at 1 and decays.

```text
R
1.0 |\
    | \___
0.9 |.....\____________ <- due here: R reaches the target retention
    |                  \______
    +------------------------------ days since last review
```

Each review takes a grade (Again, Hard, Good, Easy) and updates S and D. The next due date is the moment R is predicted
to fall to the target retention, 90% here. A higher target means more reviews.

FSRS-7, the model `ts-fsrs` v6 uses by default, also keeps a short-term stability for reviews minutes or hours apart,
and works in fractional days.

## How this repo uses it

- [engine/src/scheduling.ts](../../engine/src/scheduling.ts) builds one scheduler with `defineScheduler`, the FSRS-7
  model, default weights and a 90% target, and exposes `nodeMemory`, `retrievability` and `dueNodes`.
- Memory is never stored as the source of truth. `nodeMemory` replays a node's answers from the event log: answers
  less than 30 minutes apart are one sitting, and one sitting is one review. All correct is Good, at least half is Hard,
  less is Again. Easy is never given, because the app does not ask me to rate myself.
- [engine/src/rank.ts](../../engine/src/rank.ts) counts a node towards the rank only while its R is at least 90%, so
  forgetting lowers the rank.
- [engine/src/checkpoints.ts](../../engine/src/checkpoints.ts) gives checkpoint questions to the nodes with the lowest R
  first.

## Commands and APIs I will use most

```ts
import { dateChrono, defineScheduler, Rating } from "ts-fsrs";
import { schedulerDesiredRetentionMiddleware } from "ts-fsrs/middlewares";
import { FSRS7_DEFAULT_WEIGHTS, FSRS7Model } from "ts-fsrs/models/fsrs-7";

const scheduler = defineScheduler({ model: FSRS7Model, chrono: dateChrono })
  .use(schedulerDesiredRetentionMiddleware)
  .create({ config: { weights: FSRS7_DEFAULT_WEIGHTS, fractionalDays: true, desiredRetention: 0.9 } });

const card = scheduler.newCard({ now });                                  // a never-reviewed item
const { card: next } = scheduler.review({ card, grade: Rating.Good, now }); // pure: returns a new card
const days = scheduler.chrono.difference(next.lastReviewAt, later);
const recall = scheduler.model.forgettingCurve(next, days);                // R, 0 to 1
```

## Common mistakes

- Using `DefaultScheduler()`: it is async (it loads the model lazily), which does not fit pure synchronous engine
  functions. `defineScheduler(...).create(...)` is synchronous.
- Feeding every answer in a quiz as its own review. Ten answers in a row would look like ten successful reviews and
  inflate stability. Group a sitting into one review first.
- Storing S and D as the truth. With an append-only log, two devices merge by union and the memory is replayed; a
  stored card would need conflict resolution.
- Expecting the default weights to fit me. They are a population average. Re-fit them on my own log after about 1,000
  reviews (SPEC section 3) with the optimizer package.

## Read more

- [ts-fsrs documentation](https://open-spaced-repetition.github.io/ts-fsrs/)
- [The FSRS algorithm, explained by its author](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm)
- [ABC of FSRS](https://github.com/open-spaced-repetition/fsrs4anki/wiki/ABC-of-FSRS)
