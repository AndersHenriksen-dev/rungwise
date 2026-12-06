import { useState } from "react";
import { Modal, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { ScrollLockContext } from "@/components/scroll-lock";
import { useLesson } from "@/screen-data/hooks";
import { useTheme } from "@/theme/theme";
import { LessonContent } from "./lesson-content";

/**
 * A node's lesson over the current screen, to re-read and close again. The screen underneath stays mounted, so a recap
 * picks up at the same question, with any answer already chosen.
 */
export function LessonPeek({ nodeId, onClose }: { nodeId: string | null; onClose: () => void }) {
  const theme = useTheme();
  const lesson = useLesson(nodeId ?? "");
  const [scrollLocked, setScrollLocked] = useState(false);
  return (
    <Modal visible={nodeId !== null} animationType="slide" onRequestClose={onClose}>
      {/* A modal renders outside the themed root view, so it sets the colour variables again. */}
      <View style={theme.style} className="flex-1 bg-ground">
        <SafeAreaView style={{ flex: 1 }}>
          <View className="flex-1 px-5 pb-5 pt-4">
            <ScrollView className="flex-1" contentContainerClassName="pb-6" scrollEnabled={!scrollLocked}>
              {lesson === undefined ? (
                <Text className="text-base text-muted">This node has no lesson.</Text>
              ) : (
                <ScrollLockContext.Provider value={setScrollLocked}>
                  <LessonContent lesson={lesson} />
                </ScrollLockContext.Provider>
              )}
            </ScrollView>
            <Button label="Back to the recap" onPress={onClose} />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
