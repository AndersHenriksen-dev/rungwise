import { useEffect, useRef } from "react";
import { Animated, Easing, Text, View } from "react-native";
import { Button } from "./button";
import { celebrate, prepareCelebration } from "./celebrate";

/** How long the bounce plays before the path opens, in ms: long enough to feel, short enough not to wait on. */
const LEAVE_DELAY_MS = 420;
/** How far the card grows at the top of the bounce, as a scale factor. */
const BOUNCE_SCALE = 1.06;
/** How far the card jumps up at the top of the bounce, in dp. */
const BOUNCE_LIFT = 12;

/** The card's pop on arrival and its jump on the done press, both on the native driver so they stay smooth. */
function useBounce(celebrating: boolean) {
  const appear = useRef(new Animated.Value(celebrating ? 0 : 1)).current;
  const jump = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!celebrating) return;
    prepareCelebration();
    Animated.spring(appear, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [celebrating, appear]);
  const play = () =>
    Animated.sequence([
      Animated.timing(jump, { toValue: 1, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      // A loose spring overshoots past rest, which is what makes it read as a bounce rather than a nudge.
      Animated.spring(jump, { toValue: 0, friction: 3, tension: 160, useNativeDriver: true }),
    ]).start();
  const style = {
    opacity: appear,
    transform: [
      { scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
      { scale: jump.interpolate({ inputRange: [0, 1], outputRange: [1, BOUNCE_SCALE] }) },
      { translateY: jump.interpolate({ inputRange: [0, 1], outputRange: [0, -BOUNCE_LIFT] }) },
    ],
  };
  return { style, play };
}

/**
 * The end of a session: how it went in one number and one sentence, and the way back to the path. With `celebrate`,
 * for a passed sitting or checkpoint, the card pops in, and the done press gives a tap, a chime and a bounce before
 * the path opens.
 */
export function SessionSummary({
  title,
  message,
  correct,
  total,
  doneLabel = "Back to the path",
  celebrate: celebrating = false,
  onDone,
}: {
  title: string;
  message: string;
  correct: number;
  total: number;
  doneLabel?: string;
  celebrate?: boolean;
  onDone: () => void;
}) {
  const bounce = useBounce(celebrating);
  const leaving = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (leaving.current !== null) clearTimeout(leaving.current);
    },
    [],
  );
  const finish = () => {
    if (!celebrating) return onDone();
    // A second press during the bounce would leave twice.
    if (leaving.current !== null) return;
    celebrate();
    bounce.play();
    leaving.current = setTimeout(onDone, LEAVE_DELAY_MS);
  };
  return (
    <View className="flex-1 justify-end gap-4">
      <Animated.View style={bounce.style}>
        <View className="gap-2 rounded-xl bg-ink p-5">
          <Text accessibilityRole="header" className="text-2xl font-bold text-inverse">
            {title}
          </Text>
          <Text className="text-4xl font-bold text-accent">
            {correct} / {total}
          </Text>
          <Text className="text-base text-inverse opacity-80">{message}</Text>
        </View>
      </Animated.View>
      <Button label={doneLabel} variant={celebrating ? "correct" : "primary"} onPress={finish} />
    </View>
  );
}
