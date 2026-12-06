import { createContext, useContext } from "react";

/**
 * Lets a slider stop its screen from scrolling while it is dragged. Without it, the few dp a thumb drifts up or down
 * during a sideways drag let the ScrollView take the touch over, and the drag stops.
 */
export const ScrollLockContext = createContext<(locked: boolean) => void>(() => undefined);

/** The function that turns the screen's scrolling off (true) and back on (false). */
export function useScrollLock(): (locked: boolean) => void {
  return useContext(ScrollLockContext);
}
