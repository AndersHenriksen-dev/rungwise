import { CHECKPOINT_PASS_MARK, CHECKPOINT_QUESTIONS } from "@rungwise/engine";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Text } from "react-native";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { SessionSummary } from "@/components/session-summary";
import { useAreas } from "@/data/hooks";
import { areaParam, pathHref } from "@/path/next-item";
import { QuestionSession, type SessionResult } from "@/questions/question-session";
import { useAnswerRecorder, useAreaPath, useCheckpointQuestions, useFrozen } from "@/screen-data/hooks";

const NO_NODES: readonly string[] = [];

/** How many right answers pass a run of `total`, at the engine's ratio (8 of 10). Short only when a node has no questions. */
function passMark(total: number): number {
  return Math.ceil((total * CHECKPOINT_PASS_MARK) / CHECKPOINT_QUESTIONS);
}

export default function CheckpointScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = routeParam(params.id) ?? "";
  // An old link without `?area=` falls back to the first installed area, as the app did before it had several.
  const firstArea = useAreas()[0]?.area;
  const areaId = areaParam(routeParam(params.area)) ?? firstArea;
  const next = useAreaPath(areaId ?? "")?.next;
  // Hold the first node list, so a recorded answer replanning the path does not swap the questions mid-run.
  const nodeIds = useFrozen(next?.kind === "checkpoint" && next.id === id ? next.questionNodeIds : NO_NODES);
  const questions = useCheckpointQuestions(nodeIds);
  const place = useMemo(() => ({ kind: "checkpoint", checkpointId: id }) as const, [id]);
  const record = useAnswerRecorder(place);
  const [result, setResult] = useState<SessionResult | null>(null);

  if (questions.length === 0) {
    return (
      <Screen>
        <Text className="text-base text-muted">This checkpoint is not open yet.</Text>
      </Screen>
    );
  }
  const passed = result !== null && result.correct >= passMark(result.total);
  return (
    <Screen>
      {result === null ? (
        <QuestionSession
          questions={questions}
          topic="Checkpoint"
          onAnswer={record}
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
          onDone={() => router.dismissTo(pathHref(areaId))}
        />
      )}
    </Screen>
  );
}
