import { useState } from "react";
import { View } from "react-native";
import { AnswerOption, optionState } from "@/components/answer-option";
import type { SpotTheErrorQuestion } from "@/screen-data/types";
import type { FormatProps } from "./format-props";

/** Spot the error: the worked example's lines are the options, and I tap the wrong one. */
export function SpotTheError({ question, checked, onDraft }: FormatProps<SpotTheErrorQuestion>) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <View className="gap-2.5">
      {question.lines.map((line, index) => (
        <AnswerOption
          key={line}
          label={line}
          state={optionState(index, picked, question.errorLine, checked)}
          disabled={checked}
          accessibilityHint="Marks this line as the wrong one"
          onPress={() => {
            setPicked(index);
            onDraft({ format: "spotTheError", index });
          }}
        />
      ))}
    </View>
  );
}
