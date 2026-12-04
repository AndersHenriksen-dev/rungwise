import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ProgressBar } from "@/components/progress-bar";
import type { Answer, Question } from "@/screen-data/types";
import { QuestionCard } from "./question-card";

/** The tally a session hands back when the last question is answered. */
export type SessionResult = { readonly correct: number; readonly total: number };

/**
 * A run of questions with a progress bar and a close button. Records every answer through `onAnswer`, then calls
 * `onFinish` with the tally.
 */
export function QuestionSession({
  questions,
  topic,
  onAnswer,
  onFinish,
  onClose,
}: {
  questions: readonly Question[];
  topic: string;
  onAnswer: (question: Question, answer: Answer, correct: boolean) => void;
  onFinish: (result: SessionResult) => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const question = questions[index];
  if (question === undefined) return null;

  return (
    <View className="flex-1">
      <View className="flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to the path"
          onPress={onClose}
          className="h-12 w-12 items-center justify-center rounded-md border border-line bg-surface"
        >
          <Text className="text-xl font-bold text-ink">‹</Text>
        </Pressable>
        <ProgressBar value={index / questions.length} label={`Question ${index + 1} of ${questions.length}`} />
        <Text className="text-sm font-semibold text-ink">
          {index + 1} / {questions.length}
        </Text>
      </View>
      <QuestionCard
        // Keyed by position: a sitting can repeat a question, and each turn needs a fresh card.
        key={index}
        question={question}
        topic={topic}
        onAnswered={(answer, correct) => {
          onAnswer(question, answer, correct);
          const tally = correctCount + (correct ? 1 : 0);
          setCorrectCount(tally);
          if (index + 1 >= questions.length) onFinish({ correct: tally, total: questions.length });
          else setIndex(index + 1);
        }}
      />
    </View>
  );
}
