import { Platform } from "react-native";

/**
 * Whether the app runs as the public demo: the web build always does, and a native build can opt in with
 * `EXPO_PUBLIC_DEMO=true`. Demo mode shows sample progress, never signs in and never syncs (SPEC section 4).
 */
export function isDemoMode(): boolean {
  return Platform.OS === "web" || process.env.EXPO_PUBLIC_DEMO === "true";
}

/** Where Supabase lives. Both values are public by design; row-level security, not secrecy, guards the data. */
export type SupabaseSettings = { readonly url: string; readonly publishableKey: string };

/** The Supabase settings from the build's environment, or `undefined` when they are not set (sync stays off). */
export function supabaseSettings(): SupabaseSettings | undefined {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return undefined;
  return { url, publishableKey };
}

/**
 * Whether this is a QA build for the automated web walk (`EXPO_PUBLIC_QA=true`): each question then carries its answer
 * key in a hidden element, and the demo starts with no sample answers. Never set for a build anyone learns from.
 */
export function isQaBuild(): boolean {
  return process.env.EXPO_PUBLIC_QA === "true";
}

/**
 * Whether the app asks for an account before the path: a phone build with Supabase settings. The web demo has no
 * accounts, and a build without settings has nothing to sign in to, so asking would lock everyone out.
 */
export function accountsRequired(): boolean {
  return !isDemoMode() && supabaseSettings() !== undefined;
}
