import { Redirect } from "expo-router";

/**
 * Where Google sign-in returns to (rungwise://auth-callback). The sign-in code reads the link itself; if the router
 * also opens it, this sends the app on to the front page instead of a missing-page screen.
 */
export default function AuthCallbackScreen() {
  return <Redirect href="/welcome" />;
}
