import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "@/components/button";
import { Disclaimer } from "@/components/disclaimer";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { LessonBody } from "@/lesson/lesson-body";
import { useRepositoryValue } from "@/screen-data/repository-context";

export default function LessonScreen() {
  const router = useRouter();
  const nodeId = routeParam(useLocalSearchParams().nodeId) ?? "";
  const lesson = useRepositoryValue((repository) => repository.getLesson(nodeId), `lesson:${nodeId}`);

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
        <Text className="text-sm text-muted">{lesson === undefined ? "" : `${lesson.minutes} min read`}</Text>
      </View>
      {lesson === undefined ? null : (
        <>
          <ScrollView className="mt-4 flex-1" contentContainerClassName="pb-6">
            <Text accessibilityRole="header" className="text-3xl font-bold text-ink">
              {lesson.title}
            </Text>
            <View className="mt-4">
              <LessonBody markdown={lesson.body} />
            </View>
            {lesson.sources.length === 0 ? null : (
              <View className="mt-6 gap-1 border-t border-line pt-4">
                <Text className="text-sm font-semibold text-muted">Sources</Text>
                {lesson.sources.map((source) => (
                  <Text key={source.url} className="text-sm text-muted">
                    {source.title}, {source.publisher}
                  </Text>
                ))}
                {lesson.validAsOf === undefined ? null : (
                  <Text className="text-sm text-muted">Valid as of {lesson.validAsOf}</Text>
                )}
              </View>
            )}
            <Disclaimer />
          </ScrollView>
          <Button label="Start questions" onPress={() => router.replace(`/practice/${nodeId}`)} />
        </>
      )}
    </Screen>
  );
}
