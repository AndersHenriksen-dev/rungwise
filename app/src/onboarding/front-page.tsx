import { Text, View } from "react-native";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/button";
import { WELCOME } from "./copy";

/** What the account buttons do once accounts open. Leave it out and both buttons stay greyed with a note. */
export type AccountActions = { readonly onCreateAccount: () => void; readonly onLogIn: () => void };

/** The first thing a fresh install shows: the logo, one line on what the app is, and the ways in. */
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
        <Button label={WELCOME.getStarted} variant="accent" onPress={onGetStarted} />
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button
              label={WELCOME.createAccount}
              variant="quiet"
              disabled={accounts === undefined}
              onPress={() => accounts?.onCreateAccount()}
            />
          </View>
          <View className="flex-1">
            <Button
              label={WELCOME.logIn}
              variant="quiet"
              disabled={accounts === undefined}
              onPress={() => accounts?.onLogIn()}
            />
          </View>
        </View>
        {accounts === undefined ? <Text className="text-center text-sm text-muted">{WELCOME.accountsSoon}</Text> : null}
      </View>
    </View>
  );
}
