import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { Screen } from "@/components/screen";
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

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { unlockAll, scheme, hue } = usePreferences();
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
      <ScrollView className="mt-4 flex-1" contentContainerClassName="gap-3 pb-6">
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
        </Card>
      </ScrollView>
    </Screen>
  );
}
