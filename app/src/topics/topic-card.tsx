import { Pressable, Text, View } from "react-native";
import { ProgressBar } from "@/components/progress-bar";
import type { TopicView } from "@/screen-data/types";
import { TopicLogo } from "./topic-logo";

function areaCounts(topic: TopicView): string {
  const open = topic.areas.filter((area) => area.available).length;
  const soon = topic.areas.length - open;
  return `${open} ${open === 1 ? "area" : "areas"} open, ${soon} coming soon`;
}

function label(topic: TopicView, current: boolean): string {
  const progress = topic.available ? `${topic.mastered} of ${topic.total} lessons mastered` : "coming soon";
  return `${topic.title}${current ? ", current topic" : ""}, ${progress}, ${areaCounts(topic)}`;
}

/** One topic in the drawer: its mark, how far I am across its areas, and how many areas have content yet. */
export function TopicCard({
  topic,
  current,
  onPick,
}: {
  topic: TopicView;
  current: boolean;
  onPick: (topicId: string) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label(topic, current)}
      accessibilityState={{ selected: current }}
      onPress={() => onPick(topic.id)}
      className={`min-h-20 flex-row gap-3 rounded-lg bg-surface p-3 active:opacity-80 ${
        current ? "border-2 border-ink" : "border border-line"
      }`}
    >
      <TopicLogo topicId={topic.id} />
      <View className="flex-1 gap-1.5">
        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-lg font-bold text-ink">{topic.title}</Text>
          {current ? <Text className="text-xs font-semibold text-muted">Current</Text> : null}
        </View>
        {topic.available ? (
          <View className="flex-row items-center gap-2">
            <ProgressBar
              value={topic.total === 0 ? 0 : topic.mastered / topic.total}
              label={`${topic.title} progress`}
            />
            <Text className="text-xs text-muted">
              {topic.mastered} of {topic.total}
            </Text>
          </View>
        ) : null}
        <Text className="text-xs text-muted">{areaCounts(topic)}</Text>
      </View>
    </Pressable>
  );
}
