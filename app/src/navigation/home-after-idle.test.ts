import { IDLE_RESET_MS, idleWatcher } from "./home-after-idle";

function setup() {
  let time = 0;
  const onLongIdle = jest.fn();
  const watch = idleWatcher(onLongIdle, () => time);
  return { onLongIdle, watch, setTime: (ms: number) => (time = ms) };
}

describe("idleWatcher", () => {
  it("goes home after 30 minutes in the background", () => {
    const { onLongIdle, watch, setTime } = setup();
    watch("background");
    setTime(IDLE_RESET_MS);
    watch("active");
    expect(onLongIdle).toHaveBeenCalledTimes(1);
  });

  it("stays put after a short break", () => {
    const { onLongIdle, watch, setTime } = setup();
    watch("background");
    setTime(IDLE_RESET_MS - 1);
    watch("active");
    expect(onLongIdle).not.toHaveBeenCalled();
  });

  it("counts from the first time the app left, not the last state change", () => {
    const { onLongIdle, watch, setTime } = setup();
    watch("inactive");
    setTime(IDLE_RESET_MS - 1);
    watch("background");
    setTime(IDLE_RESET_MS);
    watch("active");
    expect(onLongIdle).toHaveBeenCalledTimes(1);
  });

  it("does nothing when the app becomes active without having left", () => {
    const { onLongIdle, watch, setTime } = setup();
    setTime(IDLE_RESET_MS * 2);
    watch("active");
    expect(onLongIdle).not.toHaveBeenCalled();
  });
});
