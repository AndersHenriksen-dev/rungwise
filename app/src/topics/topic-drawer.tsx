import { useEffect, useRef } from "react";
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import type { TopicView } from "@/screen-data/types";
import { themeStyle } from "@/theme/theme";
import { TopicCard } from "./topic-card";

/** The drawer takes 84% of the screen, at most 360 px; a swipe of 40 px to the left closes it. */
const WIDTH_SHARE = 0.84;
const MAX_WIDTH = 360;
const SWIPE_CLOSE = 40;
const SLIDE_MS = 220;

/**
 * The topics, sliding in from the left over a dimmed screen. Picking a topic hands it up and closes the drawer;
 * tapping outside, swiping left or the back button closes it without a change.
 */
export function TopicDrawer({
  open,
  topics,
  current,
  onPick,
  onClose,
}: {
  open: boolean;
  topics: readonly TopicView[];
  current: string;
  onPick: (topicId: string) => void;
  onClose: () => void;
}) {
  const { width } = useWindowDimensions();
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const drawerWidth = Math.min(width * WIDTH_SHARE, MAX_WIDTH);
  const offset = useRef(new Animated.Value(-drawerWidth)).current;
  useEffect(() => {
    if (open) {
      offset.setValue(-drawerWidth);
      Animated.timing(offset, { toValue: 0, duration: SLIDE_MS, useNativeDriver: true }).start();
    }
  }, [open, offset, drawerWidth]);
  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => gesture.dx < -10 && Math.abs(gesture.dy) < Math.abs(gesture.dx),
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < -SWIPE_CLOSE) onClose();
      },
    }),
  ).current;

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      {/* A modal renders outside the themed root view, so it sets the colour variables again. */}
      <View className="flex-1 flex-row" style={themeStyle(scheme)}>
        <Animated.View
          {...swipe.panHandlers}
          accessibilityViewIsModal
          style={{ width: drawerWidth, transform: [{ translateX: offset }] }}
        >
          {/* NativeWind styles plain views only, so the classes sit on a view inside the animated one. */}
          <View className="h-full gap-3 border-r border-line bg-ground px-4 pt-14">
            <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
              Topics
            </Text>
            <Text className="text-sm text-muted">Pick what to study. Your progress stays per topic.</Text>
            {topics.map((topic) => (
              <TopicCard key={topic.id} topic={topic} current={topic.id === current} onPick={onPick} />
            ))}
          </View>
        </Animated.View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close topics"
          onPress={onClose}
          className="flex-1 bg-ink/35"
        />
      </View>
    </Modal>
  );
}
