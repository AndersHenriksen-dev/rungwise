import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, View } from "react-native";
import { impact } from "@/components/celebrate";
import { BURSTS, Confetti } from "@/components/confetti";
import { useReduceMotion } from "@/components/use-juice";
import { useTheme } from "@/theme/theme";

/** A short wait after the path appears, in ms, so the eye has found the ladder before the rung lands. */
const STAMP_DELAY_MS = 250;
/** The stamp: the rung drops from this scale onto the ladder in STAMP_MS, then settles with a small bounce. */
const STAMP_FROM = 1.6;
const STAMP_MS = 140;
/** How long the ring, the dust, the burst and the rails filling last after the landing, in ms. */
const AFTER_MS = 900;
/** Dust puffs from each lower corner of the rung, and how far they drift, in dp. */
const PUFFS = 5;
const PUFF_REACH = 34;
/** Where the ladder's rails sit, in dp from each side; the same as the grey rails in `Ladder`. */
export const RAIL_INSET = 44;
const RAIL_WIDTH = 4;
/** How far a rung's rail piece reaches past it, in dp: half the gap between rungs, so pieces meet. */
const RAIL_OVERLAP = 6;

type Puff = { readonly dx: number; readonly dy: number; readonly size: number };

function puffsFor(side: 1 | -1): Puff[] {
  return Array.from({ length: PUFFS }, (_, index) => {
    const angle = (-10 - (index / (PUFFS - 1)) * 70) * (Math.PI / 180);
    const reach = PUFF_REACH * (0.6 + Math.random() * 0.6);
    return { dx: side * Math.cos(angle) * reach, dy: Math.sin(angle) * reach * 0.6, size: 8 + Math.random() * 8 };
  });
}

/** The green pieces of both rails beside a cleared rung. `style` can make them grow; without it they just show. */
export function RailPieces({ color, style }: { color: string; style?: object }) {
  return (
    <>
      {[{ left: RAIL_INSET }, { right: RAIL_INSET }].map((side) => (
        <Animated.View
          key={"left" in side ? "left" : "right"}
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: -RAIL_OVERLAP,
              bottom: -RAIL_OVERLAP,
              width: RAIL_WIDTH,
              backgroundColor: color,
              ...side,
            },
            style,
          ]}
        />
      ))}
    </>
  );
}

/**
 * Wraps the rung I have just cleared: it stamps down onto the ladder from above with a firm tap, kicks up dust from
 * its corners, sends out a green ring and a small spray of confetti, and the rails beside it fill green from below.
 * With reduce motion on, it draws the rung and its green rails as they are.
 */
export function RungGlow({ children }: { children: ReactNode }) {
  const reduceMotion = useReduceMotion();
  const { colors } = useTheme();
  const stamp = useRef(new Animated.Value(0)).current;
  const after = useRef(new Animated.Value(0)).current;
  const [showing, setShowing] = useState(false);
  const confettiColors = useMemo(() => [colors.correct, colors.accent], [colors.correct, colors.accent]);
  const puffs = useMemo(() => [...puffsFor(-1), ...puffsFor(1)], []);

  useEffect(() => {
    if (reduceMotion) {
      stamp.setValue(1);
      after.setValue(1);
      // Reduce motion can resolve after the stamp started, so the overlay must not be left mounted.
      setShowing(false);
      return;
    }
    let live = true;
    const start = setTimeout(() => {
      setShowing(true);
      after.setValue(0);
      Animated.timing(stamp, {
        toValue: 1,
        duration: STAMP_MS,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished || !live) return;
        impact();
        Animated.timing(after, { toValue: 1, duration: AFTER_MS, easing: Easing.linear, useNativeDriver: true }).start(
          () => {
            if (live) setShowing(false);
          },
        );
      });
    }, STAMP_DELAY_MS);
    return () => {
      live = false;
      clearTimeout(start);
      stamp.stopAnimation();
      after.stopAnimation();
    };
  }, [reduceMotion, stamp, after]);

  const styles = useMemo(
    () => ({
      rung: {
        opacity: stamp.interpolate({ inputRange: [0, 0.01, 1], outputRange: [0, 1, 1] }),
        transform: [
          // Lands, then squashes a little and springs back up, as a stamp does.
          {
            scale: Animated.add(
              stamp.interpolate({ inputRange: [0, 1], outputRange: [STAMP_FROM, 1] }),
              after.interpolate({
                inputRange: [0, 0.08, 0.2, 0.3],
                outputRange: [0, -0.06, 0.02, 0],
                extrapolate: "clamp",
              }),
            ),
          },
        ],
      },
      rails: {
        transformOrigin: "bottom" as const,
        transform: [
          { scaleY: after.interpolate({ inputRange: [0, 0.35], outputRange: [0, 1], extrapolate: "clamp" }) },
        ],
      },
      ring: {
        position: "absolute" as const,
        left: 30,
        right: 30,
        top: 0,
        bottom: 0,
        borderRadius: 12,
        borderWidth: 3,
        borderColor: colors.correct,
        opacity: after.interpolate({ inputRange: [0, 0.05, 0.6], outputRange: [0, 1, 0], extrapolate: "clamp" }),
        transform: [
          { scaleX: after.interpolate({ inputRange: [0, 0.6], outputRange: [1, 1.15], extrapolate: "clamp" }) },
          { scaleY: after.interpolate({ inputRange: [0, 0.6], outputRange: [1, 1.8], extrapolate: "clamp" }) },
        ],
      },
      puffs: puffs.map((puff, index) => ({
        position: "absolute" as const,
        // Half the puffs start at the rung's lower left corner, half at its lower right.
        ...(index < PUFFS ? { left: 30 } : { right: 30 }),
        bottom: -puff.size / 2,
        width: puff.size,
        height: puff.size,
        borderRadius: puff.size / 2,
        backgroundColor: colors.muted,
        opacity: after.interpolate({ inputRange: [0, 0.03, 0.5], outputRange: [0, 0.5, 0], extrapolate: "clamp" }),
        transform: [
          { translateX: after.interpolate({ inputRange: [0, 0.5], outputRange: [0, puff.dx], extrapolate: "clamp" }) },
          { translateY: after.interpolate({ inputRange: [0, 0.5], outputRange: [0, puff.dy], extrapolate: "clamp" }) },
          { scale: after.interpolate({ inputRange: [0, 0.5], outputRange: [0.5, 1.6], extrapolate: "clamp" }) },
        ],
      })),
    }),
    [stamp, after, puffs, colors.correct, colors.muted],
  );

  return (
    <View style={{ zIndex: showing ? 1 : 0 }}>
      <RailPieces color={colors.correct} style={styles.rails} />
      <Animated.View style={styles.rung}>{children}</Animated.View>
      {showing ? (
        <>
          <Animated.View pointerEvents="none" style={styles.ring} />
          {styles.puffs.map((style, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the puffs are fixed for the glow's whole life.
            <Animated.View key={index} pointerEvents="none" style={style} />
          ))}
          <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}>
            <Confetti progress={after} colors={confettiColors} ringColor={colors.correct} shape={BURSTS.rung} />
          </View>
        </>
      ) : null}
    </View>
  );
}
