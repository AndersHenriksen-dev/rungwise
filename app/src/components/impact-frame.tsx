import { useMemo } from "react";
import { Animated, StyleSheet } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

/** Speed lines in one frame, and the starburst's points. */
const SPEED_LINES = 44;
const STAR_POINTS = 18;
/** How far the speed lines start from the centre of the hit, as a share of the screen's longer side. */
const LINE_START = 0.28;
/** The starburst's inner and outer radius, as shares of STAR_SIZE_DP, and the burst of shards around it. */
const STAR_SIZE_DP = 220;
const SHARD_SILHOUETTES = 14;
const STAR_INNER = 0.42;
const STAR_OUTER = 0.8;

/** Where the card sits on screen, in dp, so the frame can draw its silhouette and aim the lines at it. */
export type CardBox = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

type Ink = { readonly ground: string; readonly ink: string };

/** Frame A is white on black, frame B the same drawing inverted: the two single frames that sell a hit. */
const FRAMES: readonly Ink[] = [
  { ground: "#000000", ink: "#ffffff" },
  { ground: "#ffffff", ink: "#000000" },
];
/** In the dark scheme the white is a light grey, so the frames hit without glaring, as the flash is softer there too. */
const DARK_FRAMES: readonly Ink[] = [
  { ground: "#000000", ink: "#b8b8b8" },
  { ground: "#b8b8b8", ink: "#000000" },
];

/**
 * The speed lines: thin wedges pointing at the card from all round, each with a random length, width and angle, so the
 * two frames and every hit differ. Returned as one SVG path.
 *
 * @param random A source of numbers in [0, 1), so a test can pass a fixed one.
 */
export function speedLinesPath(
  centre: { x: number; y: number },
  reach: number,
  random: () => number = Math.random,
): string {
  const parts: string[] = [];
  for (let index = 0; index < SPEED_LINES; index++) {
    const angle = ((index + random() * 0.9) / SPEED_LINES) * Math.PI * 2;
    const start = reach * (LINE_START + random() * 0.25);
    const end = reach * 1.2;
    const half = 0.004 + random() * 0.012;
    const at = (radius: number, offset: number) =>
      `${(centre.x + Math.cos(angle + offset) * radius).toFixed(1)} ${(centre.y + Math.sin(angle + offset) * radius).toFixed(1)}`;
    parts.push(`M${at(start, 0)} L${at(end, half)} L${at(end, -half)} Z`);
  }
  return parts.join(" ");
}

/** White shards flung out around the burst, as one SVG path of triangles. */
export function shardsPath(centre: { x: number; y: number }, random: () => number = Math.random): string {
  const parts: string[] = [];
  for (let index = 0; index < SHARD_SILHOUETTES; index++) {
    const angle = random() * Math.PI * 2;
    const distance = 50 + random() * 140;
    const x = centre.x + Math.cos(angle) * distance;
    const y = centre.y + Math.sin(angle) * distance * 0.8;
    const size = 8 + random() * 14;
    const corners = [0, 2.1, 4.2].map((turn) => {
      const corner = angle + turn + (random() - 0.5) * 0.8;
      return `${(x + Math.cos(corner) * size).toFixed(1)} ${(y + Math.sin(corner) * size).toFixed(1)}`;
    });
    parts.push(`M${corners.join(" L")} Z`);
  }
  return parts.join(" ");
}

/** A jagged starburst at the hit: spikes of random length, like a comic's "POW". Returned as one SVG path. */
export function starburstPath(
  centre: { x: number; y: number },
  size: number,
  random: () => number = Math.random,
): string {
  const points: string[] = [];
  for (let index = 0; index < STAR_POINTS * 2; index++) {
    const angle = (index / (STAR_POINTS * 2)) * Math.PI * 2;
    const radius = index % 2 === 0 ? size * STAR_OUTER * (0.8 + random() * 0.4) : size * STAR_INNER;
    points.push(
      `${(centre.x + Math.cos(angle) * radius).toFixed(1)} ${(centre.y + Math.sin(angle) * radius).toFixed(1)}`,
    );
  }
  return `M${points.join(" L")} Z`;
}

function Frame({
  ink,
  card,
  centre,
  width,
  height,
  opacity,
}: {
  ink: Ink;
  card: CardBox;
  centre: { x: number; y: number };
  width: number;
  height: number;
  opacity: Animated.AnimatedInterpolation<number>;
}) {
  const paths = useMemo(() => {
    return {
      lines: speedLinesPath(centre, Math.max(width, height)),
      star: starburstPath(centre, STAR_SIZE_DP),
      shards: shardsPath(centre),
    };
  }, [centre, width, height]);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }]}>
      <Svg width={width} height={height}>
        <Rect x={0} y={0} width={width} height={height} fill={ink.ground} />
        <Path d={paths.lines} fill={ink.ink} />
        <Rect x={card.x} y={card.y} width={card.width} height={card.height} rx={20} fill={ink.ground} />
        <Rect x={card.x + 6} y={card.y + 6} width={card.width - 12} height={card.height - 12} rx={14} fill={ink.ink} />
        <Path d={paths.star} fill={ink.ink} />
        <Path d={paths.shards} fill={ink.ink} />
      </Svg>
    </Animated.View>
  );
}

/**
 * The impact frames: full-screen, high-contrast drawings of the hit, shown for about 50 ms each. `frame` is 0 for
 * none, 1 for the white-on-black frame and 2 for the inverted one; the parent steps it with `setValue`. Mounted only
 * around the hit, and hidden from touch and screen readers.
 */
export function ImpactFrames({
  frame,
  card,
  centre,
  width,
  height,
  dark = false,
}: {
  frame: Animated.Value;
  card: CardBox;
  /** Where the hit lands, in dp on screen: the speed lines, the starburst and the shards centre on it. */
  centre: { x: number; y: number };
  width: number;
  height: number;
  dark?: boolean;
}) {
  const frames = dark ? DARK_FRAMES : FRAMES;
  const opacities = useMemo(
    () =>
      FRAMES.map((_, index) =>
        frame.interpolate({
          inputRange: [0, 1, 2],
          outputRange: index === 0 ? [0, 1, 0] : [0, 0, 1],
          extrapolate: "clamp",
        }),
      ),
    [frame],
  );
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      {frames.map((ink, index) => {
        const opacity = opacities[index];
        return opacity === undefined ? null : (
          <Frame
            key={ink.ground}
            ink={ink}
            card={card}
            centre={centre}
            width={width}
            height={height}
            opacity={opacity}
          />
        );
      })}
    </Animated.View>
  );
}
