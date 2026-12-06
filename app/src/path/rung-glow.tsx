import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, View } from "react-native";
import { nudge } from "@/components/celebrate";
import { Confetti } from "@/components/confetti";
import { useReduceMotion } from "@/components/use-juice";
import { useTheme } from "@/theme/theme";

/** A short wait after the path appears, in ms, so the eye has found the ladder before the rung lights up. */
const GLOW_DELAY_MS = 250;
/** How long the glow ring and the small burst last, in ms. */
const GLOW_MS = 900;
/** How big the rung grows at the top of its pop, as a scale factor. */
const POP_SCALE = 1.12;

/**
 * Wraps the rung I have just cleared: it pops, a green ring spreads from it and a small burst of confetti comes off it,
 * with a light tap. Without `active`, or with reduce motion on, it draws the rung as it is.
 */
export function RungGlow({ active, children }: { active: boolean; children: ReactNode }) {
  const reduceMotion = useReduceMotion();
  const { colors } = useTheme();
  const pop = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const [showing, setShowing] = useState(false);
  const confettiColors = useMemo(() => [colors.correct, colors.accent], [colors.correct, colors.accent]);

  useEffect(() => {
    if (!active || reduceMotion) return;
    let live = true;
    const start = setTimeout(() => {
      nudge();
      setShowing(true);
      glow.setValue(0);
      pop.setValue(POP_SCALE);
      Animated.parallel([
        Animated.spring(pop, { toValue: 1, friction: 3, tension: 160, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 1, duration: GLOW_MS, easing: Easing.linear, useNativeDriver: true }),
      ]).start(() => {
        if (live) setShowing(false);
      });
    }, GLOW_DELAY_MS);
    return () => {
      live = false;
      clearTimeout(start);
      pop.stopAnimation();
      glow.stopAnimation();
    };
  }, [active, reduceMotion, pop, glow]);

  const ringStyle = useMemo(
    () => ({
      position: "absolute" as const,
      left: 30,
      right: 30,
      top: 0,
      bottom: 0,
      borderRadius: 12,
      borderWidth: 3,
      borderColor: colors.correct,
      opacity: glow.interpolate({ inputRange: [0, 0.05, 0.6], outputRange: [0, 1, 0], extrapolate: "clamp" }),
      transform: [
        { scaleX: glow.interpolate({ inputRange: [0, 0.6], outputRange: [1, 1.15], extrapolate: "clamp" }) },
        { scaleY: glow.interpolate({ inputRange: [0, 0.6], outputRange: [1, 1.8], extrapolate: "clamp" }) },
      ],
    }),
    [glow, colors.correct],
  );

  return (
    <Animated.View style={{ zIndex: showing ? 1 : 0, transform: [{ scale: pop }] }}>
      {children}
      {showing ? (
        <>
          <Animated.View pointerEvents="none" style={ringStyle} />
          <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}>
            <Confetti progress={glow} colors={confettiColors} ringColor={colors.correct} small />
          </View>
        </>
      ) : null}
    </Animated.View>
  );
}
