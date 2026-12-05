import { DEPTH_LEVELS } from "@rungwise/engine";
import { Pressable, Text, View } from "react-native";
import { canOpen } from "@/path/next-item";
import type { PathItem, RungStatus } from "@/screen-data/types";

const CONTAINER: Record<RungStatus, string> = {
  mastered: "border border-line bg-surface",
  open: "border border-line bg-surface",
  next: "border-2 border-ink bg-accent",
  locked: "border border-dashed border-line",
};

const TAG: Record<RungStatus, string> = { mastered: "Done", open: "Open", next: "Now", locked: "" };

function tagFor(item: PathItem): string {
  if (item.kind === "checkpoint" && item.status === "mastered") return "Passed";
  if (item.due && item.status !== "next") return "Review";
  return TAG[item.status];
}

/** "2/5" on a lesson rung with a passed level: how deep I have taken it, so every passed sitting shows on the path. */
function levelFor(item: PathItem): string {
  return item.kind === "lesson" && item.level > 0 ? `${item.level}/${DEPTH_LEVELS.length}` : "";
}

/** One rung of the ladder. Locked rungs, and checkpoints that are not next, are visible but cannot be opened. */
export function Rung({ item, number, onPress }: { item: PathItem; number: number; onPress: () => void }) {
  const locked = item.status === "locked";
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
      <View
        className={`h-7 w-7 items-center justify-center rounded-full ${
          item.status === "mastered" ? "bg-ink" : item.status === "next" ? "bg-surface" : "bg-sunken"
        }`}
      >
        <Text className={`text-xs font-bold ${item.status === "mastered" ? "text-inverse" : "text-ink"}`}>
          {item.kind === "checkpoint" ? "★" : number}
        </Text>
      </View>
      <Text className={`flex-1 text-base font-semibold ${locked ? "text-muted" : "text-ink"}`}>{item.title}</Text>
      {level === "" ? null : <Text className="text-xs text-muted">{level}</Text>}
      {tag === "" ? null : <Text className="text-xs font-semibold text-ink">{tag}</Text>}
    </Pressable>
  );
}
