import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ABOVE_TABS, Screen } from "@/components/screen";
import { SessionSummary } from "@/components/session-summary";
import { useAreas } from "@/data";
import { LessonPeek } from "@/lesson/lesson-peek";
import { QuestionSession, type SessionResult } from "@/questions/question-session";
import { useAnswerRecorder, useNodeIndex, useRecapQuestions, useRecapScopes, useTopics } from "@/screen-data/hooks";
import { type RecapScope, recapSource } from "@/screen-data/recap";
import { readLastTopic, saveLastTopic } from "@/topics/last-topic";

/** One recap run: varied questions from the scope's studied nodes, a lesson to peek at, then the tally. */
function RecapRun({ scope, onDone }: { scope: RecapScope; onDone: () => void }) {
  const questions = useRecapQuestions(scope.studiedNodeIds);
  const nodeIndex = useNodeIndex();
  const areas = useAreas();
  const packTitles = useMemo(
    () => new Map(areas.flatMap((row) => (row.title ? [[row.area, row.title] as const] : []))),
    [areas],
  );
  const record = useAnswerRecorder();
  const [result, setResult] = useState<SessionResult | null>(null);
  const [peekNodeId, setPeekNodeId] = useState<string | null>(null);

  if (result !== null) {
    return (
      <SessionSummary
        title="Recap done"
        message="Missed questions come back in your reviews. Re-read a lesson any time from the ladder."
        correct={result.correct}
        total={result.total}
        doneLabel="Back to recap"
        onDone={onDone}
      />
    );
  }
  if (questions.length === 0) return <Text className="text-base text-muted">No questions to recap here yet.</Text>;
  return (
    <>
      <QuestionSession
        questions={questions}
        topic={scope.title}
        topicOf={(question) => recapSource(nodeIndex.get(question.nodeId), packTitles)}
        onReread={(question) => setPeekNodeId(question.nodeId)}
        onAnswer={record}
        onFinish={setResult}
        onClose={onDone}
        closeLabel="Back to recap"
      />
      <LessonPeek nodeId={peekNodeId} onClose={() => setPeekNodeId(null)} />
    </>
  );
}

/** A topic or area on the picker, with how many of its lessons I have studied. Empty ones cannot start. */
function ScopeCard({ scope, onStart }: { scope: RecapScope; onStart: () => void }) {
  const count = scope.studiedNodeIds.length;
  const empty = count === 0;
  const detail = empty ? "Nothing studied here yet" : `${count} ${count === 1 ? "lesson" : "lessons"} to recap`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Recap ${scope.title}, ${detail}`}
      accessibilityState={{ disabled: empty }}
      disabled={empty}
      onPress={onStart}
      className={`min-h-14 justify-center rounded-xl border border-line p-4 ${
        scope.kind === "topic" ? "bg-ink" : "bg-surface"
      } ${empty ? "opacity-50" : "active:opacity-80"}`}
    >
      <Text className={`text-base font-bold ${scope.kind === "topic" ? "text-inverse" : "text-ink"}`}>
        {scope.title}
      </Text>
      <Text className={`text-sm ${scope.kind === "topic" ? "text-inverse opacity-80" : "text-muted"}`}>{detail}</Text>
    </Pressable>
  );
}

/**
 * The recap tab: pick a topic or one of its areas, then answer new variations of questions on lessons already studied.
 * Each question names its area and lesson, and can open that lesson and come back to the same question.
 */
export default function RecapScreen() {
  const topics = useTopics();
  const [topicId, setTopicId] = useState(readLastTopic);
  // Tabs stay mounted, so the topic picked on the ladder is read again each time this tab comes into view.
  useFocusEffect(useCallback(() => setTopicId(readLastTopic()), []));
  const pickTopic = (id: string) => {
    setTopicId(id);
    saveLastTopic(id);
  };
  const topic = topics.find((candidate) => candidate.id === topicId) ?? topics[0];
  const scopes = useRecapScopes(topic);
  const [running, setRunning] = useState<RecapScope | null>(null);

  if (running !== null) {
    return (
      <Screen edges={ABOVE_TABS}>
        <RecapRun key={running.id} scope={running} onDone={() => setRunning(null)} />
      </Screen>
    );
  }
  return (
    <Screen edges={ABOVE_TABS}>
      <Text accessibilityRole="header" className="text-xl font-bold text-ink">
        Recap
      </Text>
      <Text className="mt-1 text-sm text-muted">
        New takes on questions from lessons you have studied, to check the ideas stuck.
      </Text>
      <View accessibilityRole="tablist" className="mt-4 flex-row gap-2">
        {topics.map((candidate) => {
          const selected = candidate.id === topic?.id;
          return (
            <Pressable
              key={candidate.id}
              accessibilityRole="tab"
              accessibilityLabel={`${candidate.title} topic`}
              accessibilityState={{ selected }}
              onPress={() => pickTopic(candidate.id)}
              className={`min-h-12 justify-center rounded-full border border-line px-4 ${
                selected ? "bg-ink" : "bg-surface"
              }`}
            >
              <Text className={`text-sm font-semibold ${selected ? "text-inverse" : "text-ink"}`}>
                {candidate.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <ScrollView className="mt-4 flex-1" contentContainerClassName="gap-3 pb-4">
        {scopes.map((scope) => (
          <ScopeCard key={`${scope.kind}:${scope.id}`} scope={scope} onStart={() => setRunning(scope)} />
        ))}
      </ScrollView>
    </Screen>
  );
}
