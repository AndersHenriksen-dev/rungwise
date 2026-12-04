import { useState } from "react";
import { View } from "react-native";
import { AnswerOption, optionState } from "@/components/answer-option";
import type { MultipleChoiceQuestion } from "@/screen-data/types";
import type { FormatProps } from "./format-props";

/** Multiple choice: one tap picks an option, another tap picks a different one. */
export function MultipleChoice({ question, checked, onDraft }: FormatProps<MultipleChoiceQuestion>) {
  const [picked, setPicked] = useState<number | null>(null);
  const correct = question.options.findIndex((option) => option.correct);
  return (
    <View className="gap-2.5">
      {question.options.map((option, index) => (
        <AnswerOption
          key={option.text}
          label={option.text}
          state={optionState(index, picked, correct, checked)}
          disabled={checked}
          onPress={() => {
            setPicked(index);
            onDraft({ format: "multipleChoice", index });
          }}
        />
      ))}
    </View>
  );
}
