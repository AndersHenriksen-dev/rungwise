import { Pressable, Text, View } from "react-native";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"] as const;
type PadKey = (typeof KEYS)[number];

/** Longest entry the pad accepts, so the display never wraps. */
export const MAX_ENTRY_LENGTH = 10;

/** The entry after one key press. Keeps at most one decimal point and no leading zeros. */
export function applyKey(entry: string, key: PadKey): string {
  if (key === "delete") return entry.slice(0, -1);
  if (entry.length >= MAX_ENTRY_LENGTH) return entry;
  if (key === ".") return entry.includes(".") ? entry : `${entry === "" ? "0" : entry}.`;
  if (entry === "0") return key;
  return entry + key;
}

/** A 3 by 4 number pad with 56 dp keys, for typing numeric answers with one thumb. */
export function NumberPad({
  entry,
  onChange,
  disabled = false,
}: {
  entry: string;
  onChange: (entry: string) => void;
  disabled?: boolean;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {KEYS.map((key) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={key === "delete" ? "Delete digit" : key === "." ? "Decimal point" : key}
          disabled={disabled}
          onPress={() => onChange(applyKey(entry, key))}
          className="h-14 grow basis-[30%] items-center justify-center rounded-lg border border-line bg-surface"
        >
          <Text className="text-xl font-bold text-ink">{key === "delete" ? "⌫" : key}</Text>
        </Pressable>
      ))}
    </View>
  );
}
