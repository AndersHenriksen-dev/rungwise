import { useMemo } from "react";
import { Animated, Text, View } from "react-native";

/** The two colour fringes that split from the banner as it lands, like a chromatic aberration in a game. */
const FRINGES = [
  { color: "#ff2d75", offset: -7 },
  { color: "#22d3ee", offset: 7 },
] as const;
/** How big the banner starts before it slams down to size, as a scale factor. */
const SLAM_FROM = 2.8;
/** The banner's resting tilt, in degrees: a little crooked reads as loud. */
const TILT_DEG = -4;

/** One line, shrunk to fit a narrow phone or a large font, so the fringes always line up with the label. */
const FIT = { numberOfLines: 1, adjustsFontSizeToFit: true, maxFontSizeMultiplier: 1.2 } as const;

const LABEL_STYLE = { fontSize: 34, fontWeight: "900", letterSpacing: 1, textAlign: "center" } as const;

/**
 * "Rung cleared!" slammed down above the score card: it lands from almost three times its size with an overshoot, and
 * two colour fringes split off it and snap back. `progress` runs from 0 to 1 (a spring, so it overshoots). Decorative
 * only: screen readers already have the card's title.
 */
export function ClearedBanner({ label, progress, color }: { label: string; progress: Animated.Value; color: string }) {
  const style = useMemo(
    () => ({
      opacity: progress.interpolate({ inputRange: [0, 0.15], outputRange: [0, 1], extrapolate: "clamp" }),
      transform: [
        // The spring overshoots past 1, which squashes the banner a little below size before it settles.
        {
          scale: progress.interpolate({
            inputRange: [0, 1, 1.5],
            outputRange: [SLAM_FROM, 1, 0.85],
            extrapolate: "clamp",
          }),
        },
        { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: [`${TILT_DEG * 3}deg`, `${TILT_DEG}deg`] }) },
      ],
    }),
    [progress],
  );
  const fringes = useMemo(
    () =>
      FRINGES.map(({ color: fringe, offset }) => ({
        fringe,
        style: {
          position: "absolute" as const,
          left: 0,
          right: 0,
          opacity: progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.9, 0.7, 0], extrapolate: "clamp" }),
          transform: [
            { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [offset * 2, 0] }) },
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-offset / 2, 0] }) },
          ],
        },
      })),
    [progress],
  );
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", left: 8, right: 8, top: -96, alignItems: "center" }}
    >
      <Animated.View style={style}>
        {fringes.map(({ fringe, style: fringeStyle }) => (
          <Animated.Text key={fringe} {...FIT} style={[LABEL_STYLE, fringeStyle, { color: fringe }]}>
            {label}
          </Animated.Text>
        ))}
        <Text {...FIT} style={[LABEL_STYLE, { color }]}>
          {label}
        </Text>
      </Animated.View>
    </View>
  );
}
