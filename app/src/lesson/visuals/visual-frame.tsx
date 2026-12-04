import { type ReactNode, useEffect, useRef, useState } from "react";
import { type GestureResponderEvent, Text, useColorScheme, View } from "react-native";
import { type ColorName, color } from "@/theme/theme";
import { useScrollLock } from "./scroll-lock";

/** Drawn before the first layout, and in tests, where layout never runs. Close to a phone's lesson column. */
const DEFAULT_WIDTH = 320;
const THUMB = 28;

/**
 * The theme's colours as raw hex, for SVG fills and strokes that cannot take a class name. `bar` is the fill for a
 * plain bar: the sunken colour in light mode, and the stronger line colour in dark mode, where sunken barely shows
 * against the card.
 */
export function useVisualColors(): (name: ColorName | "bar") => string {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  return (name) => color(scheme, name === "bar" ? (scheme === "dark" ? "line" : "sunken") : name);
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

/**
 * A slider drawn with plain views, since React Native has none built in. Dragging works on Android and the web; a
 * screen reader moves it a step at a time through the adjustable role.
 */
export function Slider({
  label,
  min,
  max,
  step,
  value,
  display,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const trackLeft = useRef(0);
  const lockScroll = useScrollLock();
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round((next - min) / step) * step + min));
  // The thumb's centre travels THUMB / 2 in from each end, so the finger and the thumb stay together.
  const fromPage = (pageX: number) =>
    clamp(min + ((pageX - trackLeft.current - THUMB / 2) / Math.max(1, width - THUMB)) * (max - min));
  // A slider that unmounts mid-drag gets no release, so it hands scrolling back here.
  useEffect(() => () => lockScroll(false), [lockScroll]);
  // Returning true blocks the native responder: on Android that stops the ScrollView from claiming the touch natively
  // before the scroll lock below reaches it.
  const grant = (event: GestureResponderEvent): boolean => {
    lockScroll(true);
    trackLeft.current = event.nativeEvent.pageX - event.nativeEvent.locationX;
    onChange(fromPage(event.nativeEvent.pageX));
    return true;
  };
  const fraction = (value - min) / (max - min);
  return (
    <View className="flex-row items-center gap-3">
      <Text className="w-12 text-sm text-muted">{label}</Text>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value, text: display }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onChange(clamp(value + (event.nativeEvent.actionName === "increment" ? step : -step)))
        }
        className="h-12 flex-1 justify-center"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={grant}
        onResponderMove={(event) => onChange(fromPage(event.nativeEvent.pageX))}
        onResponderRelease={() => lockScroll(false)}
        onResponderTerminate={() => lockScroll(false)}
      >
        <View pointerEvents="none" className="h-2 rounded-full bg-sunken" />
        <View
          pointerEvents="none"
          className="absolute rounded-full border-[3px] border-surface bg-accent"
          style={{ width: THUMB, height: THUMB, left: fraction * Math.max(0, width - THUMB) }}
        />
      </View>
      <Text className="w-14 text-right text-base font-bold text-ink" style={{ fontVariant: ["tabular-nums"] }}>
        {display}
      </Text>
    </View>
  );
}
