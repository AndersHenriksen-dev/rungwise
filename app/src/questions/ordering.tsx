import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { AnswerOption } from "@/components/answer-option";
import type { OrderingQuestion } from "@/screen-data/types";
import type { FormatProps } from "./format-props";
import { shuffleStable } from "./shuffle";

/**
 * Ordering without dragging: tap the steps in the order they happen. A placed step can be tapped again to take it
 * back. Dragging is hard to do with one thumb on a moving train. A wrong order is followed by the right one, since
 * the marks alone only say which places were wrong.
 */
export function Ordering({ question, checked, onDraft }: FormatProps<OrderingQuestion>) {
  const pool = useMemo(() => shuffleStable(question.steps, question.id), [question]);
  const [placed, setPlaced] = useState<string[]>([]);

  const update = (next: string[]) => {
    setPlaced(next);
    onDraft(next.length === question.steps.length ? { format: "ordering", order: next } : null);
  };

  return (
    <View className="gap-2.5">
      {placed.map((step, index) => {
        const right = question.steps[index] === step;
        return (
          <AnswerOption
            key={step}
            label={`${index + 1}. ${step}`}
            state={checked ? (right ? "right" : "wrong") : "selected"}
            disabled={checked}
            accessibilityHint="Takes this step back out"
            onPress={() => update(placed.filter((s) => s !== step))}
          />
        );
      })}
      {checked && placed.some((step, index) => question.steps[index] !== step) ? (
        <Text className="mt-1 text-sm text-ink">
          <Text className="font-bold">Right order: </Text>
          {question.steps.join(", ")}
        </Text>
      ) : null}
      {placed.length < pool.length ? (
        <Text className="mt-1 text-sm text-muted">Tap the step that comes next</Text>
      ) : null}
      {pool
        .filter((step) => !placed.includes(step))
        .map((step) => (
          <AnswerOption
            key={step}
            label={step}
            state="idle"
            disabled={checked}
            onPress={() => update([...placed, step])}
          />
        ))}
    </View>
  );
}
