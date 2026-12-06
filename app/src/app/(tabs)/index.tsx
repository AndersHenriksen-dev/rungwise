import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { PanResponder, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Disclaimer } from "@/components/disclaimer";
import { Pill } from "@/components/pill";
import { ProgressBar } from "@/components/progress-bar";
import { ABOVE_TABS, Screen } from "@/components/screen";
import { useAreas } from "@/data";
import { pathHref } from "@/path/next-item";
import { useStats, useTopics } from "@/screen-data/hooks";
import { AreaCard } from "@/topics/area-card";
import { readLastTopic, saveLastTopic } from "@/topics/last-topic";
import { TopicBadge } from "@/topics/topic-badge";
import { TopicDrawer } from "@/topics/topic-drawer";

/** A swipe of 40 px to the right from the left edge opens the drawer, as tapping the topic does. */
const EDGE_WIDTH = 20;
const SWIPE_OPEN = 40;

export default function TopicScreen() {
  const router = useRouter();
  const topics = useTopics();
  const stats = useStats();
  // A fresh install that has never been online has no packs at all, which is not the same as a topic still to come.
  const nothingInstalled = useAreas().length === 0;
  const [selected, setSelected] = useState(readLastTopic);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const topic = topics.find((candidate) => candidate.id === selected) ?? topics[0];
  const edgeSwipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => gesture.dx > 10 && Math.abs(gesture.dy) < gesture.dx,
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_OPEN) setDrawerOpen(true);
      },
    }),
  ).current;

  const pick = (topicId: string) => {
    setSelected(topicId);
    saveLastTopic(topicId);
    setDrawerOpen(false);
  };

  if (topic === undefined) return null;
  return (
    <Screen edges={ABOVE_TABS}>
      <View className="flex-row items-center justify-between gap-2">
        <TopicBadge topicId={topic.id} title={topic.title} onPress={() => setDrawerOpen(true)} />
        <View className="flex-row items-center gap-1">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Stats: ${stats.streakDays} day streak, rank ${stats.rank}`}
            onPress={() => router.push("/stats")}
            className="min-h-12 flex-row items-center gap-2"
          >
            <Pill label={`${stats.streakDays} day streak`} />
            <Pill label={`Rank ${stats.rank}`} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={() => router.push("/settings")}
            className="min-h-12 min-w-12 items-center justify-center"
          >
            <Text className="text-2xl text-muted">⚙</Text>
          </Pressable>
        </View>
      </View>
      {topic.available ? (
        <View className="mt-4 flex-row items-center gap-3">
          <ProgressBar value={topic.total === 0 ? 0 : topic.mastered / topic.total} label={`${topic.title} progress`} />
          <Text className="text-sm text-muted">
            {topic.mastered} of {topic.total} lessons
          </Text>
        </View>
      ) : (
        <Text className="mt-4 text-sm text-muted">
          {nothingInstalled
            ? "Lessons download the first time the app is online. After that they stay on the phone."
            : "No lessons in this topic yet."}
        </Text>
      )}
      <ScrollView className="mt-4 flex-1" contentContainerClassName="gap-3 pb-4">
        {topic.areas.map((area) => (
          <AreaCard key={area.id} area={area} onOpen={(areaId) => router.push(pathHref(areaId))} />
        ))}
      </ScrollView>
      <Disclaimer />
      {/* On web the strip would block clicks and text selection at the left edge; the badge opens the drawer there. */}
      {Platform.OS !== "web" && !drawerOpen ? (
        <View {...edgeSwipe.panHandlers} className="absolute bottom-0 left-0 top-0" style={{ width: EDGE_WIDTH }} />
      ) : null}
      <TopicDrawer
        open={drawerOpen}
        topics={topics}
        current={topic.id}
        onPick={pick}
        onClose={() => setDrawerOpen(false)}
      />
    </Screen>
  );
}
