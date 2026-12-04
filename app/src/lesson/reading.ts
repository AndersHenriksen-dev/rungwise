import type { NativeScrollEvent } from "react-native";

/** The reading bar moves in steps of 2%, so most scroll events change nothing and render nothing. */
const READ_STEPS = 50;

/** How far through the lesson the reader has scrolled, 0 to 1 in steps. A lesson that fits on one screen counts as read. */
export function readShare({ contentOffset, contentSize, layoutMeasurement }: NativeScrollEvent): number {
  const scrollable = contentSize.height - layoutMeasurement.height;
  const share = scrollable <= 0 ? 1 : Math.min(1, Math.max(0, contentOffset.y / scrollable));
  return Math.round(share * READ_STEPS) / READ_STEPS;
}
