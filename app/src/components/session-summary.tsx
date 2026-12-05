import { Text, View } from "react-native";
import { Button } from "./button";

/** The end of a session: how it went in one number and one sentence, and the way back to the path. */
export function SessionSummary({
  title,
  message,
  correct,
  total,
  doneLabel = "Back to the path",
  onDone,
}: {
  title: string;
  message: string;
  correct: number;
  total: number;
  doneLabel?: string;
  onDone: () => void;
}) {
  return (
    <View className="flex-1 justify-end gap-4">
      <View className="gap-2 rounded-xl bg-ink p-5">
        <Text accessibilityRole="header" className="text-2xl font-bold text-inverse">
          {title}
        </Text>
        <Text className="text-4xl font-bold text-accent">
          {correct} / {total}
        </Text>
        <Text className="text-base text-inverse opacity-80">{message}</Text>
      </View>
      <Button label={doneLabel} onPress={onDone} />
    </View>
  );
}
