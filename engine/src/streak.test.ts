import { currentStreak, localDate } from "./streak";
import { answer, T0 } from "./test-support";

const ZONE = "Europe/Copenhagen";
const DAY = 1_440;
const at = (days: number) => new Date(T0.getTime() + days * DAY * 60_000);
const lesson = (day: number) => answer("a", "remember", true, day * DAY, "lesson");
const reviews = (day: number, count: number) =>
  Array.from({ length: count }, (_, index) => answer("a", "remember", true, day * DAY + index, "review"));

describe("localDate", () => {
  it("uses the given time zone", () => {
    expect(localDate(new Date("2026-01-05T23:30:00Z"), ZONE)).toBe("2026-01-06");
  });
});

describe("currentStreak", () => {
  it("counts consecutive days with a lesson", () => {
    expect(currentStreak([lesson(0), lesson(1), lesson(2)], at(2), ZONE)).toEqual({ days: 3, freezesLeft: 2 });
  });

  it("does not break because today has no activity yet", () => {
    expect(currentStreak([lesson(0), lesson(1)], at(2), ZONE).days).toBe(2);
  });

  it("needs 5 reviews for a review-only day to count", () => {
    expect(currentStreak([lesson(0), ...reviews(1, 4)], at(1), ZONE).days).toBe(1);
    expect(currentStreak([lesson(0), ...reviews(1, 5)], at(1), ZONE).days).toBe(2);
  });

  it("bridges up to 2 missed days a month with freezes", () => {
    expect(currentStreak([lesson(0), lesson(3)], at(3), ZONE)).toEqual({ days: 2, freezesLeft: 0 });
    expect(currentStreak([lesson(0), lesson(4)], at(4), ZONE)).toEqual({ days: 1, freezesLeft: 2 });
  });
});
