import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "@/components/button";
import { INTRO_BUTTONS, type IntroPage } from "./copy";

function Dots({ count, current }: { count: number; current: number }) {
  return (
    <View accessible accessibilityLabel={`Page ${current + 1} of ${count}`} className="flex-row items-center gap-2">
      {Array.from({ length: count }, (_, index) => (
        <View
          // biome-ignore lint/suspicious/noArrayIndexKey: the dots are positions, the index is their identity.
          key={index}
          className={`h-2 rounded-full ${index === current ? "w-6 bg-ink" : "w-2 bg-line"}`}
        />
      ))}
    </View>
  );
}

/** One page of the intro: a heading, its paragraphs, Skip at the top and Next (or the finish) at the bottom. */
export function IntroPageView({
  page,
  index,
  count,
  onNext,
  onSkip,
}: {
  page: IntroPage;
  index: number;
  count: number;
  onNext: () => void;
  onSkip: () => void;
}) {
  const last = index === count - 1;
  return (
    <View className="flex-1">
      <View className="min-h-12 flex-row items-center justify-between">
        <Dots count={count} current={index} />
        {/* On the last page the finish button already does what Skip would. */}
        {last ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={INTRO_BUTTONS.skip}
            onPress={onSkip}
            className="min-h-12 min-w-12 items-center justify-center px-2"
          >
            <Text className="text-base font-semibold text-muted">{INTRO_BUTTONS.skip}</Text>
          </Pressable>
        )}
      </View>
      {/* Scrolls when a small screen or a large font size will not fit the text. */}
      <ScrollView className="flex-1" contentContainerClassName="grow justify-center gap-4 py-4">
        <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
          {page.title}
        </Text>
        {page.paragraphs.map((paragraph) => (
          <Text key={paragraph} className="text-lg leading-7 text-ink">
            {paragraph}
          </Text>
        ))}
      </ScrollView>
      <Button
        label={last ? INTRO_BUTTONS.finish : INTRO_BUTTONS.next}
        variant={last ? "accent" : "primary"}
        onPress={onNext}
      />
    </View>
  );
}
