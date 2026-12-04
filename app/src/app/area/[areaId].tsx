import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Disclaimer } from "@/components/disclaimer";
import { Pill } from "@/components/pill";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { Ladder } from "@/path/ladder";
import { NextCard } from "@/path/next-card";
import { itemHref } from "@/path/next-item";
import { useAreaPath, useStats } from "@/screen-data/hooks";

export default function PathScreen() {
  const router = useRouter();
  const areaId = routeParam(useLocalSearchParams().areaId) ?? "";
  const path = useAreaPath(areaId);
  const stats = useStats();

  if (path === undefined) {
    return (
      <Screen>
        <View className="flex-1 justify-center gap-3">
          <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
            Coming soon
          </Text>
          <Text className="text-base text-muted">This area has no lessons on the phone yet.</Text>
        </View>
        <Disclaimer />
      </Screen>
    );
  }

  const position = Math.max(1, path.items.findIndex((item) => item.status === "next") + 1);
  return (
    <Screen>
      <View className="flex-row items-center justify-between gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to the topic"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          className="h-12 w-12 items-center justify-center rounded-md border border-line bg-surface"
        >
          <Text className="text-xl font-bold text-ink">‹</Text>
        </Pressable>
        <Text accessibilityRole="header" numberOfLines={1} className="flex-1 text-xl font-bold text-ink">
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
      <Ladder items={path.items} onOpen={(item) => router.push(itemHref(item, areaId))} />
      <NextCard next={path.next} areaId={areaId} onStart={(href) => router.push(href)} />
      <Disclaimer />
    </Screen>
  );
}
