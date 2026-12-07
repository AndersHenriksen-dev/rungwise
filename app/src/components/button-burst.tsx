import { useId, useMemo } from "react";
import { Animated, StyleSheet, View } from "react-native";
import Svg, { ClipPath, Defs, Path, Polygon, Rect } from "react-native-svg";

/** How many stages the cracks grow in, and the share of the charge at which each one appears. */
export const CRACK_STAGES = 4;
const CRACK_STARTS = [0.42, 0.56, 0.7, 0.82] as const;
/** Main cracks from the tap. Most run sideways, because the button is about seven times wider than it is tall. */
const MAIN_CRACKS = 7;
/** The length of one crack segment, in dp, and how far each turns, in radians. */
const SEGMENT_DP = { min: 10, max: 22 } as const;
const TURN = 0.45;
/** How far a crack's course wanders per segment, in radians, and the most segments one main crack has. */
const DRIFT = 0.15;
const MAX_STEPS = 60;
/** The steepest a main crack starts out, in radians from sideways (about 35 degrees). */
const MAX_TILT = 0.6;
/** The chance that a segment of a main crack splits off a shorter branch. */
const BRANCH_CHANCE = 0.2;
/** Rings that close in on the tap during the charge, and how far out they start, in dp. */
const RINGS = 3;
const RING_FROM_DP = 150;
/** Sparks pulled in to the tap, and how far out they start, in dp. */
const SPARKS = 12;
const SPARK_FROM_DP = { min: 70, max: 170 } as const;
/** Shards the button bursts into, and how far they fly, in dp. */
const SHARDS = 22;
const SHARD_FLY_DP = { min: 70, max: 190 } as const;
const SHARD_SIZE_DP = { min: 14, max: 34 } as const;
/** The button's corner radius, the same as `rounded-lg` in the theme tokens. */
const RADIUS = 14;

export type Point = { readonly x: number; readonly y: number };
export type Size = { readonly width: number; readonly height: number };

const between = (random: () => number, range: { min: number; max: number }) =>
  range.min + random() * (range.max - range.min);

/**
 * The cracks across the button, from the tap out to every edge, as one SVG path per stage. Each segment belongs to the
 * stage its far end reaches, measured from the tap, so the cracks grow outwards stage by stage and the last stage
 * reaches the far ends of the button.
 *
 * @param random A source of numbers in [0, 1), so a test can pass a fixed one.
 */
export function crackStages(tap: Point, size: Size, random: () => number = Math.random): string[] {
  const reach = Math.max(
    Math.hypot(tap.x, tap.y),
    Math.hypot(size.width - tap.x, tap.y),
    Math.hypot(tap.x, size.height - tap.y),
    Math.hypot(size.width - tap.x, size.height - tap.y),
  );
  const stages: string[][] = Array.from({ length: CRACK_STAGES }, () => []);
  const across = (point: Point) => point.x >= -4 && point.x <= size.width + 4;
  const walk = (start: Point, heading: number, limit: number, branch: boolean) => {
    let point = start;
    let course = heading;
    for (let step = 0; step < limit && across(point); step++) {
      course += (random() - 0.5) * DRIFT;
      const angle = course + (random() - 0.5) * TURN * 2;
      const length = between(random, SEGMENT_DP);
      let next = { x: point.x + Math.cos(angle) * length, y: point.y + Math.sin(angle) * length };
      // A crack that meets the top or bottom edge glances off it, so every main crack runs on to the button's end.
      if (next.y < 0 || next.y > size.height) {
        course = -course;
        next = { x: next.x, y: Math.min(Math.max(next.y, 0), size.height) };
      }
      const stage = Math.min(CRACK_STAGES - 1, Math.floor((Math.hypot(next.x - tap.x, next.y - tap.y) / reach) * 4));
      stages[stage]?.push(`M${point.x.toFixed(1)} ${point.y.toFixed(1)} L${next.x.toFixed(1)} ${next.y.toFixed(1)}`);
      if (branch && random() < BRANCH_CHANCE) {
        walk(next, angle + (random() < 0.5 ? -1 : 1) * (0.5 + random() * 0.6), 4, false);
      }
      point = next;
    }
  };
  for (let index = 0; index < MAIN_CRACKS; index++) {
    // Every main crack leaves within MAX_TILT of sideways, so each one crosses to an end of the button.
    const around = ((index + random() * 0.6) / MAIN_CRACKS) * Math.PI * 2;
    const tilt = Math.sin(around) * MAX_TILT;
    const heading = Math.cos(around) >= 0 ? tilt : Math.PI - tilt;
    walk(tap, heading, MAX_STEPS, true);
  }
  return stages.map((parts) => parts.join(" "));
}

type Shard = {
  readonly x: number;
  readonly y: number;
  readonly points: string;
  readonly size: number;
  readonly dx: number;
  readonly dy: number;
  readonly turn: number;
};

/** The pieces the button bursts into: triangles spread over the button, each flying away from the tap. */
export function makeShards(tap: Point, size: Size, random: () => number = Math.random): Shard[] {
  return Array.from({ length: SHARDS }, () => {
    const x = random() * size.width;
    const y = random() * size.height;
    const away = Math.atan2(y - tap.y + (random() - 0.5) * 20, x - tap.x + (random() - 0.5) * 20);
    const fly = between(random, SHARD_FLY_DP);
    const shardSize = between(random, SHARD_SIZE_DP);
    const corner = (turn: number) => {
      const angle = turn + (random() - 0.5) * 0.8;
      const radius = (shardSize / 2) * (0.6 + random() * 0.4);
      return `${(shardSize / 2 + Math.cos(angle) * radius).toFixed(1)},${(shardSize / 2 + Math.sin(angle) * radius).toFixed(1)}`;
    };
    return {
      x,
      y,
      size: shardSize,
      points: [corner(0), corner(2.1), corner(4.2)].join(" "),
      dx: Math.cos(away) * fly,
      // Shards lean upwards, so they fly up into the release and not off the bottom of the screen.
      dy: Math.sin(away) * fly * 0.4 - fly * 0.5,
      turn: (random() - 0.5) * 720,
    };
  });
}

/** One stage of the cracks, clipped to the button's rounded shape. Each Svg holds its own clip, as native needs. */
function CrackPath({
  id,
  d,
  size,
  color,
  width,
  opacity,
}: {
  id: string;
  d: string;
  size: Size;
  color: string;
  width: number;
  opacity: number;
}) {
  return (
    <Svg width={size.width} height={size.height}>
      <Defs>
        <ClipPath id={id}>
          <Rect x={0} y={0} width={size.width} height={size.height} rx={RADIUS} />
        </ClipPath>
      </Defs>
      <Path
        d={d}
        stroke={color}
        strokeOpacity={opacity}
        strokeWidth={width}
        strokeLinecap="round"
        fill="none"
        clipPath={`url(#${id})`}
      />
    </Svg>
  );
}

/**
 * The charge and the burst, drawn over the done button. `charge` runs 0 to 1 over the wind-up: a mark where the
 * finger landed, rings and sparks pulled in to it, then cracks that grow from it to every edge with light in them.
 * `burst` runs 0 to 1 after the impact: the button's pieces fly off. Hidden from touch and screen readers.
 */
export function ButtonBurst({
  tap,
  size,
  charge,
  burst,
  glowColor,
  shardColor,
  part,
}: {
  /** The charge (mark, rings, sparks, cracks) moves with the button; the shards fly free of it, so each is drawn apart. */
  part: "charge" | "shards";
  tap: Point;
  size: Size;
  charge: Animated.Value;
  burst: Animated.Value;
  glowColor: string;
  shardColor: string;
}) {
  const drawing = useMemo(
    () => ({
      cracks: crackStages(tap, size),
      shards: makeShards(tap, size),
      sparks: Array.from({ length: SPARKS }, (_, index) => {
        const angle = ((index + Math.random() * 0.7) / SPARKS) * Math.PI * 2;
        const from = between(Math.random, SPARK_FROM_DP);
        return { dx: Math.cos(angle) * from, dy: Math.sin(angle) * from, start: 0.08 + Math.random() * 0.25 };
      }),
    }),
    [tap, size],
  );

  const styles = useMemo(() => {
    const charging = burst.interpolate({ inputRange: [0, 0.01], outputRange: [1, 0], extrapolate: "clamp" });
    return {
      charging,
      mark: {
        position: "absolute" as const,
        left: tap.x - 8,
        top: tap.y - 8,
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: "#ffffff",
        transform: [{ scale: charge.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0.4, 1, 1.4, 2.2] }) }],
      },
      touchRing: {
        position: "absolute" as const,
        left: tap.x - 20,
        top: tap.y - 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 3,
        borderColor: "#ffffff",
        opacity: charge.interpolate({ inputRange: [0, 0.03, 0.2], outputRange: [0, 1, 0], extrapolate: "clamp" }),
        transform: [
          { scale: charge.interpolate({ inputRange: [0, 0.2], outputRange: [0.5, 1.6], extrapolate: "clamp" }) },
        ],
      },
      rings: Array.from({ length: RINGS }, (_, index) => {
        const start = 0.1 + index * 0.12;
        const end = start + 0.35;
        return {
          position: "absolute" as const,
          left: tap.x - RING_FROM_DP,
          top: tap.y - RING_FROM_DP,
          width: RING_FROM_DP * 2,
          height: RING_FROM_DP * 2,
          borderRadius: RING_FROM_DP,
          borderWidth: 3,
          borderColor: glowColor,
          opacity: charge.interpolate({
            inputRange: [start, start + 0.05, end - 0.05, end],
            outputRange: [0, 0.9, 0.9, 0],
            extrapolate: "clamp",
          }),
          transform: [
            { scale: charge.interpolate({ inputRange: [start, end], outputRange: [1, 0.08], extrapolate: "clamp" }) },
          ],
        };
      }),
      sparks: drawing.sparks.map((spark) => {
        const end = spark.start + 0.3;
        return {
          position: "absolute" as const,
          left: tap.x - 3,
          top: tap.y - 3,
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: glowColor,
          opacity: charge.interpolate({
            inputRange: [spark.start, spark.start + 0.04, end - 0.04, end],
            outputRange: [0, 1, 1, 0],
            extrapolate: "clamp",
          }),
          transform: [
            {
              translateX: charge.interpolate({
                inputRange: [spark.start, end],
                outputRange: [spark.dx, 0],
                extrapolate: "clamp",
              }),
            },
            {
              translateY: charge.interpolate({
                inputRange: [spark.start, end],
                outputRange: [spark.dy, 0],
                extrapolate: "clamp",
              }),
            },
          ],
        };
      }),
      cracks: CRACK_STARTS.map((start) => ({
        opacity: charge.interpolate({ inputRange: [start, start + 0.04], outputRange: [0, 1], extrapolate: "clamp" }),
      })),
      // The light in the cracks swells towards the hit.
      leak: {
        opacity: charge.interpolate({ inputRange: [0.42, 1], outputRange: [0.35, 1], extrapolate: "clamp" }),
      },
      shards: drawing.shards.map((shard) => ({
        position: "absolute" as const,
        left: shard.x - shard.size / 2,
        top: shard.y - shard.size / 2,
        width: shard.size,
        height: shard.size,
        opacity: burst.interpolate({ inputRange: [0, 0.01, 0.6, 1], outputRange: [0, 1, 1, 0], extrapolate: "clamp" }),
        transform: [
          { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, shard.dx] }) },
          // Sampled, so the fall after the rise survives the native driver, which ignores easing inside interpolate.
          {
            translateY: burst.interpolate({
              inputRange: [0, 0.25, 0.5, 0.75, 1],
              outputRange: [0, shard.dy * 0.55, shard.dy * 0.85, shard.dy * 0.95, shard.dy * 0.9],
            }),
          },
          {
            rotate: burst.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${shard.turn}deg`] }),
          },
        ],
      })),
    };
  }, [tap, charge, burst, drawing, glowColor]);

  const clip = `button-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      {part === "charge" ? (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: styles.charging }]}>
          {drawing.cracks.map((path, index) => (
            <Animated.View
              // biome-ignore lint/suspicious/noArrayIndexKey: the stages are fixed for the burst's whole life.
              key={index}
              style={[StyleSheet.absoluteFill, styles.cracks[index]]}
            >
              <Animated.View style={[StyleSheet.absoluteFill, styles.leak]}>
                <CrackPath
                  id={`${clip}-${index}-leak`}
                  d={path}
                  size={size}
                  color={glowColor}
                  width={6}
                  opacity={0.55}
                />
              </Animated.View>
              <CrackPath id={`${clip}-${index}`} d={path} size={size} color="#ffffff" width={2} opacity={1} />
            </Animated.View>
          ))}
          <Animated.View style={styles.touchRing} />
          {styles.rings.map((style, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the rings are fixed for the burst's whole life.
            <Animated.View key={index} style={style} />
          ))}
          {styles.sparks.map((style, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the sparks are fixed for the burst's whole life.
            <Animated.View key={index} style={style} />
          ))}
          <Animated.View style={styles.mark} />
        </Animated.View>
      ) : null}
      {part === "shards"
        ? drawing.shards.map((shard, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the shards are fixed for the burst's whole life.
            <Animated.View key={index} style={styles.shards[index]}>
              <Svg width={shard.size} height={shard.size}>
                <Polygon points={shard.points} fill={shardColor} />
              </Svg>
            </Animated.View>
          ))
        : null}
    </View>
  );
}
