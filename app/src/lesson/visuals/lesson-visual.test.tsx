import { fireEvent, render, screen } from "@testing-library/react-native";
import { ScrollLockContext } from "@/components/scroll-lock";
import { LessonVisual } from "./lesson-visual";

describe("LessonVisual", () => {
  it("says what a loss and its recovery come to, in the example's kroner", async () => {
    await render(<LessonVisual source={"type: lossRecovery\nloss: 0.3\nstart: 100000"} />);
    expect(screen.getByText(/100,000 kr falls/)).toBeOnTheScreen();
    expect(screen.getByText("+42.9%")).toBeOnTheScreen();
    expect(screen.queryByRole("adjustable")).toBeNull();
  });

  it("lets the reader move the loss when the block asks for a slider", async () => {
    await render(<LessonVisual source={"type: lossRecovery\nloss: 0.3\ninteractive: true"} />);
    const slider = screen.getByRole("adjustable", { name: "Loss" });
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(screen.getByText("+53.8%")).toBeOnTheScreen();
  });

  it("turns the lesson's scrolling off while the slider is dragged, and back on after", async () => {
    const lock = jest.fn();
    await render(
      <ScrollLockContext.Provider value={lock}>
        <LessonVisual source={"type: lossRecovery\nloss: 0.3\ninteractive: true"} />
      </ScrollLockContext.Provider>,
    );
    const slider = screen.getByRole("adjustable", { name: "Loss" });
    const touch = { nativeEvent: { pageX: 100, locationX: 50 } };
    await fireEvent(slider, "responderGrant", touch);
    expect(lock).toHaveBeenLastCalledWith(true);
    await fireEvent(slider, "responderRelease", touch);
    expect(lock).toHaveBeenLastCalledWith(false);
  });

  it("hands scrolling back when the slider goes away mid-drag", async () => {
    const lock = jest.fn();
    const { unmount } = await render(
      <ScrollLockContext.Provider value={lock}>
        <LessonVisual source={"type: lossRecovery\nloss: 0.3\ninteractive: true"} />
      </ScrollLockContext.Provider>,
    );
    await fireEvent(screen.getByRole("adjustable", { name: "Loss" }), "responderGrant", {
      nativeEvent: { pageX: 100, locationX: 50 },
    });
    await unmount();
    expect(lock).toHaveBeenLastCalledWith(false);
  });

  it("states the compound and simple totals for growth", async () => {
    await render(<LessonVisual source={"type: growth\nprincipal: 10000\nrate: 0.05\nyears: 30"} />);
    expect(screen.getByText(/43,219 kr compound, 25,000 kr simple/)).toBeOnTheScreen();
  });

  it("states today's value of a future amount", async () => {
    await render(<LessonVisual source={"type: discount\namount: 10000\nrate: 0.06\nyears: 8"} />);
    expect(screen.getByText(/worth 6,274 kr today/)).toBeOnTheScreen();
  });

  it("describes bars and flows for a screen reader", async () => {
    await render(
      <LessonVisual
        source={
          "type: bars\nformat: kr\nbars:\n  - { label: Year 1, value: 10500 }\n  - { label: Year 2, value: 11025 }"
        }
      />,
    );
    expect(screen.getByLabelText("Bar chart: Year 1 10,500 kr, Year 2 11,025 kr")).toBeOnTheScreen();
  });

  it("places matrix items in their named quadrants for a screen reader", async () => {
    const source = [
      "type: matrix",
      "x: { label: Effort, low: low, high: high }",
      "y: { label: Value, low: low, high: high }",
      "quadrants: [Quick wins, Big bets, Fill-ins, Money pits]",
      "items:",
      "  - { label: Export, x: 0.2, y: 0.8, highlight: true }",
      "  - { label: Rewrite, x: 0.9, y: 0.3 }",
    ].join("\n");
    await render(<LessonVisual source={source} />);
    expect(
      screen.getByLabelText("Matrix of Value against Effort. Export: Quick wins, highlighted; Rewrite: Money pits"),
    ).toBeOnTheScreen();
  });

  it("names each line and where it ends, even a series that stops early", async () => {
    const source = [
      "type: lines",
      "format: kr",
      "xLabels: [M1, M2, M3, M4]",
      "series:",
      "  - { label: Planned, values: [100, 200, 300, 400], dashed: true }",
      "  - { label: Actual, values: [120, 260], highlight: true }",
    ].join("\n");
    await render(<LessonVisual source={source} />);
    expect(
      screen.getByLabelText(
        "Line chart: Planned from 100 kr at M1 to 400 kr at M4; Actual (highlighted) from 120 kr at M1 to 260 kr at M2",
      ),
    ).toBeOnTheScreen();
    expect(screen.getByText("Actual: 260 kr")).toBeOnTheScreen();
    expect(screen.getByText("Planned")).toBeOnTheScreen();
  });

  it("draws nothing for a block it cannot read", async () => {
    const { toJSON } = await render(<LessonVisual source="type: pie" />);
    expect(toJSON()).toBeNull();
  });
});
