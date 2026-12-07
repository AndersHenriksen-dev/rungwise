import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "@/components/button";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { ReferenceCard } from "@/lesson/reference-card";
import { useLesson } from "@/screen-data/hooks";

/** One reference card on its own, opened from the Notes tab, with the way back to the full lesson. */
export default function NoteScreen() {
  const router = useRouter();
  const nodeId = routeParam(useLocalSearchParams().nodeId) ?? "";
  const lesson = useLesson(nodeId);
  return (
    <Screen>
      <View className="flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to notes"
          onPress={() => router.back()}
          className="h-12 w-12 items-center justify-center rounded-md border border-line bg-surface"
        >
          <Text className="text-xl font-bold text-ink">‹</Text>
        </Pressable>
        <Text className="flex-1 text-sm text-muted" numberOfLines={1}>
          {lesson?.title ?? ""}
        </Text>
      </View>
      <ScrollView className="flex-1" contentContainerClassName="pb-6">
        {lesson === undefined ? null : lesson.reference === undefined ? (
          <Text className="mt-6 text-base text-muted">This rung has no card.</Text>
        ) : (
          <>
            {lesson.useWhen === undefined ? null : (
              <Text className="mt-4 text-base text-ink">
                <Text className="font-bold">Use this when </Text>
                {lesson.useWhen}
              </Text>
            )}
            <ReferenceCard nodeId={nodeId} lessonTitle={lesson.title} reference={lesson.reference} />
          </>
        )}
      </ScrollView>
      <View className="border-t border-line pt-3">
        <Button
          label="Open lesson"
          variant="quiet"
          onPress={() => router.push(`/lesson/${encodeURIComponent(nodeId)}`)}
        />
      </View>
    </Screen>
  );
}
