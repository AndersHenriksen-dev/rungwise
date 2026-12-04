import { useLocalSearchParams, useRouter } from "expo-router";
import { memo, useCallback, useState } from "react";
import { type NativeScrollEvent, Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "@/components/button";
import { Disclaimer } from "@/components/disclaimer";
import { ProgressBar } from "@/components/progress-bar";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { LessonBody } from "@/lesson/lesson-body";
import { readShare } from "@/lesson/reading";
import { ScrollLockContext } from "@/lesson/visuals/scroll-lock";
import { areaParam, areaQuery } from "@/path/next-item";
import { useLesson } from "@/screen-data/hooks";
import type { Lesson } from "@/screen-data/types";

/** The lesson text. Memoised, so moving the reading bar never re-renders or re-parses the body while scrolling. */
const LessonContent = memo(function LessonContent({ lesson }: { lesson: Lesson }) {
  return (
    <>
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
    </>
  );
});

export default function LessonScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const nodeId = routeParam(params.nodeId) ?? "";
  const areaId = areaParam(routeParam(params.area));
  const [read, setRead] = useState(0);
  // A visual's slider turns scrolling off while it is dragged, so a sideways drag is never taken over by the scroll.
  const [scrollLocked, setScrollLocked] = useState(false);
  const lesson = useLesson(nodeId);
  const onScroll = useCallback(
    (event: { nativeEvent: NativeScrollEvent }) => setRead(readShare(event.nativeEvent)),
    [],
  );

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
        <ProgressBar value={read} label="Reading progress" />
        <Text className="text-sm text-muted">{lesson === undefined ? "" : `${lesson.minutes} min`}</Text>
      </View>
      {lesson === undefined ? null : (
        <>
          <ScrollView
            testID="lesson-scroll"
            className="mt-4 flex-1"
            contentContainerClassName="pb-6"
            scrollEventThrottle={32}
            onScroll={onScroll}
            scrollEnabled={!scrollLocked}
          >
            <ScrollLockContext.Provider value={setScrollLocked}>
              <LessonContent lesson={lesson} />
            </ScrollLockContext.Provider>
          </ScrollView>
          <Button label="Start questions" onPress={() => router.replace(`/practice/${nodeId}${areaQuery(areaId)}`)} />
        </>
      )}
    </Screen>
  );
}
