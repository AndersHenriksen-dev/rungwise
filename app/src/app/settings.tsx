import { useRouter } from "expo-router";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { AccountCard } from "@/account/account-card";
import { playChime } from "@/components/celebrate";
import { DISCLAIMER } from "@/components/disclaimer";
import { Screen } from "@/components/screen";
import { ScrollLockContext } from "@/components/scroll-lock";
import { Slider } from "@/components/slider";
import { useAccount, useAuth } from "@/data";
import { updatePreferences, usePreferences } from "@/settings/preferences";
import { DEFAULT_HUE } from "@/theme/palette";
import { themeFor, useTheme } from "@/theme/theme";

const SCHEMES = [
  { key: "system", label: "System" },
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
] as const;

/** Twelve hues around the colour wheel, 30 degrees apart, starting at the default. */
const HUES = Array.from({ length: 12 }, (_, index) => (DEFAULT_HUE + index * 30) % 360);

function Card({ children }: { children: ReactNode }) {
  return <View className="gap-3 rounded-xl border border-line bg-surface p-4">{children}</View>;
}

/**
 * Sound on or off, and the chime's volume. The slider moves a local value while dragged and saves once the finger
 * lifts, so a drag does not redraw every screen that reads the settings; the chime then plays at the new level.
 */
function SoundCard() {
  const theme = useTheme();
  const { soundOn, volume } = usePreferences();
  const [dragged, setDragged] = useState<number | null>(null);
  const shown = dragged ?? volume;
  return (
    <Card>
      <View className="flex-row items-center gap-3">
        <View className="flex-1 gap-1">
          <Text className="text-base font-semibold text-ink">Sound</Text>
          <Text className="text-sm text-muted">
            The chime when you finish a rung. It stays quiet when the phone is on silent.
          </Text>
        </View>
        <Switch
          accessibilityLabel="Sound"
          value={soundOn}
          onValueChange={(value) => updatePreferences({ soundOn: value })}
          trackColor={{ false: theme.colors.line, true: theme.colors.accent }}
          thumbColor={theme.colors.ink}
        />
      </View>
      <Slider
        label="Volume"
        min={0}
        max={100}
        step={1}
        value={shown}
        display={`${shown}`}
        disabled={!soundOn}
        onChange={setDragged}
        onCommit={(value) => {
          setDragged(null);
          updatePreferences({ volume: value });
          playChime();
        }}
      />
    </Card>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { unlockAll, unlockAllNotes, scheme, hue, vibrationOn } = usePreferences();
  const account = useAccount();
  const auth = useAuth();
  // The volume slider turns scrolling off while it is dragged, so a sideways drag is never taken over by the scroll.
  const [scrollLocked, setScrollLocked] = useState(false);
  return (
    <Screen>
      <View className="flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          className="h-12 w-12 items-center justify-center rounded-md border border-line bg-surface"
        >
          <Text className="text-xl font-bold text-ink">‹</Text>
        </Pressable>
        <Text accessibilityRole="header" className="text-xl font-bold text-ink">
          Settings
        </Text>
      </View>
      <ScrollView className="mt-4 flex-1" contentContainerClassName="gap-3 pb-6" scrollEnabled={!scrollLocked}>
        <Card>
          <Text className="text-base font-semibold text-ink">Appearance</Text>
          <View accessibilityRole="radiogroup" className="flex-row gap-2">
            {SCHEMES.map((option) => {
              const selected = option.key === scheme;
              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => updatePreferences({ scheme: option.key })}
                  className={`min-h-12 flex-1 items-center justify-center rounded-md border ${selected ? "border-accent bg-accent" : "border-line bg-ground"}`}
                >
                  <Text className={`text-base font-semibold ${selected ? "text-on-accent" : "text-ink"}`}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>
        <Card>
          <Text className="text-base font-semibold text-ink">Primary colour</Text>
          <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-3">
            {HUES.map((option) => {
              const selected = option === hue;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityLabel={`Hue ${option} degrees`}
                  accessibilityState={{ selected }}
                  onPress={() => updatePreferences({ hue: option })}
                  className={`h-12 w-12 rounded-full border-4 ${selected ? "border-ink" : "border-transparent"}`}
                  style={{ backgroundColor: themeFor(theme.scheme, option).colors.accent }}
                />
              );
            })}
          </View>
        </Card>
        <Card>
          <View className="flex-row items-center gap-3">
            <View className="flex-1 gap-1">
              <Text className="text-base font-semibold text-ink">Unlock all lessons</Text>
              <Text className="text-sm text-muted">
                Open every lesson without its prerequisites. Progress and mastery still count as usual.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Unlock all lessons"
              value={unlockAll}
              onValueChange={(value) => updatePreferences({ unlockAll: value })}
              trackColor={{ false: theme.colors.line, true: theme.colors.accent }}
              thumbColor={theme.colors.ink}
            />
          </View>
          <View className="ml-4 flex-row items-center gap-3 border-l-2 border-line pl-3">
            <View className="flex-1 gap-1">
              <Text className="text-base font-semibold text-ink">Unlock all notes</Text>
              <Text className="text-sm text-muted">
                Show every card in the Notes tab, not only those of rungs you have studied.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Unlock all notes"
              value={unlockAllNotes}
              onValueChange={(value) => updatePreferences({ unlockAllNotes: value })}
              trackColor={{ false: theme.colors.line, true: theme.colors.accent }}
              thumbColor={theme.colors.ink}
            />
          </View>
        </Card>
        <ScrollLockContext.Provider value={setScrollLocked}>
          <SoundCard />
        </ScrollLockContext.Provider>
        <Card>
          <View className="flex-row items-center gap-3">
            <View className="flex-1 gap-1">
              <Text className="text-base font-semibold text-ink">Vibration</Text>
              <Text className="text-sm text-muted">
                The buzz when you check an answer and the taps when you finish a rung.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Vibration"
              value={vibrationOn}
              onValueChange={(value) => updatePreferences({ vibrationOn: value })}
              trackColor={{ false: theme.colors.line, true: theme.colors.accent }}
              thumbColor={theme.colors.ink}
            />
          </View>
        </Card>
        {account ? <AccountCard account={account} auth={auth} onGone={() => router.replace("/welcome")} /> : null}
        <Card>
          <Text className="text-base font-semibold text-ink">About</Text>
          <Text className="text-sm text-muted">{DISCLAIMER}</Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/privacy")}
            className="min-h-12 justify-center"
          >
            <Text className="text-base font-semibold text-accent">Privacy policy</Text>
          </Pressable>
        </Card>
      </ScrollView>
    </Screen>
  );
}
