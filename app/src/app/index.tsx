import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Disclaimer } from "@/components/disclaimer";
import { Pill } from "@/components/pill";
import { Screen } from "@/components/screen";
import { Ladder } from "@/path/ladder";
import { NextCard } from "@/path/next-card";
import { itemHref } from "@/path/next-item";
import { useAreaPath, useStats } from "@/screen-data/hooks";

export default function PathScreen() {
  const router = useRouter();
  const path = useAreaPath();
  const stats = useStats();

  if (path === undefined) {
    return (
      <Screen>
        <View className="flex-1 justify-center gap-3">
          <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
            No lessons yet
          </Text>
          <Text className="text-base text-muted">Lessons download the next time the phone is online.</Text>
        </View>
        <Disclaimer />
      </Screen>
    );
  }

  const position = Math.max(1, path.items.findIndex((item) => item.status === "next") + 1);
  return (
    <Screen>
      <View className="flex-row items-center justify-between">
        <Text accessibilityRole="header" className="text-xl font-bold text-ink">
          {path.areaTitle}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Stats: ${stats.streakDays} day streak, rank ${stats.rank}`}
          onPress={() => router.push("/stats")}
          className="min-h-12 flex-row items-center gap-2"
        >
          <Pill label={`${stats.streakDays} day streak`} />
          <Pill label={`Rank ${stats.rank}`} />
        </Pressable>
      </View>
      <Text className="mt-1 text-sm text-muted">
        Rung {position} of {path.items.length}. {path.reviewsDue} {path.reviewsDue === 1 ? "review" : "reviews"} due.
      </Text>
      <Ladder items={path.items} onOpen={(item) => router.push(itemHref(item))} />
      <NextCard next={path.next} onStart={(href) => router.push(href)} />
      <Disclaimer />
    </Screen>
  );
}
