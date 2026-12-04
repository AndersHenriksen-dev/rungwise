import { Pressable, Text, View } from "react-native";
import { Pill } from "@/components/pill";
import { ProgressBar } from "@/components/progress-bar";
import type { AreaSummary } from "@/screen-data/types";

function label(area: AreaSummary): string {
  if (!area.available) return `${area.title}, coming soon`;
  return `${area.title}, ${area.mastered} of ${area.total} lessons mastered`;
}

/** One area on the picker. An installed area opens its path; one without content is shown, dimmed, as coming soon. */
export function AreaCard({ area, onOpen }: { area: AreaSummary; onOpen: (areaId: string) => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label(area)}
      accessibilityState={{ disabled: !area.available }}
      disabled={!area.available}
      onPress={() => onOpen(area.id)}
      className={`min-h-16 gap-2 rounded-lg border px-4 py-3 ${
        area.available ? "border-line bg-surface active:opacity-80" : "border-dashed border-line opacity-60"
      }`}
    >
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 text-lg font-semibold text-ink">{area.title}</Text>
        {area.shared ? <Pill label="Shared" /> : null}
        {area.available ? null : <Pill label="Coming soon" />}
      </View>
      {area.summary === "" ? null : <Text className="text-sm text-muted">{area.summary}</Text>}
      {area.available ? (
        <View className="flex-row items-center gap-3">
          <ProgressBar value={area.total === 0 ? 0 : area.mastered / area.total} label={`${area.title} progress`} />
          <Text className="text-sm text-muted">
            {area.mastered} of {area.total}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
