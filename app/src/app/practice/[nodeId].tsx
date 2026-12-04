import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { SessionSummary } from "@/components/session-summary";
import { QuestionSession, type SessionResult } from "@/questions/question-session";
import { useRepository, useRepositoryValue } from "@/screen-data/repository-context";

export default function PracticeScreen() {
  const router = useRouter();
  const repository = useRepository();
  const nodeId = routeParam(useLocalSearchParams().nodeId) ?? "";
  const lesson = useRepositoryValue((repo) => repo.getLesson(nodeId), `lesson:${nodeId}`);
  const questions = useRepositoryValue((repo) => repo.getQuestions(nodeId), `questions:${nodeId}`);
  const [result, setResult] = useState<SessionResult | null>(null);

  if (questions === undefined) return <Screen>{null}</Screen>;
  return (
    <Screen>
      {result === null ? (
        <QuestionSession
          questions={questions}
          topic={lesson?.title ?? ""}
          onAnswer={(question, answer, correct) => {
            repository.recordAnswer(question.id, answer, correct);
          }}
          onFinish={setResult}
          onClose={() => router.back()}
        />
      ) : (
        <SessionSummary
          title="Lesson done"
          message="Missed questions come back in your reviews."
          correct={result.correct}
          total={result.total}
          onDone={() => router.dismissTo("/")}
        />
      )}
    </Screen>
  );
}
