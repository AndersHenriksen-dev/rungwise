import { type GestureResponderEvent, Pressable, Text } from "react-native";

type ButtonVariant = "primary" | "accent" | "correct" | "quiet";

const CONTAINER: Record<ButtonVariant, string> = {
  primary: "bg-ink",
  accent: "bg-accent",
  correct: "bg-correct",
  quiet: "border border-line bg-surface",
};

const LABEL: Record<ButtonVariant, string> = {
  primary: "text-inverse",
  accent: "text-on-accent",
  correct: "text-inverse",
  quiet: "text-ink",
};

/** The app's one button: a full-width, 56 dp tall target. Disabled buttons stay visible but greyed. */
export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  accessibilityLabel,
}: {
  label: string;
  /** Gets the press, for a caller that needs to know where the finger landed. */
  onPress: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-14 items-center justify-center rounded-lg px-4 ${disabled ? "bg-line" : CONTAINER[variant]}`}
    >
      <Text className={`text-lg font-bold ${disabled ? "text-muted" : LABEL[variant]}`}>{label}</Text>
    </Pressable>
  );
}
