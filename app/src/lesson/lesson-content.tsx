import { memo } from "react";
import { Text, View } from "react-native";
import { Disclaimer } from "@/components/disclaimer";
import type { Lesson } from "@/screen-data/types";
import { LessonBody } from "./lesson-body";

/** The lesson text. Memoised, so moving the reading bar never re-renders or re-parses the body while scrolling. */
export const LessonContent = memo(function LessonContent({ lesson }: { lesson: Lesson }) {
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
