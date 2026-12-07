import { Text, View } from "react-native";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/button";
import { Disclaimer } from "@/components/disclaimer";
import { WELCOME } from "./copy";

/** The ways in for someone not signed in yet. */
export type AccountActions = {
  readonly onGoogle: () => void;
  readonly onLogIn: () => void;
  readonly onCreateAccount: () => void;
};

function AccountButtons({ accounts }: { accounts: AccountActions }) {
  return (
    <>
      <Button label={WELCOME.google} variant="accent" onPress={accounts.onGoogle} />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Button label={WELCOME.logIn} variant="quiet" onPress={accounts.onLogIn} />
        </View>
        <View className="flex-1">
          <Button label={WELCOME.createAccount} variant="quiet" onPress={accounts.onCreateAccount} />
        </View>
      </View>
      <Text className="text-center text-sm text-muted">{WELCOME.accountNote}</Text>
    </>
  );
}

/**
 * The first thing the app shows: the logo, one line on what the app is, and the way in. Signed out, that is the sign-in
 * choices; signed in, or in the web demo, it is Get started.
 */
export function FrontPage({ onGetStarted, accounts }: { onGetStarted: () => void; accounts?: AccountActions }) {
  return (
    <View className="flex-1">
      <View className="flex-1 items-center justify-center gap-3">
        {/* Decorative here: the name right below it is the header a screen reader reads. */}
        <BrandMark size={128} decorative />
        <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
          {WELCOME.name}
        </Text>
        <Text className="text-center text-lg font-semibold text-ink">{WELCOME.tagline}</Text>
      </View>
      <View className="gap-3">
        {accounts ? (
          <AccountButtons accounts={accounts} />
        ) : (
          <Button label={WELCOME.getStarted} variant="accent" onPress={onGetStarted} />
        )}
        <Disclaimer />
      </View>
    </View>
  );
}
