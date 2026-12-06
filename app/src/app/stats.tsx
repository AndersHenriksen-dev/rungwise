import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/screen";
import { useStats } from "@/screen-data/hooks";
import type { DepthLevel, QuestionFormat } from "@/screen-data/types";
import { BarRow } from "@/stats/bar-row";
import { Sparkline } from "@/stats/sparkline";
import { useColor } from "@/theme/theme";

const DEPTHS: readonly { key: DepthLevel; label: string }[] = [
  { key: "remember", label: "Remember" },
  { key: "understand", label: "Understand" },
  { key: "apply", label: "Apply" },
  { key: "analyse", label: "Analyse" },
  { key: "evaluate", label: "Evaluate" },
];

const FORMATS: readonly { key: QuestionFormat; label: string }[] = [
  { key: "multipleChoice", label: "Multiple choice" },
  { key: "numeric", label: "Number" },
  { key: "ordering", label: "Ordering" },
  { key: "spotTheError", label: "Spot the error" },
  { key: "scenario", label: "Which wins" },
];

const DAY_LABELS = ["Today", "Tomorrow", "In 2 days", "In 3 days", "In 4 days", "In 5 days", "In 6 days"];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3 rounded-xl border border-line bg-surface p-4">
      <Text accessibilityRole="header" className="text-base font-bold text-ink">
        {title}
      </Text>
      {children}
    </View>
  );
}

const percent = (share: number) => `${Math.round(share * 100)}%`;
const percentOrNone = (share: number | null) => (share === null ? "Not yet" : percent(share));

export default function StatsScreen() {
  const router = useRouter();
  const ink = useColor("ink");
  const stats = useStats();

  const maxMastered = Math.max(1, ...Object.values(stats.masteredByDepth));
  const rankChange = (stats.rankTrend.at(-1) ?? stats.rank) - (stats.rankTrend[0] ?? stats.rank);

  return (
    <Screen>
      <View className="flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to the path"
          onPress={() => router.back()}
          className="h-12 w-12 items-center justify-center rounded-md border border-line bg-surface"
        >
          <Text className="text-xl font-bold text-ink">‹</Text>
        </Pressable>
        <Text accessibilityRole="header" className="text-xl font-bold text-ink">
          Stats
        </Text>
      </View>
      <ScrollView className="mt-4 flex-1" contentContainerClassName="gap-3 pb-6">
        <View className="flex-row gap-3">
          <View className="flex-1 gap-1 rounded-xl bg-ink p-4">
            <Text className="text-xs uppercase tracking-widest text-inverse opacity-80">Streak</Text>
            <Text className="text-3xl font-bold text-inverse">
              {stats.streakDays} {stats.streakDays === 1 ? "day" : "days"}
            </Text>
          </View>
          <View className="flex-1 gap-1 rounded-xl border border-line bg-surface p-4">
            <Text className="text-xs uppercase tracking-widest text-muted">Rank</Text>
            <View className="flex-row items-end justify-between">
              <Text className="text-3xl font-bold text-ink">{stats.rank}</Text>
              <Text className="text-sm font-semibold text-ink">
                {rankChange >= 0 ? "+" : ""}
                {rankChange} in 7 days
              </Text>
            </View>
            <Sparkline
              values={stats.rankTrend}
              color={ink}
              label={`Rank over the last ${stats.rankTrend.length} days`}
            />
          </View>
        </View>
        <Section title="Nodes mastered, by depth">
          {DEPTHS.map(({ key, label }) => (
            <BarRow
              key={key}
              label={label}
              share={stats.masteredByDepth[key] / maxMastered}
              value={`${stats.masteredByDepth[key]}`}
            />
          ))}
        </Section>
        <Section title="Predicted retention, next 7 days">
          {stats.retentionNext7Days.map((share, index) => (
            <BarRow
              key={DAY_LABELS[index] ?? index}
              label={DAY_LABELS[index] ?? ""}
              share={share}
              value={percent(share)}
            />
          ))}
        </Section>
        <Section title="Accuracy by question format">
          {FORMATS.map(({ key, label }) => (
            <BarRow
              key={key}
              label={label}
              share={stats.accuracyByFormat[key] ?? 0}
              value={percentOrNone(stats.accuracyByFormat[key])}
            />
          ))}
        </Section>
        <Section title="Weakest prerequisites">
          {stats.weakestPrerequisites.length === 0 ? (
            <Text className="text-sm text-muted">Nothing is holding you back yet.</Text>
          ) : null}
          {stats.weakestPrerequisites.map((node) => (
            <View key={node.title} className="flex-row justify-between">
              <Text className="text-base text-ink">{node.title}</Text>
              <Text className="text-sm text-muted">{node.failures} failures above it</Text>
            </View>
          ))}
        </Section>
      </ScrollView>
    </Screen>
  );
}
