import { fireEvent, render, screen } from "@testing-library/react-native";
import WelcomeScreen from "@/app/welcome";
import { INTRO_PAGES } from "./copy";
import { forgetWelcomed } from "./first-run";
import { FrontPage } from "./front-page";

const mockReplace = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ replace: mockReplace }), Redirect: () => null }));

const welcomed = () => globalThis.localStorage?.getItem("rungwise.welcomed");

beforeEach(() => {
  mockReplace.mockClear();
  forgetWelcomed();
});

describe("Welcome", () => {
  it("shows the logo, Get started, and the account buttons greyed out with a note", async () => {
    await render(<WelcomeScreen />);
    expect(screen.getByRole("header", { name: "Rungwise" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Get started" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Create account" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Log in" })).toBeDisabled();
    expect(screen.getByText(/Accounts are coming soon/)).toBeOnTheScreen();
  });

  it("walks the intro pages and opens the path at the end, remembering it", async () => {
    await render(<WelcomeScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "Get started" }));
    expect(screen.getByText("How the path works")).toBeOnTheScreen();
    expect(screen.getByText(/there is a checkpoint/)).toBeOnTheScreen();
    expect(screen.getByLabelText(`Page 1 of ${INTRO_PAGES.length}`)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Sittings and reviews")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();
    expect(welcomed()).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Start climbing" }));
    expect(welcomed()).toBe("1");
    expect(mockReplace).toHaveBeenCalledWith("/");
  });

  it("lets me skip the intro", async () => {
    await render(<WelcomeScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "Get started" }));
    await fireEvent.press(screen.getByRole("button", { name: "Skip" }));
    expect(welcomed()).toBe("1");
    expect(mockReplace).toHaveBeenCalledWith("/");
  });

  it("opens the account buttons and drops the note once accounts are passed in", async () => {
    const onLogIn = jest.fn();
    await render(<FrontPage onGetStarted={jest.fn()} accounts={{ onCreateAccount: jest.fn(), onLogIn }} />);
    await fireEvent.press(screen.getByRole("button", { name: "Log in" }));
    expect(onLogIn).toHaveBeenCalled();
    expect(screen.queryByText(/Accounts are coming soon/)).toBeNull();
  });
});
