import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { type NativeScrollEvent, Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "@/components/button";
import { ProgressBar } from "@/components/progress-bar";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { LessonContent } from "@/lesson/lesson-content";
import { readShare } from "@/lesson/reading";
import { ScrollLockContext } from "@/lesson/visuals/scroll-lock";
import { areaParam, areaQuery } from "@/path/next-item";
import { useLesson } from "@/screen-data/hooks";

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
          <View className="border-t border-line pt-3">
            <Button label="Start questions" onPress={() => router.replace(`/practice/${nodeId}${areaQuery(areaId)}`)} />
          </View>
        </>
      )}
    </Screen>
  );
}
