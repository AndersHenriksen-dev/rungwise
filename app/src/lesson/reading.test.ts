import type { NativeScrollEvent } from "react-native";
import { readShare } from "./reading";

const at = (y: number, content: number, view: number) =>
  ({
    contentOffset: { x: 0, y },
    contentSize: { width: 0, height: content },
    layoutMeasurement: { width: 0, height: view },
  }) as NativeScrollEvent;

describe("readShare", () => {
  it("moves in 2% steps, so small scrolls give the same value", () => {
    expect(readShare(at(100, 1100, 100))).toBe(0.1);
    expect(readShare(at(104, 1100, 100))).toBe(0.1);
  });

  it("counts a lesson that fits on one screen as read", () => {
    expect(readShare(at(0, 500, 800))).toBe(1);
  });

  it("stays between 0 and 1 when the scroll bounces past either end", () => {
    expect(readShare(at(-40, 1100, 100))).toBe(0);
    expect(readShare(at(1200, 1100, 100))).toBe(1);
  });
});
