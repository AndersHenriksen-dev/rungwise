import { Pressable, Text } from "react-native";
import { TopicLogo } from "./topic-logo";

/** The current topic, top left: its mark and name. Tapping it opens the drawer of topics. */
export function TopicBadge({ topicId, title, onPress }: { topicId: string; title: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Current topic ${title}. Open topics`}
      onPress={onPress}
      className="min-h-12 flex-row items-center gap-2.5 rounded-lg border border-line bg-surface py-1 pl-1 pr-3 active:opacity-80"
    >
      <TopicLogo topicId={topicId} />
      <Text className="text-lg font-bold text-ink">{title}</Text>
      <Text className="text-base text-muted">▾</Text>
    </Pressable>
  );
}
