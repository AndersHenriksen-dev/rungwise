import { fireEvent, render, screen } from "@testing-library/react-native";
import WelcomeScreen from "@/app/welcome";
import { forgetAccount, rememberAccount } from "@/data/account";
import { INTRO_PAGES } from "./copy";
import { forgetGreeted, forgetWelcomed, markWelcomed } from "./first-run";
import { FrontPage } from "./front-page";

const mockReplace = jest.fn();
const mockPush = jest.fn();
const mockGoogle = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
  Redirect: () => null,
}));
jest.mock("@/data", () => {
  const account = jest.requireActual("@/data/account");
  return {
    accountsRequired: () => true,
    useAccount: account.useAccount,
    useAuth: () => ({ signInWithGoogle: mockGoogle }),
  };
});

const welcomed = () => globalThis.localStorage?.getItem("rungwise.welcomed");

beforeEach(() => {
  mockReplace.mockClear();
  mockPush.mockClear();
  mockGoogle.mockReset();
  rememberAccount({ userId: "u1", email: "me@example.com" });
  forgetWelcomed();
  forgetGreeted();
});

describe("Welcome", () => {
  it("opens on the front page on a later launch, and Get started skips the intro", async () => {
    markWelcomed();
    forgetGreeted();
    await render(<WelcomeScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "Get started" }));
    expect(screen.queryByText("How the path works")).toBeNull();
    expect(mockReplace).toHaveBeenCalledWith("/");
  });

  it("asks a signed-out person to sign in before anything else", async () => {
    forgetAccount();
    markWelcomed();
    await render(<WelcomeScreen />);
    expect(screen.getByRole("header", { name: "Rungwise" })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Get started" })).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Log in" }));
    expect(mockPush).toHaveBeenCalledWith("/account?mode=logIn");
    await fireEvent.press(screen.getByRole("button", { name: "Create account" }));
    expect(mockPush).toHaveBeenCalledWith("/account?mode=create");
  });

  it("shows a Google sign-in error under the buttons", async () => {
    forgetAccount();
    mockGoogle.mockResolvedValue({ kind: "error", message: "Provider is not enabled" });
    await render(<WelcomeScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "Continue with Google" }));
    expect(await screen.findByText("Provider is not enabled")).toBeOnTheScreen();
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

  it("shows only Get started on the front page when signed in", async () => {
    await render(<FrontPage onGetStarted={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Get started" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Log in" })).toBeNull();
    expect(screen.getByText("Education, not financial advice.")).toBeOnTheScreen();
  });
});
