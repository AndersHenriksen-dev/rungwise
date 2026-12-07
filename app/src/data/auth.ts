import type { SupabaseClient } from "@supabase/supabase-js";
import { useMemo } from "react";
import { hasUnsyncedAnswers } from "./answers";
import { signInWithGoogle } from "./google";
import { type DataContextValue, useDataContext } from "./provider";
import { adoptUser, signOutHere } from "./session";
import { type AuthOutcome, sendPasswordReset, setPassword, signIn, signUp, verifyEmailCode } from "./supabase";

/** The message shown when a build has no Supabase settings, so there is nothing to sign in to. */
const NO_BACKEND = "This build has no account server set up.";

function actions({ db, supabase, sync }: DataContextValue) {
  const finish = (outcome: AuthOutcome | undefined): AuthOutcome | undefined => {
    if (outcome?.kind === "signedIn") {
      adoptUser(db, outcome.user);
      void sync?.request();
    }
    return outcome;
  };
  const withClient = async (
    step: (client: SupabaseClient) => Promise<AuthOutcome | undefined>,
  ): Promise<AuthOutcome | undefined> =>
    supabase ? finish(await step(supabase)) : { kind: "error", message: NO_BACKEND };
  return {
    signIn: (email: string, password: string) => withClient((c) => signIn(c, email, password)),
    signUp: (email: string, password: string) => withClient((c) => signUp(c, email, password)),
    verifyCode: (email: string, code: string, purpose: "signUp" | "reset") =>
      withClient((c) => verifyEmailCode(c, email, code, purpose)),
    sendPasswordReset: (email: string) => withClient((c) => sendPasswordReset(c, email)),
    setPassword: (password: string) => withClient((c) => setPassword(c, password)),
    signInWithGoogle: () => withClient((c) => signInWithGoogle(c)),
    /**
     * Push what is waiting, then report how many answers would be lost. Zero means signing out loses nothing.
     */
    async pendingAfterSync(): Promise<boolean> {
      await sync?.request();
      return hasUnsyncedAnswers(db);
    },
    signOut: () => signOutHere(db, supabase, sync),
    /**
     * Delete the account and every answer on the server, then sign out here. Needs a signal; returns an error message
     * to show, or `undefined` when it is done.
     */
    async deleteAccount(): Promise<string | undefined> {
      if (!supabase) return NO_BACKEND;
      const { error } = await supabase.rpc("delete_my_account");
      if (error) return `Could not delete the account: ${error.message}`;
      await signOutHere(db, supabase, sync);
      return undefined;
    },
  };
}

/** The sign-in, sign-up, sign-out and delete actions, bound to the open database and Supabase client. */
export function useAuth() {
  const context = useDataContext();
  return useMemo(() => actions(context), [context]);
}

/** The actions `useAuth` returns. */
export type AuthActions = ReturnType<typeof useAuth>;
