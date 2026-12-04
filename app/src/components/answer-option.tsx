import { Pressable, Text, View } from "react-native";

/** How an option looks: before checking it is idle or selected, after checking it is right, wrong or idle. */
export type OptionState = "idle" | "selected" | "right" | "wrong";

const CONTAINER: Record<OptionState, string> = {
  idle: "border border-line bg-surface",
  selected: "border-2 border-ink bg-sunken",
  right: "border-2 border-correct bg-correct",
  wrong: "border-2 border-incorrect bg-incorrect-soft",
};

/** Marks beside a checked option, so right and wrong never rest on red and green alone. */
export const STATE_MARK: Record<OptionState, string> = { idle: "", selected: "", right: "✓", wrong: "✗" };

const LABEL: Record<OptionState, string> = {
  idle: "text-ink",
  selected: "text-ink",
  right: "text-inverse",
  wrong: "text-on-incorrect-soft",
};

/** One tappable answer row, at least 56 dp tall. Used by multiple choice, ordering and spot the error. */
export function AnswerOption({
  label,
  state,
  onPress,
  disabled = false,
  accessibilityHint,
}: {
  label: string;
  state: OptionState;
  onPress: () => void;
  disabled?: boolean;
  accessibilityHint?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected: state === "selected", disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-14 justify-center rounded-lg px-4 py-3 ${CONTAINER[state]}`}
    >
      <View className="flex-row items-center gap-3">
        <Text className={`flex-1 text-base font-medium ${LABEL[state]}`}>{label}</Text>
        {STATE_MARK[state] === "" ? null : (
          <Text
            accessibilityLabel={state === "right" ? "correct" : "incorrect"}
            className={`text-lg font-bold ${LABEL[state]}`}
          >
            {STATE_MARK[state]}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

/**
 * The state of option `index` given what is picked and whether the answer has been checked. After checking, the
 * correct option is always shown as right, and a wrong pick as wrong.
 */
export function optionState(index: number, picked: number | null, correct: number, checked: boolean): OptionState {
  if (checked && index === correct) return "right";
  if (checked && index === picked) return "wrong";
  if (!checked && index === picked) return "selected";
  return "idle";
}
