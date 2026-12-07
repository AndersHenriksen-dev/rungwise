import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/screen";
import type { LegalSection } from "./copy";

/** A plain page of headed sections with a back button: the privacy policy and the account deletion page. */
export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: readonly LegalSection[];
}) {
  const router = useRouter();
  return (
    <Screen>
      <View className="flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          className="h-12 w-12 items-center justify-center rounded-md border border-line bg-surface"
        >
          <Text className="text-xl font-bold text-ink">‹</Text>
        </Pressable>
        <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-ink">
          {title}
        </Text>
      </View>
      <ScrollView className="mt-4 flex-1" contentContainerClassName="gap-4 pb-6">
        <Text className="text-sm text-muted">{intro}</Text>
        {sections.map((section) => (
          <View key={section.heading} className="gap-2">
            <Text accessibilityRole="header" className="text-base font-semibold text-ink">
              {section.heading}
            </Text>
            {section.paragraphs.map((paragraph) => (
              <Text key={paragraph} className="text-base text-ink">
                {paragraph}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
