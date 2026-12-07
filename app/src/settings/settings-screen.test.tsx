import { fireEvent, render, screen } from "@testing-library/react-native";
import SettingsScreen from "@/app/settings";
import { playChime } from "@/components/celebrate";
import { usePreferences } from "./preferences";

jest.mock("@/components/celebrate", () => ({ playChime: jest.fn() }));
jest.mock("@/data", () => ({ useAccount: () => undefined, useAuth: () => ({}) }));
jest.mock("expo-router", () => ({ useRouter: () => ({ back: jest.fn(), canGoBack: () => true, replace: jest.fn() }) }));

let seen = false;
function Reader() {
  seen = usePreferences().unlockAll;
  return null;
}

describe("Settings", () => {
  it("turns on Unlock all lessons, saves it and tells other screens", async () => {
    await render(
      <>
        <SettingsScreen />
        <Reader />
      </>,
    );
    await fireEvent(screen.getByLabelText("Unlock all lessons"), "valueChange", true);
    expect(seen).toBe(true);
    expect(JSON.parse(globalThis.localStorage?.getItem("rungwise.settings") ?? "{}")).toMatchObject({
      unlockAll: true,
    });
  });

  it("turns on Unlock all notes and saves it", async () => {
    await render(<SettingsScreen />);
    await fireEvent(screen.getByLabelText("Unlock all notes"), "valueChange", true);
    expect(JSON.parse(globalThis.localStorage?.getItem("rungwise.settings") ?? "{}")).toMatchObject({
      unlockAllNotes: true,
    });
  });

  it("saves the dark scheme and a primary hue", async () => {
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole("radio", { name: "Dark" }));
    await fireEvent.press(screen.getByRole("radio", { name: "Hue 222 degrees" }));
    expect(JSON.parse(globalThis.localStorage?.getItem("rungwise.settings") ?? "{}")).toMatchObject({
      scheme: "dark",
      hue: 222,
    });
  });

  it("turns the volume up a step, saves it and plays the chime at the new level", async () => {
    await render(<SettingsScreen />);
    const slider = screen.getByRole("adjustable", { name: "Volume" });
    expect(slider.props.accessibilityValue).toMatchObject({ min: 0, max: 100, now: 60 });
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(JSON.parse(globalThis.localStorage?.getItem("rungwise.settings") ?? "{}")).toMatchObject({ volume: 61 });
    expect(playChime).toHaveBeenCalledTimes(1);
  });

  it("turns sound off, saves it and disables the volume slider", async () => {
    await render(<SettingsScreen />);
    await fireEvent(screen.getByLabelText("Sound"), "valueChange", false);
    expect(JSON.parse(globalThis.localStorage?.getItem("rungwise.settings") ?? "{}")).toMatchObject({ soundOn: false });
    expect(screen.getByRole("adjustable", { name: "Volume" }).props.accessibilityState).toMatchObject({
      disabled: true,
    });
  });

  it("turns vibration off and saves it", async () => {
    await render(<SettingsScreen />);
    await fireEvent(screen.getByLabelText("Vibration"), "valueChange", false);
    expect(JSON.parse(globalThis.localStorage?.getItem("rungwise.settings") ?? "{}")).toMatchObject({
      vibrationOn: false,
    });
  });
});
