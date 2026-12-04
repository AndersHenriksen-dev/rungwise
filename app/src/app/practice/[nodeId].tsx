import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { SessionSummary } from "@/components/session-summary";
import { areaParam, pathHref } from "@/path/next-item";
import { QuestionSession, type SessionResult } from "@/questions/question-session";
import { useAnswerRecorder, useLesson, usePracticeQuestions } from "@/screen-data/hooks";

const PRACTICE = { kind: "practice" } as const;

export default function PracticeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const nodeId = routeParam(params.nodeId) ?? "";
  const areaId = areaParam(routeParam(params.area));
  const lesson = useLesson(nodeId);
  const questions = usePracticeQuestions(nodeId);
  const record = useAnswerRecorder(PRACTICE);
  const [result, setResult] = useState<SessionResult | null>(null);

  if (questions.length === 0) {
    return (
      <Screen>
        <Text className="text-base text-muted">No questions for this rung yet.</Text>
      </Screen>
    );
  }
  return (
    <Screen>
      {result === null ? (
        <QuestionSession
          questions={questions}
          topic={lesson?.title ?? ""}
          onAnswer={record}
          onFinish={setResult}
          onClose={() => router.back()}
        />
      ) : (
        <SessionSummary
          title="Sitting done"
          message="Missed questions come back in your reviews."
          correct={result.correct}
          total={result.total}
          onDone={() => router.dismissTo(pathHref(areaId))}
        />
      )}
    </Screen>
  );
}
