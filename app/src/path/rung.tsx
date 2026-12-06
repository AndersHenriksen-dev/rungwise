import { DEPTH_LEVELS } from "@rungwise/engine";
import { Pressable, Text, View } from "react-native";
import { canOpen } from "@/path/next-item";
import type { PathItem, RungStatus } from "@/screen-data/types";

/** Done rungs are green, the current one the accent, and the rest stay neutral, so progress reads at a glance. */
const CONTAINER: Record<RungStatus, string> = {
  mastered: "border-2 border-correct bg-correct-soft",
  open: "border border-line bg-surface",
  next: "border-2 border-ink bg-accent",
  locked: "border border-dashed border-line",
};

const BADGE: Record<RungStatus, string> = {
  mastered: "bg-correct",
  open: "bg-sunken",
  next: "bg-surface",
  locked: "bg-sunken",
};

const BADGE_TEXT: Record<RungStatus, string> = {
  mastered: "text-inverse",
  open: "text-ink",
  next: "text-ink",
  locked: "text-ink",
};

/** Words on the rung: dark green on a done rung, so they belong to its colour; otherwise the usual ink. */
const LABEL_TEXT: Record<RungStatus, string> = {
  mastered: "text-on-correct-soft",
  open: "text-ink",
  next: "text-ink",
  locked: "text-muted",
};

const TAG: Record<RungStatus, string> = { mastered: "Done", open: "Open", next: "Now", locked: "" };

function tagFor(item: PathItem): string {
  if (item.kind === "checkpoint" && item.status === "mastered") return "Passed";
  if (item.due && item.status !== "next") return "Review";
  return TAG[item.status];
}

/** A tick on a done rung, a star on a checkpoint still ahead, otherwise the rung's number. */
function badgeFor(item: PathItem, number: number): string {
  if (item.status === "mastered") return "✓";
  return item.kind === "checkpoint" ? "★" : String(number);
}

/** "2/5" on a lesson rung with a passed level: how deep I have taken it, so every passed sitting shows on the path. */
function levelFor(item: PathItem): string {
  return item.kind === "lesson" && item.level > 0 ? `${item.level}/${DEPTH_LEVELS.length}` : "";
}

/** One rung of the ladder. Locked rungs, and checkpoints that are not next, are visible but cannot be opened. */
export function Rung({ item, number, onPress }: { item: PathItem; number: number; onPress: () => void }) {
  const tag = tagFor(item);
  const level = levelFor(item);
  const levelLabel = level === "" ? "" : `, level ${item.level} of ${DEPTH_LEVELS.length}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}${tag === "" ? ", locked" : `, ${tag}`}${levelLabel}`}
      accessibilityState={{ disabled: !canOpen(item) }}
      disabled={!canOpen(item)}
      onPress={onPress}
      className={`mx-[30px] min-h-[52px] flex-row items-center gap-3 rounded-md px-3.5 ${CONTAINER[item.status]}`}
    >
      <View className={`h-7 w-7 items-center justify-center rounded-full ${BADGE[item.status]}`}>
        <Text className={`text-xs font-bold ${BADGE_TEXT[item.status]}`}>{badgeFor(item, number)}</Text>
      </View>
      <Text className={`flex-1 text-base font-semibold ${LABEL_TEXT[item.status]}`}>{item.title}</Text>
      {level === "" ? null : (
        <Text className={`text-xs ${item.status === "mastered" ? LABEL_TEXT.mastered : "text-muted"}`}>{level}</Text>
      )}
      {tag === "" ? null : <Text className={`text-xs font-semibold ${LABEL_TEXT[item.status]}`}>{tag}</Text>}
    </Pressable>
  );
}
