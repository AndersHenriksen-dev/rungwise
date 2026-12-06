import { useEffect, useRef, useState } from "react";
import { type GestureResponderEvent, Text, View } from "react-native";
import { useScrollLock } from "./scroll-lock";

/** The thumb's diameter in dp. */
const THUMB = 28;

/**
 * A slider drawn with plain views, since React Native has none built in and a native one would need a new phone build.
 * Dragging works on Android and the web; a screen reader moves it a step at a time through the adjustable role.
 * `onChange` follows the finger; `onCommit` gets the settled value once, when the finger lifts or a screen reader step
 * lands, for work too heavy to repeat on every move.
 */
export function Slider({
  label,
  min,
  max,
  step,
  value,
  display,
  onChange,
  onCommit,
  disabled = false,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  onChange: (value: number) => void;
  onCommit?: (value: number) => void;
  disabled?: boolean;
}) {
  const [width, setWidth] = useState(0);
  const trackLeft = useRef(0);
  // The finger's latest value lives in a ref, since the redraw that onChange starts may not have happened by release.
  // While dragging, a redraw that still carries an older value must not overwrite it.
  const latest = useRef(value);
  const startValue = useRef(value);
  const dragging = useRef(false);
  if (!dragging.current) latest.current = value;
  const lockScroll = useScrollLock();
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round((next - min) / step) * step + min));
  // The thumb's centre travels THUMB / 2 in from each end, so the finger and the thumb stay together.
  const fromPage = (pageX: number) =>
    clamp(min + ((pageX - trackLeft.current - THUMB / 2) / Math.max(1, width - THUMB)) * (max - min));
  const move = (next: number) => {
    latest.current = next;
    onChange(next);
  };
  // A cancelled touch (another view or the system took it) and a tap that changed nothing commit nothing.
  const end = (committed: boolean) => {
    dragging.current = false;
    lockScroll(false);
    if (committed && latest.current !== startValue.current) onCommit?.(latest.current);
  };
  // A slider that unmounts mid-drag gets no release, so it hands scrolling back here.
  useEffect(() => () => lockScroll(false), [lockScroll]);
  // Returning true blocks the native responder: on Android that stops the ScrollView from claiming the touch natively
  // before the scroll lock below reaches it.
  const grant = (event: GestureResponderEvent): boolean => {
    lockScroll(true);
    dragging.current = true;
    startValue.current = value;
    trackLeft.current = event.nativeEvent.pageX - event.nativeEvent.locationX;
    move(fromPage(event.nativeEvent.pageX));
    return true;
  };
  const fraction = (value - min) / (max - min);
  return (
    <View className={`flex-row items-center gap-3 ${disabled ? "opacity-40" : ""}`}>
      <Text className="min-w-12 text-sm text-muted">{label}</Text>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        accessibilityValue={{ min, max, now: value, text: display }}
        accessibilityActions={disabled ? [] : [{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          if (disabled) return;
          const next = clamp(value + (event.nativeEvent.actionName === "increment" ? step : -step));
          if (next === value) return;
          move(next);
          onCommit?.(next);
        }}
        className="h-12 flex-1 justify-center"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => !disabled}
        onMoveShouldSetResponder={() => !disabled}
        onResponderTerminationRequest={() => false}
        onResponderGrant={grant}
        onResponderMove={(event) => move(fromPage(event.nativeEvent.pageX))}
        onResponderRelease={() => end(true)}
        onResponderTerminate={() => end(false)}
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
