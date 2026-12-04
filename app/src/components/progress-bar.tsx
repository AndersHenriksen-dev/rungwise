import { View } from "react-native";

/** A thin bar showing how far through a session I am. `value` is clamped to 0 to 1. */
export function ProgressBar({ value, label }: { value: number; label: string }) {
  const clamped = Math.min(1, Math.max(0, value));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      className="h-2 flex-1 overflow-hidden rounded-full bg-line"
    >
      <View className="h-2 bg-ink" style={{ width: `${clamped * 100}%` }} />
    </View>
  );
}
