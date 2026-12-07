import "expo-sqlite/localStorage/install";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { SupabaseSettings } from "./config";
import { fetchWithTimeout, REQUEST_TIMEOUT_MS } from "./timed-fetch";

/**
 * The Supabase client for sync and sign-in. The session is kept in expo-sqlite's localStorage, so a signed-in phone
 * stays signed in across restarts and offline. Every request has a deadline, so a stalled connection fails the sync
 * run instead of blocking the ones after it. PKCE is the flow Google sign-in needs to hand a code back to the app.
 */
export function createSupabaseClient(settings: SupabaseSettings): SupabaseClient {
  return createClient(settings.url, settings.publishableKey, {
    auth: {
      storage: globalThis.localStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      flowType: "pkce",
    },
    global: { fetch: fetchWithTimeout(REQUEST_TIMEOUT_MS) },
  });
}

/**
 * What an auth step ends in: signed in as a user, waiting for the 6-digit code Supabase emailed, or an error message
 * to show under the form.
 */
export type AuthOutcome =
  | { readonly kind: "signedIn"; readonly user: User }
  | { readonly kind: "codeSent" }
  | { readonly kind: "error"; readonly message: string };

function fromSession(user: User | null | undefined, error: { message: string } | null): AuthOutcome {
  if (error) return { kind: "error", message: error.message };
  return user ? { kind: "signedIn", user } : { kind: "error", message: "Sign-in did not finish. Try again." };
}

/**
 * Sign in with an email and password. An account whose email was never confirmed gets a fresh code instead of a dead
 * end, so someone who closed the app before entering it can still get in.
 */
export async function signIn(client: SupabaseClient, email: string, password: string): Promise<AuthOutcome> {
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") {
    const resent = await client.auth.resend({ type: "signup", email });
    return resent.error ? { kind: "error", message: resent.error.message } : { kind: "codeSent" };
  }
  return fromSession(data.user, error);
}

/**
 * Create an account with an email and password. With email confirmation on, Supabase sends a 6-digit code and returns
 * no session until `verifyEmailCode` gets it.
 */
export async function signUp(client: SupabaseClient, email: string, password: string): Promise<AuthOutcome> {
  const { data, error } = await client.auth.signUp({ email, password });
  if (error) return { kind: "error", message: error.message };
  return data.session && data.user ? { kind: "signedIn", user: data.user } : { kind: "codeSent" };
}

/** Confirm a new account, or a password reset, with the 6-digit code from the email. */
export async function verifyEmailCode(
  client: SupabaseClient,
  email: string,
  code: string,
  purpose: "signUp" | "reset",
): Promise<AuthOutcome> {
  const { data, error } = await client.auth.verifyOtp({
    email,
    token: code.trim(),
    type: purpose === "signUp" ? "email" : "recovery",
  });
  return fromSession(data.user, error);
}

/** Email a 6-digit code that lets the person set a new password. */
export async function sendPasswordReset(client: SupabaseClient, email: string): Promise<AuthOutcome> {
  const { error } = await client.auth.resetPasswordForEmail(email);
  return error ? { kind: "error", message: error.message } : { kind: "codeSent" };
}

/** Set a new password for the user a reset code just signed in. */
export async function setPassword(client: SupabaseClient, password: string): Promise<AuthOutcome> {
  const { data, error } = await client.auth.updateUser({ password });
  return fromSession(data.user, error);
}

/** The user of the stored session, if any, without a network call. */
export async function storedUser(client: SupabaseClient): Promise<User | undefined> {
  const { data } = await client.auth.getSession();
  return data.session?.user ?? undefined;
}

/** Whether a session is stored, so sync can skip quietly when nobody is signed in. */
export async function isSignedIn(client: SupabaseClient): Promise<boolean> {
  return (await storedUser(client)) !== undefined;
}
