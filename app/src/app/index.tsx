import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/button";
import { Disclaimer } from "@/components/disclaimer";
import { Pill } from "@/components/pill";
import { Screen } from "@/components/screen";
import { Ladder } from "@/path/ladder";
import { itemHref, nextItem } from "@/path/next-item";
import { useRepositoryValue } from "@/screen-data/repository-context";

export default function PathScreen() {
  const router = useRouter();
  const path = useRepositoryValue((repository) => repository.getPath(), "path");
  const stats = useRepositoryValue((repository) => repository.getStats(), "stats");
  if (path === undefined || stats === undefined) return <Screen>{null}</Screen>;

  const next = nextItem(path);
  const position = next === undefined ? path.items.length : path.items.indexOf(next) + 1;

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
        Rung {position} of {path.items.length}. {stats.reviewsDue} reviews due.
      </Text>
      <Ladder items={path.items} onOpen={(item) => router.push(itemHref(item))} />
      {next === undefined ? null : (
        <View className="mt-4 gap-3 rounded-xl bg-ink p-[18px]">
          <Text className="text-xs uppercase tracking-widest text-inverse opacity-80">Next rung</Text>
          <Text className="text-2xl font-bold text-inverse">{next.title}</Text>
          <Text className="text-sm text-inverse opacity-80">{next.minutes} min</Text>
          <Button
            label="Climb"
            variant="accent"
            accessibilityLabel={`Start ${next.title}`}
            onPress={() => router.push(itemHref(next))}
          />
        </View>
      )}
      <Disclaimer />
    </Screen>
  );
}
