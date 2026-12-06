import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { SessionSummary } from "@/components/session-summary";
import { markCleared, rungKey } from "@/path/just-cleared";
import { areaParam, pathHref } from "@/path/next-item";
import { QuestionSession, type SessionResult } from "@/questions/question-session";
import { useAnswerRecorder, useLesson, useMasteredDepths, usePracticeQuestions } from "@/screen-data/hooks";
import { sittingBanner, sittingMessage } from "@/screen-data/sitting-outcome";

export default function PracticeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const nodeId = routeParam(params.nodeId) ?? "";
  const areaId = areaParam(routeParam(params.area));
  const lesson = useLesson(nodeId);
  const questions = usePracticeQuestions(nodeId);
  const record = useAnswerRecorder();
  const mastered = useMasteredDepths(nodeId);
  const [result, setResult] = useState<SessionResult | null>(null);

  const depth = questions[0]?.depth;
  if (depth === undefined) {
    return (
      <Screen>
        <Text className="text-base text-muted">No questions for this rung yet.</Text>
      </Screen>
    );
  }
  const banner = result === null ? undefined : sittingBanner(depth, mastered, result.correct);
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
          message={sittingMessage(depth, mastered, result.correct)}
          correct={result.correct}
          total={result.total}
          celebrate={banner !== undefined}
          clearedLabel={banner}
          onDone={() => {
            if (banner !== undefined) markCleared(rungKey("lesson", nodeId));
            router.dismissTo(pathHref(areaId));
          }}
        />
      )}
    </Screen>
  );
}
