import type { SupabaseClient, User } from "@supabase/supabase-js";
import { type Account, currentAccount, forgetAccount, rememberAccount } from "./account";
import type { AppDatabase } from "./database";
import { storedUser } from "./supabase";
import { forgetLocalProgress } from "./sync";

/**
 * Make `user` the owner of this phone's progress. A different account than the last one starts from an empty log, so
 * two people never share progress; the same account, or a phone from before accounts, keeps what it has.
 */
export function adoptUser(db: AppDatabase, user: Pick<User, "id" | "email">): Account {
  const previous = currentAccount();
  if (previous && previous.userId !== user.id) forgetLocalProgress(db);
  const account = { userId: user.id, email: user.email ?? "" };
  rememberAccount(account);
  return account;
}

/** Sign out on this phone only: drop the session, the account and every local answer. */
export async function signOutHere(db: AppDatabase, client: SupabaseClient | undefined): Promise<void> {
  // Local scope needs no network, so signing out on a train works. The refresh token simply expires on the server.
  await client?.auth.signOut({ scope: "local" }).catch(() => undefined);
  forgetLocalProgress(db);
  forgetAccount();
}

/**
 * A phone signed in before accounts were required has a session but no remembered account. Adopt it on start, so the
 * update does not ask me to sign in again.
 */
export async function adoptStoredSession(db: AppDatabase, client: SupabaseClient | undefined): Promise<void> {
  if (!client || currentAccount()) return;
  const user = await storedUser(client);
  if (user) adoptUser(db, user);
}
