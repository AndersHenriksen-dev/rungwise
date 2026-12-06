import { act, fireEvent, render, screen } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { SessionSummary } from "./session-summary";

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Medium: "medium" },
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
  });

  it("taps and bounces on a pass, then leaves once however often it is pressed", async () => {
    const onDone = jest.fn();
    await renderSummary(true, onDone);
    const done = screen.getByRole("button", { name: "Back to the path" });
    await fireEvent.press(done);
    await fireEvent.press(done);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(onDone).not.toHaveBeenCalled();
    await act(() => jest.runAllTimers());
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
