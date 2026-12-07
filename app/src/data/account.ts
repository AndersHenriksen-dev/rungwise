import "expo-sqlite/localStorage/install";
import { useSyncExternalStore } from "react";

/**
 * Which account the progress on this phone belongs to, kept in localStorage apart from the Supabase session. The app
 * gates on this, not on the session: the session's access token expires after an hour, and refreshing it needs a
 * signal, so a phone that was signed in stays usable offline for as long as it likes. Signing out clears it.
 */
const KEY = "rungwise.account";

/** The signed-in account as the phone remembers it. */
export type Account = { readonly userId: string; readonly email: string };

function read(): Account | undefined {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return undefined;
    const { userId, email } = parsed as Record<string, unknown>;
    return typeof userId === "string" && typeof email === "string" ? { userId, email } : undefined;
  } catch {
    return undefined;
  }
}

let current = read();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function publish(next: Account | undefined): void {
  current = next;
  try {
    if (next) globalThis.localStorage?.setItem(KEY, JSON.stringify(next));
    else globalThis.localStorage?.removeItem(KEY);
  } catch {
    // Not saving means the next launch asks to sign in again, which loses nothing: the session is stored apart.
  }
  for (const listener of listeners) listener();
}

/** The account the phone's progress belongs to, or `undefined` before the first sign-in. */
export function currentAccount(): Account | undefined {
  return current;
}

/** Remember the signed-in account. */
export function rememberAccount(account: Account): void {
  publish(account);
}

/** Forget the account, so the app asks to sign in again. */
export function forgetAccount(): void {
  publish(undefined);
}

/** The remembered account, live. Undefined while the static web pages render, where nobody is signed in. */
export function useAccount(): Account | undefined {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => undefined,
  );
}
