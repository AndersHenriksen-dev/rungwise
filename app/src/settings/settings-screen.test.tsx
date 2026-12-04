import { fireEvent, render, screen } from "@testing-library/react-native";
import SettingsScreen from "@/app/settings";
import { usePreferences } from "./preferences";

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
    expect(JSON.parse(globalThis.localStorage?.getItem("rungwise.settings") ?? "{}")).toEqual({ unlockAll: true });
  });
});
