import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AnswerOption, type OptionState, optionState, STATE_MARK } from "@/components/answer-option";
import type { Choice, ScenarioQuestion } from "@/screen-data/types";
import type { FormatProps } from "./format-props";

const CARD: Record<OptionState, string> = {
  idle: "border-2 border-line bg-surface",
  selected: "border-2 border-ink bg-sunken",
  right: "border-2 border-correct bg-correct-soft",
  wrong: "border-2 border-incorrect bg-incorrect-soft",
};

function correctIndex(choices: readonly Choice[]): number {
  return choices.findIndex((choice) => choice.correct);
}

/**
 * Which option wins, and why. The options are large cards; once one is picked, the reasons appear below it and I pick
 * one. Right only when both picks are right.
 */
export function Scenario({ question, checked, onDraft }: FormatProps<ScenarioQuestion>) {
  const [option, setOption] = useState<number | null>(null);
  const [reason, setReason] = useState<number | null>(null);

  const update = (nextOption: number | null, nextReason: number | null) => {
    setOption(nextOption);
    setReason(nextReason);
    onDraft(
      nextOption === null || nextReason === null
        ? null
        : { format: "scenario", option: nextOption, reason: nextReason },
    );
  };

  return (
    <View className="gap-3">
      {question.options.map((choice, index) => {
        const state = optionState(index, option, correctIndex(question.options), checked);
        return (
          <Pressable
            key={choice.text}
            accessibilityRole="button"
            accessibilityLabel={choice.text}
            accessibilityState={{ selected: option === index, disabled: checked }}
            disabled={checked}
            onPress={() => update(index, reason)}
            className={`min-h-16 flex-row items-center gap-3 rounded-xl px-4 py-4 ${CARD[state]}`}
          >
            <Text className="flex-1 text-lg font-bold text-ink">{choice.text}</Text>
            {STATE_MARK[state] === "" ? null : <Text className="text-lg font-bold text-ink">{STATE_MARK[state]}</Text>}
          </Pressable>
        );
      })}
      {option === null ? null : (
        <View className="gap-2.5">
          <Text className="mt-1 text-sm font-semibold text-muted">Why?</Text>
          {question.reasons.map((choice, index) => (
            <AnswerOption
              key={choice.text}
              label={choice.text}
              state={optionState(index, reason, correctIndex(question.reasons), checked)}
              disabled={checked}
              onPress={() => update(option, index)}
            />
          ))}
        </View>
      )}
    </View>
  );
}
