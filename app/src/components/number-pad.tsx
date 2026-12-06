import { Pressable, Text, View } from "react-native";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"] as const;
/** A key on the pad, or `sign`, the key beside the display that turns the entry negative and back. */
export type PadKey = (typeof KEYS)[number] | "sign";

/** Longest entry the pad accepts, not counting a minus sign, so the display never wraps. */
export const MAX_ENTRY_LENGTH = 10;

function applyDigitKey(digits: string, key: Exclude<PadKey, "sign">): string {
  if (key === "delete") return digits.slice(0, -1);
  if (digits.length >= MAX_ENTRY_LENGTH) return digits;
  if (key === ".") return digits.includes(".") ? digits : `${digits === "" ? "0" : digits}.`;
  if (digits === "0") return key;
  return digits + key;
}

/**
 * The entry after one key press. Keeps at most one decimal point and no leading zeros. `sign` adds or removes a
 * leading minus, so losses and negative rates can be typed; the other keys work on the digits after it.
 */
export function applyKey(entry: string, key: PadKey): string {
  const negative = entry.startsWith("-");
  if (key === "sign") return negative ? entry.slice(1) : `-${entry}`;
  const digits = applyDigitKey(negative ? entry.slice(1) : entry, key);
  return negative ? `-${digits}` : digits;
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
