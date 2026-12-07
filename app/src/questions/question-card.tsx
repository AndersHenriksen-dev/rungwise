import * as Haptics from "expo-haptics";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Button } from "@/components/button";
import { buzz } from "@/components/celebrate";
// From the module itself, not `@/data`, which screen tests replace with a mock.
import { isQaBuild } from "@/data/config";
import type { Answer, DepthLevel, Question } from "@/screen-data/types";
import { answerKey } from "./answer-key";
import { gradeAnswer } from "./grade";
import { MultipleChoice } from "./multiple-choice";
import { Numeric } from "./numeric";
import { Ordering } from "./ordering";
import { Scenario } from "./scenario";
import { SpotTheError } from "./spot-the-error";

const DEPTH_LABEL: Record<DepthLevel, string> = {
  remember: "Remember",
  understand: "Understand",
  apply: "Apply",
  analyse: "Analyse",
  evaluate: "Evaluate",
};

function FormatInput({
  question,
  checked,
  onDraft,
}: {
  question: Question;
  checked: boolean;
  onDraft: (answer: Answer | null) => void;
}) {
  switch (question.format) {
    case "multipleChoice":
      return <MultipleChoice question={question} checked={checked} onDraft={onDraft} />;
    case "numeric":
      return <Numeric question={question} checked={checked} onDraft={onDraft} />;
    case "ordering":
      return <Ordering question={question} checked={checked} onDraft={onDraft} />;
    case "spotTheError":
      return <SpotTheError question={question} checked={checked} onDraft={onDraft} />;
    case "scenario":
      return <Scenario question={question} checked={checked} onDraft={onDraft} />;
  }
}

/** The answer key in a hidden element, for the automated web walk. Rendered only in QA builds. */
function QaAnswerKey({ question }: { question: Question }) {
  if (!isQaBuild()) return null;
  return (
    <Text testID="qa-answer-key" style={{ display: "none" }}>
      {JSON.stringify({ id: question.id, ...answerKey(question) })}
    </Text>
  );
}

function Feedback({ correct, explanation }: { correct: boolean; explanation: string }) {
  return (
    <View
      accessibilityLiveRegion="polite"
      className={`mt-3 rounded-md px-3.5 py-3 ${correct ? "bg-correct-soft" : "bg-incorrect-soft"}`}
    >
      <Text className={`text-sm ${correct ? "text-on-correct-soft" : "text-on-incorrect-soft"}`}>
        <Text className="font-bold">{correct ? "Right. " : "Not quite. "}</Text>
        {explanation}
      </Text>
    </View>
  );
}

/**
 * One question from prompt to feedback. The prompt sits at the top and the answer controls at the bottom, in thumb
 * reach. Check grades the answer and buzzes; Continue hands the result up. Give it a new `key` for each turn so its
 * state resets between questions.
 */
export function QuestionCard({
  question,
  topic,
  onAnswered,
}: {
  question: Question;
  topic: string;
  onAnswered: (answer: Answer, correct: boolean) => void;
}) {
  const [draft, setDraft] = useState<Answer | null>(null);
  const [result, setResult] = useState<boolean | null>(null);
  const checked = result !== null;

  const check = () => {
    if (draft === null) return;
    const correct = gradeAnswer(question, draft);
    setResult(correct);
    buzz(() =>
      Haptics.notificationAsync(
        correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      ),
    );
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1" contentContainerClassName="grow">
        <QaAnswerKey question={question} />
        <Text className="mt-6 text-xs font-semibold uppercase tracking-widest text-muted">
          {topic} · {DEPTH_LABEL[question.depth]}
        </Text>
        <Text accessibilityRole="header" className="mt-2.5 text-2xl font-bold leading-8 text-ink">
          {question.prompt}
        </Text>
        <View className="min-h-6 flex-1" />
        <FormatInput question={question} checked={checked} onDraft={setDraft} />
        {checked ? <Feedback correct={result} explanation={question.explanation} /> : null}
      </ScrollView>
      <View className="mt-3">
        {checked && draft !== null ? (
          <Button label="Continue" onPress={() => onAnswered(draft, result)} />
        ) : (
          <Button label="Check" disabled={draft === null} onPress={check} />
        )}
      </View>
    </View>
  );
}
