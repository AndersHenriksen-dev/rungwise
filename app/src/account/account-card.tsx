import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/button";
import type { Account, AuthActions } from "@/data";

/** What the card is asking, if anything, before it acts. */
type Pending = "none" | "signOutUnsynced" | "delete";

/**
 * The signed-in email, Sign out and Delete account. Sign out first pushes waiting answers and asks again if some could
 * not be sent; deleting always asks once, since it cannot be undone. `onGone` runs after either, to leave Settings.
 */
export function AccountCard({ account, auth, onGone }: { account: Account; auth: AuthActions; onGone: () => void }) {
  const [pending, setPending] = useState<Pending>("none");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const signOut = async (force: boolean) => {
    setBusy(true);
    setError(undefined);
    if (!force && (await auth.pendingAfterSync())) {
      setBusy(false);
      setPending("signOutUnsynced");
      return;
    }
    await auth.signOut();
    onGone();
  };
  const remove = async () => {
    setBusy(true);
    setError(undefined);
    const message = await auth.deleteAccount();
    setBusy(false);
    if (message) setError(message);
    else onGone();
  };

  return (
    <View className="gap-3 rounded-xl border border-line bg-surface p-4">
      <View className="gap-1">
        <Text className="text-base font-semibold text-ink">Account</Text>
        <Text className="text-sm text-muted">Signed in as {account.email || "your Google account"}.</Text>
      </View>
      {pending === "none" ? (
        <>
          <Button label="Sign out" variant="quiet" disabled={busy} onPress={() => void signOut(false)} />
          <Button label="Delete account" variant="quiet" disabled={busy} onPress={() => setPending("delete")} />
        </>
      ) : null}
      {pending === "signOutUnsynced" ? (
        <>
          <Text className="text-sm text-ink">
            Some answers have not reached the server yet, so signing out now loses them. Connect to the internet and try
            again to keep them.
          </Text>
          <Button label="Sign out anyway" variant="primary" disabled={busy} onPress={() => void signOut(true)} />
          <Button label="Cancel" variant="quiet" disabled={busy} onPress={() => setPending("none")} />
        </>
      ) : null}
      {pending === "delete" ? (
        <>
          <Text className="text-sm text-ink">
            This deletes your account and all your progress from the server and this phone. It cannot be undone.
          </Text>
          <Button label="Delete for good" variant="primary" disabled={busy} onPress={() => void remove()} />
          <Button label="Cancel" variant="quiet" disabled={busy} onPress={() => setPending("none")} />
        </>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" className="text-sm text-ink">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
