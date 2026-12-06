import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, type LayoutChangeEvent, View } from "react-native";

/** Shells in one show. Each has about 25 views, so 4 add about 100 views to the moment. */
const SHELLS = 4;
/** One shell's life, in ms: the rocket climbs for the first ROCKET_SHARE of it, the rest is the bang and the fall. */
const SHELL_MS = 1150;
const ROCKET_SHARE = 0.22;
/** When each shell goes up after the show starts, in ms, before a random nudge of up to SHELL_JITTER_MS. */
const SHELL_DELAYS_MS = [0, 170, 360, 540] as const;
const SHELL_JITTER_MS = 60;
/** Sparks per shell, and how far they fly, in dp. */
const SPARKS = 22;
const MIN_SPARK_REACH = 55;
const MAX_SPARK_REACH = 100;
/** How far gravity pulls the sparks down by the end, in dp. */
const SPARK_DROP = 55;
/** Where rockets start and where shells burst, as shares of the area's height from the top. */
const LAUNCH_Y = 0.62;
const BURST_Y_RANGE = [0.08, 0.36] as const;
/** Points along the rocket's climb, as shares of the climb. */
const ROCKET_STEPS = [0, 0.2, 0.4, 0.6, 0.8, 1] as const;
/** Points along a spark's flight. */
const STEPS = [ROCKET_SHARE, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;

type Spark = {
  readonly angle: number;
  readonly reach: number;
  readonly streak: boolean;
  readonly twinkle: boolean;
  readonly color: string;
};

export type Shell = {
  /** Where it bursts, as shares of the area's width and height. */
  readonly x: number;
  readonly y: number;
  readonly delayMs: number;
  readonly sparks: readonly Spark[];
};

/**
 * A show of shells at different places and times. The x positions are spread over the width in shuffled slots, so
 * shells never stack, and every spark's angle, reach, look and colour is random.
 *
 * @param colors Spark colours; each shell takes two of them.
 * @param random A source of numbers in [0, 1), so a test can pass a fixed one.
 */
export function planShow(colors: readonly string[], random: () => number = Math.random): Shell[] {
  // A Fisher-Yates shuffle of the width's slots, so each shell gets its own part of the sky.
  const slots = Array.from({ length: SHELLS }, (_, index) => index);
  for (let index = slots.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [slots[index], slots[other]] = [slots[other] ?? 0, slots[index] ?? 0];
  }
  return slots.map((slot, index) => {
    const pair = [
      colors[Math.floor(random() * colors.length)] ?? "#ffffff",
      colors[Math.floor(random() * colors.length)] ?? "#ffffff",
    ];
    return {
      x: 0.12 + ((slot + 0.2 + random() * 0.6) / SHELLS) * 0.76,
      y: BURST_Y_RANGE[0] + random() * (BURST_Y_RANGE[1] - BURST_Y_RANGE[0]),
      delayMs: (SHELL_DELAYS_MS[index] ?? 0) + random() * SHELL_JITTER_MS,
      sparks: Array.from({ length: SPARKS }, (_, spark) => ({
        angle: ((spark + random() * 0.8) / SPARKS) * Math.PI * 2,
        reach: MIN_SPARK_REACH + random() * (MAX_SPARK_REACH - MIN_SPARK_REACH),
        streak: random() < 0.4,
        twinkle: random() < 0.5,
        color: pair[spark % 2] ?? "#ffffff",
      })),
    };
  });
}

/** Where a spark is at a point `t` of its shell's life, relative to the burst point. */
export function sparkAt(spark: Spark, t: number): { x: number; y: number } {
  const local = Math.max(0, (t - ROCKET_SHARE) / (1 - ROCKET_SHARE));
  const out = 1 - (1 - local) ** 3;
  return {
    x: Math.cos(spark.angle) * spark.reach * out,
    y: Math.sin(spark.angle) * spark.reach * out + SPARK_DROP * local * local,
  };
}

const SparkView = memo(function SparkView({ spark, progress }: { spark: Spark; progress: Animated.Value }) {
  const style = useMemo(() => {
    const points = STEPS.map((t) => sparkAt(spark, t));
    const width = spark.streak ? 3 : 5;
    const height = spark.streak ? 12 : 5;
    return {
      position: "absolute",
      width,
      height,
      marginLeft: -width / 2,
      marginTop: -height / 2,
      borderRadius: 2,
      backgroundColor: spark.color,
      opacity: progress.interpolate(
        spark.twinkle
          ? {
              inputRange: [0, ROCKET_SHARE - 0.001, ROCKET_SHARE, 0.62, 0.7, 0.76, 0.84, 0.9, 1],
              outputRange: [0, 0, 1, 1, 0.2, 1, 0.25, 0.9, 0],
            }
          : { inputRange: [0, ROCKET_SHARE - 0.001, ROCKET_SHARE, 0.65, 1], outputRange: [0, 0, 1, 1, 0] },
      ),
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [...STEPS],
            outputRange: points.map((p) => p.x),
            extrapolate: "clamp",
          }),
        },
        {
          translateY: progress.interpolate({
            inputRange: [...STEPS],
            outputRange: points.map((p) => p.y),
            extrapolate: "clamp",
          }),
        },
        // A streak points the way it flies.
        { rotate: `${(spark.angle * 180) / Math.PI + 90}deg` },
      ],
    } as const;
  }, [spark, progress]);
  return <Animated.View style={style} />;
});

/** One shell: a rocket with a short trail climbs to the burst point, flashes, and throws its sparks. */
function ShellView({
  shell,
  progress,
  width,
  height,
}: {
  shell: Shell;
  progress: Animated.Value;
  width: number;
  height: number;
}) {
  const rise = (LAUNCH_Y - shell.y) * height;
  const styles = useMemo(
    () => ({
      origin: { position: "absolute" as const, left: shell.x * width, top: shell.y * height, width: 0, height: 0 },
      rocket: {
        position: "absolute" as const,
        width: 3,
        height: 18,
        marginLeft: -1.5,
        borderRadius: 2,
        backgroundColor: shell.sparks[0]?.color ?? "#ffffff",
        opacity: progress.interpolate({
          inputRange: [0, 0.02, ROCKET_SHARE - 0.02, ROCKET_SHARE],
          outputRange: [0, 1, 1, 0],
          extrapolate: "clamp",
        }),
        transform: [
          {
            // The climb slows towards the top. The native driver ignores an interpolation's easing, so the curve is
            // sampled into the ranges instead.
            translateY: progress.interpolate({
              inputRange: ROCKET_STEPS.map((step) => step * ROCKET_SHARE),
              outputRange: ROCKET_STEPS.map((step) => rise * (1 - Easing.out(Easing.quad)(step))),
              extrapolate: "clamp",
            }),
          },
        ],
      },
      flash: {
        position: "absolute" as const,
        width: 36,
        height: 36,
        marginLeft: -18,
        marginTop: -18,
        borderRadius: 18,
        backgroundColor: "#ffffff",
        opacity: progress.interpolate({
          inputRange: [0, ROCKET_SHARE - 0.001, ROCKET_SHARE, 0.4],
          outputRange: [0, 0, 0.9, 0],
          extrapolate: "clamp",
        }),
        transform: [
          {
            scale: progress.interpolate({
              inputRange: [ROCKET_SHARE, 0.4],
              outputRange: [0.3, 2.6],
              extrapolate: "clamp",
            }),
          },
        ],
      },
    }),
    [shell, progress, width, height, rise],
  );
  return (
    <View style={styles.origin}>
      <Animated.View style={styles.rocket} />
      <Animated.View style={styles.flash} />
      {shell.sparks.map((spark, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a shell's sparks are fixed for its whole life.
        <SparkView key={index} spark={spark} progress={progress} />
      ))}
    </View>
  );
}

/**
 * A fireworks show over the area above the score card, which is otherwise empty at the big moment. Mount it early and
 * set `go` when the show should start: it plays once, calls `onBang` as each shell bursts (for a tap in the hand), and
 * stops everything if unmounted early.
 * Decorative only: hidden from touch and screen readers.
 */
export function Fireworks({ colors, go, onBang }: { colors: readonly string[]; go: boolean; onBang?: () => void }) {
  // Planned once, so a new colours array from the parent can never restart the show mid-flight.
  const [shells] = useState(() => planShow(colors));
  const progresses = useRef(shells.map(() => new Animated.Value(0))).current;
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const bang = useRef(onBang);
  bang.current = onBang;

  useEffect(() => {
    if (size === null || !go) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    shells.forEach((shell, index) => {
      const progress = progresses[index];
      if (progress === undefined) return;
      timers.push(
        setTimeout(() => {
          Animated.timing(progress, {
            toValue: 1,
            duration: SHELL_MS,
            easing: Easing.linear,
            useNativeDriver: true,
          }).start();
        }, shell.delayMs),
        setTimeout(() => bang.current?.(), shell.delayMs + SHELL_MS * ROCKET_SHARE),
      );
    });
    return () => {
      for (const timer of timers) clearTimeout(timer);
      for (const progress of progresses) progress.stopAnimation();
    };
  }, [size, go, shells, progresses]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    // A first layout can report 0 by 0 before the screen is sized; wait for a real size.
    if (size === null && width > 0 && height > 0) setSize({ width, height });
  };

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={onLayout}
      style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
    >
      {size === null
        ? null
        : shells.map((shell, index) => {
            const progress = progresses[index];
            return progress === undefined ? null : (
              // biome-ignore lint/suspicious/noArrayIndexKey: the show's shells are fixed for its whole life.
              <ShellView key={index} shell={shell} progress={progress} width={size.width} height={size.height} />
            );
          })}
    </View>
  );
}
