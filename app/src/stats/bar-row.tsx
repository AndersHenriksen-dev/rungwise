import { Text, View } from "react-native";

/** One labelled horizontal bar. `share` is 0 to 1 of the track; `value` is the text shown at the end. */
export function BarRow({ label, share, value }: { label: string; share: number; value: string }) {
  const width = `${Math.round(Math.min(1, Math.max(0, share)) * 100)}%` as const;
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} className="flex-row items-center gap-3">
      <Text className="w-28 text-sm text-ink">{label}</Text>
      <View className="h-3 flex-1 overflow-hidden rounded-full bg-line">
        <View className="h-3 rounded-full bg-ink" style={{ width }} />
      </View>
      <Text className="w-12 text-right text-sm font-semibold text-ink">{value}</Text>
    </View>
  );
}
