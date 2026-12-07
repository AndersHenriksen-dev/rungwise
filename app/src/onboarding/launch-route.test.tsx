import { renderRouter } from "expo-router/testing-library";
import { Text } from "react-native";
import TabsLayout from "@/app/(tabs)/_layout";
import WelcomeScreen from "@/app/welcome";
import { markWelcomed } from "./first-run";

jest.mock("@/data", () => ({
  accountsRequired: () => false,
  useAccount: () => undefined,
  useAuth: () => ({ signInWithGoogle: jest.fn() }),
}));

it("opens a later launch on the front page, not the path", async () => {
  // Greeted is left at its launch value, so this checks what a fresh start on the phone sees.
  markWelcomed();
  const view = await renderRouter(
    {
      "(tabs)/_layout": TabsLayout,
      "(tabs)/index": () => <Text>The path</Text>,
      welcome: WelcomeScreen,
    },
    { initialUrl: "/" },
  );
  expect(await view.findByRole("button", { name: "Get started" })).toBeOnTheScreen();
  expect(view.queryByText("The path")).toBeNull();
});
