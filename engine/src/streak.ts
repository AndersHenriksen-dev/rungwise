import type { Answer } from "./answer";

/** A day counts towards the streak after one lesson or this many review answers (SPEC section 3). */
export const REVIEWS_PER_DAY = 5;
/** Missed days a month that a streak freeze covers (SPEC section 3). */
export const FREEZES_PER_MONTH = 2;

const MS_PER_DAY = 86_400_000;

/** The streak as the stats screen shows it. */
export type Streak = {
  /** Days in the current streak, frozen days not counted. */
  readonly days: number;
  /** Freezes still unused in the month of `now`. */
  readonly freezesLeft: number;
};

/** The calendar date of an instant in a time zone, as YYYY-MM-DD. */
export function localDate(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    instant,
  );
}

/** The date one day before a YYYY-MM-DD date. Calendar arithmetic in UTC, so daylight saving cannot skip a day. */
function previousDate(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) - MS_PER_DAY).toISOString().slice(0, 10);
}

/** The dates that count: a lesson answer was given, or at least 5 review answers. */
function countingDates(answers: readonly Answer[], timeZone: string): Set<string> {
  const reviews = new Map<string, number>();
  const counting = new Set<string>();
  for (const answer of answers) {
    const date = localDate(answer.answeredAt, timeZone);
    if (answer.context === "lesson") {
      counting.add(date);
    } else if (answer.context === "review") {
      const count = (reviews.get(date) ?? 0) + 1;
      reviews.set(date, count);
      if (count >= REVIEWS_PER_DAY) {
        counting.add(date);
      }
    }
  }
  return counting;
}

/**
 * Work out the current streak. Walking back from today, each counting day adds one; a missed day uses one of the 2
 * freezes of its month, and the streak ends at the first missed day with none left. Today not counting yet does not
 * end the streak: the day is not over.
 *
 * @param timeZone IANA time zone that decides where a day starts, for example "Europe/Copenhagen".
 */
export function currentStreak(answers: readonly Answer[], now: Date, timeZone: string): Streak {
  const counting = countingDates(answers, timeZone);
  const today = localDate(now, timeZone);
  // Freezes are only spent when a counting day lies behind the gap, so a gap that ends the streak costs nothing.
  let frozenPerMonth = new Map<string, number>();
  const pending = new Map(frozenPerMonth);
  let days = 0;
  let date = counting.has(today) ? today : previousDate(today);

  // The oldest counting day bounds the walk, so a long gap before any activity cannot loop for long.
  const oldest = [...counting].sort()[0] ?? today;
  while (date >= oldest) {
    if (counting.has(date)) {
      days += 1;
      frozenPerMonth = new Map(pending);
    } else {
      const month = date.slice(0, 7);
      const frozen = pending.get(month) ?? 0;
      if (frozen >= FREEZES_PER_MONTH) {
        break;
      }
      pending.set(month, frozen + 1);
    }
    date = previousDate(date);
  }

  const freezesLeft = FREEZES_PER_MONTH - (frozenPerMonth.get(today.slice(0, 7)) ?? 0);
  return { days, freezesLeft };
}
