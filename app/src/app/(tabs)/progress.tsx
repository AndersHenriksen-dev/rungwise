import { useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { Button } from "@/components/button";
import { ABOVE_TABS, Screen } from "@/components/screen";
import { useTopics } from "@/screen-data/hooks";
import type { AreaSummary } from "@/screen-data/types";

/** One area as a row of dots, one per lesson, filled for each mastered one. */
function AreaDots({ area }: { area: AreaSummary }) {
  return (
    <View accessible accessibilityLabel={`${area.title}: ${area.mastered} of ${area.total} lessons mastered`}>
      <Text className="text-sm text-ink">{area.title}</Text>
      <View className="mt-1.5 flex-row flex-wrap gap-1">
        {Array.from({ length: area.total }, (_, index) => ({
          key: `${area.id}:${index}`,
          filled: index < area.mastered,
        })).map((dot) => (
          <View key={dot.key} className={`h-3 w-3 rounded-full ${dot.filled ? "bg-ink" : "bg-line"}`} />
        ))}
      </View>
    </View>
  );
}

/**
 * A first draft of the whole-app overview: every topic, and every installed area as a row of lesson dots. A richer
 * graph of the concept map comes later.
 */
export default function ProgressScreen() {
  const router = useRouter();
  const topics = useTopics();
  return (
    <Screen edges={ABOVE_TABS}>
      <Text accessibilityRole="header" className="text-xl font-bold text-ink">
        Progress
      </Text>
      <Text className="mt-1 text-sm text-muted">Draft. One dot per lesson, filled once mastered.</Text>
      <ScrollView className="mt-4 flex-1" contentContainerClassName="gap-3 pb-4">
        {topics.map((topic) => (
          <View key={topic.id} className="gap-3 rounded-xl border border-line bg-surface p-4">
            <View className="flex-row items-baseline justify-between">
              <Text accessibilityRole="header" className="text-base font-bold text-ink">
                {topic.title}
              </Text>
              <Text className="text-sm text-muted">
                {topic.mastered} of {topic.total} lessons
              </Text>
            </View>
            {topic.areas.some((area) => area.available) ? null : (
              <Text className="text-sm text-muted">No lessons in this topic yet.</Text>
            )}
            {topic.areas
              .filter((area) => area.available)
              .map((area) => (
                <AreaDots key={area.id} area={area} />
              ))}
          </View>
        ))}
      </ScrollView>
      <Button label="Open stats" variant="quiet" onPress={() => router.push("/stats")} />
    </Screen>
  );
}
