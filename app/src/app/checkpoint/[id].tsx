import { attemptPasses, CHECKPOINT_PASS_MARK } from "@rungwise/engine";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { SessionSummary } from "@/components/session-summary";
import { useAreas } from "@/data";
import { markCleared, rungKey } from "@/path/just-cleared";
import { areaParam, pathHref } from "@/path/next-item";
import { QuestionSession, type SessionResult } from "@/questions/question-session";
import { useAreaPath, useCheckpointQuestions, useCheckpointRecorder, useFrozen } from "@/screen-data/hooks";

const NO_NODES: readonly string[] = [];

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
  const recorder = useCheckpointRecorder(id);
  const [result, setResult] = useState<SessionResult | null>(null);

  if (questions.length === 0) {
    return (
      <Screen>
        <Text className="text-base text-muted">This checkpoint is not open yet.</Text>
      </Screen>
    );
  }
  const passed = result !== null && attemptPasses(result.correct);
  return (
    <Screen>
      {result === null ? (
        <QuestionSession
          questions={questions}
          topic="Checkpoint"
          onAnswer={recorder.answer}
          onFinish={(finished) => {
            recorder.finish();
            setResult(finished);
          }}
          onClose={() => router.back()}
        />
      ) : (
        <SessionSummary
          title={passed ? "Checkpoint passed" : "Not this time"}
          message={
            passed
              ? "The next rungs are open."
              : `You need ${CHECKPOINT_PASS_MARK} right to pass. Review the weak rungs and try again.`
          }
          correct={result.correct}
          total={result.total}
          celebrate={passed}
          clearedLabel="Checkpoint cleared!"
          onDone={() => {
            if (passed) markCleared(rungKey("checkpoint", id));
            router.dismissTo(pathHref(areaId));
          }}
        />
      )}
    </Screen>
  );
}
