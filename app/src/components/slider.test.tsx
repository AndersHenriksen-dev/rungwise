import { fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { Slider } from "./slider";

function Harness({ onCommit, disabled = false }: { onCommit: (value: number) => void; disabled?: boolean }) {
  const [value, setValue] = useState(50);
  return (
    <Slider
      label="Volume"
      min={0}
      max={100}
      step={1}
      value={value}
      display={`${value}`}
      onChange={setValue}
      onCommit={onCommit}
      disabled={disabled}
    />
  );
}

// The track is laid out 228 dp wide at x = 0, so with the 28 dp thumb a page x of 14 + 2 * value lands on that value.
const touch = (pageX: number) => ({ nativeEvent: { pageX, locationX: pageX } });

async function layOut() {
  const slider = screen.getByRole("adjustable", { name: "Volume" });
  await fireEvent(slider, "layout", { nativeEvent: { layout: { width: 228 } } });
  return slider;
}

describe("Slider", () => {
  it("commits the value once when the finger lifts after a drag", async () => {
    const onCommit = jest.fn();
    await render(<Harness onCommit={onCommit} />);
    const slider = await layOut();
    await fireEvent(slider, "responderGrant", touch(114));
    await fireEvent(slider, "responderMove", touch(54));
    expect(onCommit).not.toHaveBeenCalled();
    await fireEvent(slider, "responderRelease");
    expect(onCommit).toHaveBeenCalledWith(20);
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it("commits nothing for a tap that leaves the value as it was, or a cancelled drag", async () => {
    const onCommit = jest.fn();
    await render(<Harness onCommit={onCommit} />);
    const slider = await layOut();
    await fireEvent(slider, "responderGrant", touch(114));
    await fireEvent(slider, "responderRelease");
    await fireEvent(slider, "responderGrant", touch(54));
    await fireEvent(slider, "responderTerminate");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("takes no touches and no screen reader steps when disabled", async () => {
    const onCommit = jest.fn();
    await render(<Harness onCommit={onCommit} disabled />);
    const slider = await layOut();
    expect(slider.props.onStartShouldSetResponder()).toBe(false);
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(slider.props.accessibilityValue).toMatchObject({ now: 50 });
    expect(onCommit).not.toHaveBeenCalled();
  });
});
