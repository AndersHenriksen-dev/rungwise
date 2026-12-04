import { Text, View } from "react-native";

/** A small rounded label for a number at a glance, such as the streak or the rank. */
export function Pill({ label }: { label: string }) {
  return (
    <View className="rounded-full border border-line bg-surface px-3 py-1.5">
      <Text className="text-sm font-semibold text-ink">{label}</Text>
    </View>
  );
}
