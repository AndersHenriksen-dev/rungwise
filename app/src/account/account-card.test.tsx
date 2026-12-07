import { fireEvent, render, screen } from "@testing-library/react-native";
import type { AuthActions } from "@/data";
import { AccountCard } from "./account-card";

const ACCOUNT = { userId: "u1", email: "me@example.com" };

function fakeAuth(overrides: Partial<AuthActions> = {}): AuthActions {
  return {
    pendingAfterSync: jest.fn().mockResolvedValue(false),
    signOut: jest.fn().mockResolvedValue(undefined),
    deleteAccount: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  } as unknown as AuthActions;
}

describe("AccountCard", () => {
  it("signs out at once when every answer is on the server", async () => {
    const auth = fakeAuth();
    const onGone = jest.fn();
    await render(<AccountCard account={ACCOUNT} auth={auth} onGone={onGone} />);
    expect(screen.getByText("Signed in as me@example.com.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Sign out" }));
    expect(auth.signOut).toHaveBeenCalled();
    expect(onGone).toHaveBeenCalled();
  });

  it("warns before signing out loses unsent answers", async () => {
    const auth = fakeAuth({ pendingAfterSync: jest.fn().mockResolvedValue(true) });
    const onGone = jest.fn();
    await render(<AccountCard account={ACCOUNT} auth={auth} onGone={onGone} />);
    await fireEvent.press(screen.getByRole("button", { name: "Sign out" }));
    expect(auth.signOut).not.toHaveBeenCalled();
    await fireEvent.press(await screen.findByRole("button", { name: "Sign out anyway" }));
    expect(auth.signOut).toHaveBeenCalled();
    expect(onGone).toHaveBeenCalled();
  });

  it("asks once before deleting, and shows a failure", async () => {
    const auth = fakeAuth({ deleteAccount: jest.fn().mockResolvedValue("Could not delete the account: offline") });
    const onGone = jest.fn();
    await render(<AccountCard account={ACCOUNT} auth={auth} onGone={onGone} />);
    await fireEvent.press(screen.getByRole("button", { name: "Delete account" }));
    expect(auth.deleteAccount).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("button", { name: "Delete for good" }));
    expect(await screen.findByText("Could not delete the account: offline")).toBeOnTheScreen();
    expect(onGone).not.toHaveBeenCalled();
  });
});
