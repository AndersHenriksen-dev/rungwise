import { Pressable, Text, View } from "react-native";
import type { NodeStatus, PathItem } from "@/screen-data/types";

const CONTAINER: Record<NodeStatus, string> = {
  mastered: "border border-line bg-surface",
  due: "border border-line bg-surface",
  next: "border-2 border-ink bg-accent",
  locked: "border border-dashed border-line",
};

const TAG: Record<NodeStatus, string> = { mastered: "Mastered", due: "Review", next: "Now", locked: "" };

/** One rung of the ladder. Locked rungs are visible but cannot be opened. */
export function Rung({ item, number, onPress }: { item: PathItem; number: number; onPress: () => void }) {
  const locked = item.status === "locked";
  const tag = item.kind === "checkpoint" && item.status === "mastered" ? "Passed" : TAG[item.status];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}${tag === "" ? ", locked" : `, ${tag}`}`}
      accessibilityState={{ disabled: locked }}
      disabled={locked}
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
      {tag === "" ? null : <Text className="text-xs font-semibold text-ink">{tag}</Text>}
    </Pressable>
  );
}
