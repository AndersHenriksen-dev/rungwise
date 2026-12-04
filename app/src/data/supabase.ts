import "expo-sqlite/localStorage/install";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SupabaseSettings } from "./config";

/**
 * The Supabase client for sync and sign-in. The session is kept in expo-sqlite's localStorage, so a signed-in phone
 * stays signed in across restarts and offline.
 */
export function createSupabaseClient(settings: SupabaseSettings): SupabaseClient {
  return createClient(settings.url, settings.publishableKey, {
    auth: { storage: globalThis.localStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
}

/**
 * Sign in with my email and password. Sign-ups are off on the project, so this is the only way in.
 *
 * @returns An error message to show, or `undefined` when signed in.
 */
export async function signIn(client: SupabaseClient, email: string, password: string): Promise<string | undefined> {
  const { error } = await client.auth.signInWithPassword({ email, password });
  return error?.message;
}

/** Whether a session is stored, so sync can skip quietly when nobody is signed in. */
export async function isSignedIn(client: SupabaseClient): Promise<boolean> {
  const { data } = await client.auth.getSession();
  return data.session !== null;
}
