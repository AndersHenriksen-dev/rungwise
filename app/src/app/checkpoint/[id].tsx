import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { SessionSummary } from "@/components/session-summary";
import { passMark } from "@/questions/checkpoint";
import { QuestionSession, type SessionResult } from "@/questions/question-session";
import { useRepository, useRepositoryValue } from "@/screen-data/repository-context";

export default function CheckpointScreen() {
  const router = useRouter();
  const repository = useRepository();
  const id = routeParam(useLocalSearchParams().id) ?? "";
  const questions = useRepositoryValue((repo) => repo.getCheckpointQuestions(id), `checkpoint:${id}`);
  const [result, setResult] = useState<SessionResult | null>(null);

  if (questions === undefined) return <Screen>{null}</Screen>;
  const passed = result !== null && result.correct >= passMark(result.total);
  return (
    <Screen>
      {result === null ? (
        <QuestionSession
          questions={questions}
          topic="Checkpoint"
          onAnswer={(question, answer, correct) => {
            repository.recordAnswer(question.id, answer, correct);
          }}
          onFinish={setResult}
          onClose={() => router.back()}
        />
      ) : (
        <SessionSummary
          title={passed ? "Checkpoint passed" : "Not this time"}
          message={
            passed
              ? "The next rungs are open."
              : `You need ${passMark(result.total)} right to pass. Review the weak rungs and try again.`
          }
          correct={result.correct}
          total={result.total}
          onDone={() => router.dismissTo("/")}
        />
      )}
    </Screen>
  );
}
