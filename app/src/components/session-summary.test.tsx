import { act, fireEvent, render, screen } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { AccessibilityInfo } from "react-native";
import { SessionSummary } from "./session-summary";

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: "light", Heavy: "heavy" },
  NotificationFeedbackType: { Success: "success" },
}));

function renderSummary(celebrate: boolean, onDone: () => void) {
  return render(
    <SessionSummary
      title="Sitting done"
      message="Rung passed."
      correct={4}
      total={4}
      celebrate={celebrate}
      onDone={onDone}
    />,
  );
}

describe("SessionSummary", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.mocked(Haptics.impactAsync).mockClear();
    jest.mocked(Haptics.notificationAsync).mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("leaves at once without a tap when nothing was passed", async () => {
    const onDone = jest.fn();
    await renderSummary(false, onDone);
    await fireEvent.press(screen.getByRole("button", { name: "Back to the path" }));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  });

  it("winds up on the press, hits after the wind-up, buzzes, then leaves once however often it is pressed", async () => {
    const onDone = jest.fn();
    await renderSummary(true, onDone);
    expect(Haptics.impactAsync).toHaveBeenCalledWith("light");
    const heavies = () => jest.mocked(Haptics.impactAsync).mock.calls.filter(([style]) => style === "heavy");
    const done = screen.getByRole("button", { name: "Back to the path" });
    await fireEvent.press(done);
    await fireEvent.press(done);
    expect(heavies()).toHaveLength(0);
    // The wind-up is silent, so the first tap after the arrival's is the impact's heavy one.
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    await act(() => jest.advanceTimersByTime(1100));
    expect(jest.mocked(Haptics.impactAsync).mock.calls[1]).toEqual(["heavy"]);
    expect(onDone).not.toHaveBeenCalled();
    await act(() => jest.runAllTimers());
    expect(Haptics.notificationAsync).toHaveBeenCalledWith("success");
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("plays no buzz or chime when the screen goes during the hitstop", async () => {
    const view = await renderSummary(true, jest.fn());
    await fireEvent.press(screen.getByRole("button", { name: "Back to the path" }));
    await view.unmount();
    await act(() => jest.runAllTimers());
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  });

  it("keeps the taps and leaves quickly with reduce motion on", async () => {
    jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
    const onDone = jest.fn();
    await renderSummary(true, onDone);
    expect(Haptics.impactAsync).toHaveBeenCalledWith("light");
    await fireEvent.press(screen.getByRole("button", { name: "Back to the path" }));
    await act(() => jest.advanceTimersByTime(300));
    expect(Haptics.notificationAsync).toHaveBeenCalledWith("success");
    await act(() => jest.advanceTimersByTime(400));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
