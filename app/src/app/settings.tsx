import { useRouter } from "expo-router";
import { Pressable, Switch, Text, useColorScheme, View } from "react-native";
import { Screen } from "@/components/screen";
import { updatePreferences, usePreferences } from "@/settings/preferences";
import { color } from "@/theme/theme";

export default function SettingsScreen() {
  const router = useRouter();
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const { unlockAll } = usePreferences();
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
      <View className="mt-4 flex-row items-center gap-3 rounded-xl border border-line bg-surface p-4">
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
          trackColor={{ true: color(scheme, "accent") }}
        />
      </View>
    </Screen>
  );
}
