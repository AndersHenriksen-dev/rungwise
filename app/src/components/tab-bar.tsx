import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useColor } from "@/theme/theme";

/** Icon size in dp, about the height of `text-lg`. */
const ICON_SIZE = 22;

type IconName = "ladder" | "progress" | "recap" | "notes";

/**
 * The tab icons, drawn rather than taken from a font: a glyph such as "◔" is missing from some fonts and then shows as
 * a dot or a box. Strokes on a 24 unit grid.
 */
function TabIcon({ name, color }: { name: IconName; color: string }) {
  const stroke = {
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    fill: "none",
  } as const;
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24">
      {name === "ladder" ? <Path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10" {...stroke} /> : null}
      {name === "progress" ? (
        <>
          <Circle cx={12} cy={12} r={9} {...stroke} />
          <Path d="M12 3a9 9 0 0 1 9 9h-9z" fill={color} />
        </>
      ) : null}
      {name === "recap" ? <Path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4.5h-4.5" {...stroke} /> : null}
      {name === "notes" ? <Path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7" {...stroke} /> : null}
    </Svg>
  );
}

/** The label and icon of each tab, by route name. A route missing here is not shown in the bar. */
const TABS: Readonly<Record<string, { readonly label: string; readonly icon: IconName }>> = {
  index: { label: "Ladder", icon: "ladder" },
  progress: { label: "Progress", icon: "progress" },
  recap: { label: "Recap", icon: "recap" },
  notes: { label: "Notes", icon: "notes" },
};

/** The bottom bar: the ladder, the progress overview, the recap and the notes, in the app's own colours. */
export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const ink = useColor("ink");
  const muted = useColor("muted");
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
            className="min-h-14 flex-1 items-center justify-center gap-1 py-1.5"
          >
            <TabIcon name={tab.icon} color={focused ? ink : muted} />
            <Text className={`text-xs ${focused ? "font-bold text-ink" : "text-muted"}`}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
