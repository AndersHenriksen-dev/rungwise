import { CHECKPOINT_PASS_MARK, CHECKPOINT_QUESTIONS, UNLOCK_STEPS } from "@rungwise/engine";
import { Text, View } from "react-native";
import { Button } from "@/components/button";
import { useLesson } from "@/screen-data/hooks";
import type { NextStep } from "@/screen-data/types";
import { nextHref } from "./next-item";

function Card({
  label,
  title,
  detail,
  children,
}: {
  label: string;
  title: string;
  detail: string;
  children?: React.ReactNode;
}) {
  return (
    <View className="mt-4 gap-3 rounded-xl bg-ink p-[18px]">
      <Text className="text-xs uppercase tracking-widest text-inverse opacity-80">{label}</Text>
      <Text className="text-2xl font-bold text-inverse">{title}</Text>
      <Text className="text-sm text-inverse opacity-80">{detail}</Text>
      {children}
    </View>
  );
}

/** "Step 2 of 3. " while the rung is still working towards unlocking the next one, else nothing. */
function stepText(next: Extract<NextStep, { kind: "lesson" | "detour" }>): string {
  const step = UNLOCK_STEPS.indexOf(next.depth) + 1;
  return step === 0 ? "" : `Step ${step} of ${UNLOCK_STEPS.length}. `;
}

function LessonCard({
  next,
  areaId,
  onStart,
}: {
  next: Extract<NextStep, { kind: "lesson" | "detour" }>;
  areaId: string;
  onStart: (href: string) => void;
}) {
  const lesson = useLesson(next.id);
  const minutes = lesson === undefined ? "" : `${stepText(next)}${lesson.minutes} min lesson, then questions`;
  return (
    <Card
      label={next.kind === "detour" ? "Shore up first" : "Next rung"}
      title={next.title}
      detail={next.kind === "detour" ? "A few misses in a row higher up lead back here." : minutes}
    >
      <Button
        label={next.kind === "detour" ? "Review" : "Climb"}
        variant="accent"
        accessibilityLabel={`Start ${next.title}`}
        onPress={() => onStart(nextHref(next, areaId))}
      />
    </Card>
  );
}

/** The one thing the big button offers, as the engine picked it: a lesson, a detour, a checkpoint, or nothing left. */
export function NextCard({
  next,
  areaId,
  onStart,
}: {
  next: NextStep;
  areaId: string;
  onStart: (href: string) => void;
}) {
  switch (next.kind) {
    case "lesson":
    case "detour":
      return <LessonCard next={next} areaId={areaId} onStart={onStart} />;
    case "checkpoint":
      return (
        <Card
          label="Checkpoint"
          title={next.title}
          detail={`${CHECKPOINT_QUESTIONS} questions from the rungs below. ${CHECKPOINT_PASS_MARK} right to pass.`}
        >
          <Button
            label="Start checkpoint"
            variant="accent"
            accessibilityLabel={`Start ${next.title}`}
            onPress={() => onStart(nextHref(next, areaId))}
          />
        </Card>
      );
    case "complete":
      return <Card label="Path complete" title="Every rung climbed" detail="Reviews keep it from slipping." />;
  }
}
