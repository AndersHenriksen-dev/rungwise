import { Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { usePreferences } from "@/settings/preferences";
import { themeFor } from "@/theme/theme";

/**
 * Rising bars for Finance on the accent; a small node graph for AI on ink; staggered plan bars for Management on ink,
 * the last one in the accent as the task that matters most. Always the light palette, so the marks look
 * the same in both themes, in my primary hue.
 */
function useLogoColors() {
  const { colors } = themeFor("light", usePreferences().hue);
  return { ACCENT: colors.accent, ON_ACCENT: colors["on-accent"], INK: colors.ink, GROUND: colors.ground };
}

function Glyph({ topicId }: { topicId: string }) {
  const { ACCENT, ON_ACCENT, GROUND } = useLogoColors();
  if (topicId === "finance") {
    return (
      <Svg
        width={24}
        height={24}
        viewBox="0 0 24 24"
        fill="none"
        stroke={ON_ACCENT}
        strokeWidth={2.2}
        strokeLinecap="round"
      >
        <Path d="M5 19V13M10 19V9M15 19V11M20 19V5" />
      </Svg>
    );
  }
  if (topicId === "ai") {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={GROUND} strokeWidth={2} strokeLinecap="round">
        <Circle cx={6} cy={7} r={2.4} />
        <Circle cx={18} cy={7} r={2.4} />
        <Circle cx={12} cy={17.5} r={2.4} />
        <Path d="M8.2 8.3l2.6 7M15.8 8.3l-2.6 7M8.4 7h7.2" />
      </Svg>
    );
  }
  if (topicId === "management") {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" strokeWidth={3} strokeLinecap="round">
        <Path d="M4 6h9M8 12h8" stroke={GROUND} />
        <Path d="M12 18h8" stroke={ACCENT} />
      </Svg>
    );
  }
  return <Text className="text-lg font-bold text-inverse">{topicId.charAt(0).toUpperCase()}</Text>;
}

/** A topic's mark, a 40 px tile: what shows top left as the current topic, and beside each topic in the drawer. */
export function TopicLogo({ topicId }: { topicId: string }) {
  const { ACCENT, INK } = useLogoColors();
  return (
    <View
      className="h-10 w-10 items-center justify-center rounded-md"
      style={{ backgroundColor: topicId === "finance" ? ACCENT : INK }}
    >
      <Glyph topicId={topicId} />
    </View>
  );
}
