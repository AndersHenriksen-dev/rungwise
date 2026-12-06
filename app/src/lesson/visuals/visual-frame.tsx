import { type ReactNode, useState } from "react";
import { Text, View } from "react-native";
import { type ColorName, useTheme } from "@/theme/theme";

/** Drawn before the first layout, and in tests, where layout never runs. Close to a phone's lesson column. */
const DEFAULT_WIDTH = 320;

/**
 * The theme's colours as raw hex, for SVG fills and strokes that cannot take a class name. `bar` is the fill for a
 * plain bar: the sunken colour in light mode, and the stronger line colour in dark mode, where sunken barely shows
 * against the card.
 */
export function useVisualColors(): (name: ColorName | "bar") => string {
  const { scheme, colors } = useTheme();
  return (name) => colors[name === "bar" ? (scheme === "dark" ? "line" : "sunken") : name];
}

/**
 * The card every lesson visual sits in: a sentence that says what the picture shows (when the visual has one), the picture at the card's
 * width, any sliders, then the caption. The sentence carries the finding, so the picture is never the only way to it.
 */
export function VisualFrame({
  label,
  summary,
  caption,
  children,
  controls,
}: {
  label: string;
  summary?: ReactNode;
  caption?: string | undefined;
  children: (width: number) => ReactNode;
  controls?: ReactNode;
}) {
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  return (
    <View className="gap-3 rounded-xl border border-line bg-surface p-4">
      {summary ? (
        <Text className="text-lg leading-6 text-ink" style={{ fontVariant: ["tabular-nums"] }}>
          {summary}
        </Text>
      ) : null}
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        onLayout={(event) => setWidth(Math.round(event.nativeEvent.layout.width))}
      >
        {children(width)}
      </View>
      {controls}
      {caption ? <Text className="text-sm text-muted">{caption}</Text> : null}
    </View>
  );
}
