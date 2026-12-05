import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, Text, View } from "react-native";

/** The label and glyph of each tab, by route name. A route missing here is not shown in the bar. */
const TABS: Readonly<Record<string, { readonly label: string; readonly glyph: string }>> = {
  index: { label: "Ladder", glyph: "☰" },
  progress: { label: "Progress", glyph: "◔" },
  recap: { label: "Recap", glyph: "↻" },
};

/** The bottom bar: the ladder, the progress overview and the recap, in the app's own colours. */
export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row border-t border-line bg-surface"
      style={{ paddingBottom: insets.bottom }}
    >
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (tab === undefined) return null;
        const focused = state.index === index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: focused }}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
            className="min-h-14 flex-1 items-center justify-center gap-0.5 py-1.5"
          >
            <Text className={`text-lg ${focused ? "text-ink" : "text-muted"}`}>{tab.glyph}</Text>
            <Text className={`text-xs ${focused ? "font-bold text-ink" : "text-muted"}`}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
