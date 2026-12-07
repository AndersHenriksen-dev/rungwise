import type { SupabaseClient } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import type { AuthOutcome } from "./supabase";

/** Where Google sends the browser back to: the app's own scheme, so the auth tab closes into the app. */
const CALLBACK_PATH = "auth-callback";

/**
 * Sign in with Google through Supabase: open Google's page in an in-app browser tab, where the person picks their
 * normal Google account, then trade the code it hands back for a session. No Google SDK and no signing-key fingerprint
 * to register, so the same build works with an upload key and with Play's app signing key.
 */
export async function signInWithGoogle(client: SupabaseClient): Promise<AuthOutcome | undefined> {
  const redirectTo = Linking.createURL(CALLBACK_PATH);
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) return { kind: "error", message: error.message };
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  // Closing the tab is a change of mind, not an error.
  if (result.type !== "success") return undefined;
  const { queryParams } = Linking.parse(result.url);
  const code = queryParams?.code;
  if (typeof code !== "string") {
    const reason = queryParams?.error_description;
    return { kind: "error", message: typeof reason === "string" ? reason : "Google sign-in did not finish." };
  }
  const exchanged = await client.auth.exchangeCodeForSession(code);
  if (exchanged.error) return { kind: "error", message: exchanged.error.message };
  return { kind: "signedIn", user: exchanged.data.user };
}
