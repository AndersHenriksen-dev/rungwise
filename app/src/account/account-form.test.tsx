import { fireEvent, render, screen } from "@testing-library/react-native";
import type { AuthActions } from "@/data";
import { AccountForm } from "./account-form";

function fakeAuth(overrides: Partial<AuthActions> = {}): AuthActions {
  const signedIn = { kind: "signedIn" as const, user: { id: "u1" } as never };
  return {
    signIn: jest.fn().mockResolvedValue(signedIn),
    signUp: jest.fn().mockResolvedValue({ kind: "codeSent" }),
    verifyCode: jest.fn().mockResolvedValue(signedIn),
    sendPasswordReset: jest.fn().mockResolvedValue({ kind: "codeSent" }),
    setPassword: jest.fn().mockResolvedValue(signedIn),
    signInWithGoogle: jest.fn().mockResolvedValue(undefined),
    pendingAfterSync: jest.fn().mockResolvedValue(false),
    signOut: jest.fn().mockResolvedValue(undefined),
    deleteAccount: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

async function type(label: string, value: string) {
  await fireEvent.changeText(screen.getByLabelText(label), value);
}

describe("AccountForm", () => {
  it("logs in with email and password", async () => {
    const auth = fakeAuth();
    const onSignedIn = jest.fn();
    await render(<AccountForm auth={auth} initialMode="logIn" onSignedIn={onSignedIn} />);
    await type("Email", " me@example.com ");
    await type("Password", "secret-pass");
    await fireEvent.press(screen.getByRole("button", { name: "Log in" }));
    expect(auth.signIn).toHaveBeenCalledWith("me@example.com", "secret-pass");
    expect(onSignedIn).toHaveBeenCalled();
  });

  it("shows the server's error and stays on the form", async () => {
    const auth = fakeAuth({ signIn: jest.fn().mockResolvedValue({ kind: "error", message: "Invalid login" }) });
    const onSignedIn = jest.fn();
    await render(<AccountForm auth={auth} initialMode="logIn" onSignedIn={onSignedIn} />);
    await type("Email", "me@example.com");
    await type("Password", "wrong");
    await fireEvent.press(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Invalid login")).toBeOnTheScreen();
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it("sends a fresh code when the account's email was never confirmed", async () => {
    const auth = fakeAuth({ signIn: jest.fn().mockResolvedValue({ kind: "codeSent" }) });
    await render(<AccountForm auth={auth} initialMode="logIn" onSignedIn={jest.fn()} />);
    await type("Email", "me@example.com");
    await type("Password", "long-enough");
    await fireEvent.press(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByText("Enter the code sent to me@example.com. It can take a minute, and may land in spam."),
    ).toBeOnTheScreen();
  });

  it("creates an account, then confirms the emailed code", async () => {
    const auth = fakeAuth();
    const onSignedIn = jest.fn();
    await render(<AccountForm auth={auth} initialMode="create" onSignedIn={onSignedIn} />);
    await type("Email", "me@example.com");
    await type("Password", "short");
    expect(screen.getByRole("button", { name: "Create account" })).toBeDisabled();
    await type("Password", "long-enough");
    await fireEvent.press(screen.getByRole("button", { name: "Create account" }));
    expect(
      await screen.findByText("Enter the code sent to me@example.com. It can take a minute, and may land in spam."),
    ).toBeOnTheScreen();
    await type("Code", "123456");
    await fireEvent.press(screen.getByRole("button", { name: "Confirm" }));
    expect(auth.verifyCode).toHaveBeenCalledWith("me@example.com", "123456", "signUp");
    expect(onSignedIn).toHaveBeenCalled();
  });

  it("resets a forgotten password with a code and a new password", async () => {
    const auth = fakeAuth();
    const onSignedIn = jest.fn();
    await render(<AccountForm auth={auth} initialMode="logIn" onSignedIn={onSignedIn} />);
    await fireEvent.press(screen.getByRole("button", { name: "Forgot password?" }));
    await type("Email", "me@example.com");
    await fireEvent.press(screen.getByRole("button", { name: "Email me a code" }));
    await type("Code", "65432198");
    await fireEvent.press(await screen.findByRole("button", { name: "Confirm" }));
    expect(auth.verifyCode).toHaveBeenCalledWith("me@example.com", "65432198", "reset");
    expect(onSignedIn).not.toHaveBeenCalled();
    await type("Password", "brand-new-pass");
    await fireEvent.press(await screen.findByRole("button", { name: "Save password" }));
    expect(auth.setPassword).toHaveBeenCalledWith("brand-new-pass");
    expect(onSignedIn).toHaveBeenCalled();
  });
});
