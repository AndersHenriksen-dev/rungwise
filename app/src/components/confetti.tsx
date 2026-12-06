import { memo, useMemo } from "react";
import { Animated, View } from "react-native";

/** Confetti colours: the accent and green from the theme, plus three fixed party colours so a burst never looks flat. */
const PARTY_COLORS = ["#3b82f6", "#ec4899", "#a855f7"] as const;
/** Pieces in a full burst. About 40 views on the native driver stays smooth on a mid-range Android phone. */
const PIECES = 40;
/** A small burst, for the card arriving: half the pieces, flying 60% as far. */
const SMALL_PIECES = 20;
const SMALL_REACH = 0.6;
/** How far a piece flies at full speed over the burst, in dp. */
const MIN_REACH = 90;
const MAX_REACH = 220;
/** How far gravity pulls a piece down by the end of the burst, in dp. */
const GRAVITY_DROP = 260;
/** Points along the flight that the curve is drawn through; more points, a smoother arc. */
const STEPS = [0, 0.1, 0.2, 0.35, 0.5, 0.7, 0.85, 1] as const;

export type Piece = {
  readonly dx: number;
  readonly dy: number;
  readonly spin: number;
  readonly width: number;
  readonly height: number;
  readonly color: string;
  readonly round: boolean;
};

/**
 * One burst's pieces, thrown in every direction but mostly upwards, so they rise and then fall back past the card.
 *
 * @param colors The colours to draw from.
 * @param count How many pieces.
 * @param scale How far they fly, as a share of a full burst.
 * @param random A source of numbers in [0, 1), so a test can pass a fixed one.
 */
export function makePieces(
  colors: readonly string[],
  count = PIECES,
  scale = 1,
  random: () => number = Math.random,
): Piece[] {
  return Array.from({ length: count }, (_, index) => {
    // Spread the angles evenly with a little jitter, then lean them upwards.
    const angle = (index / count) * Math.PI * 2 + (random() - 0.5) * 0.4;
    const reach = (MIN_REACH + random() * (MAX_REACH - MIN_REACH)) * scale;
    const long = random() < 0.6;
    return {
      dx: Math.cos(angle) * reach,
      dy: Math.sin(angle) * reach * 0.8 - reach * 0.6,
      spin: (random() - 0.5) * 1440,
      width: long ? 6 : 8,
      height: long ? 12 : 8,
      color: colors[index % colors.length] ?? "#ffffff",
      round: !long && random() < 0.5,
    };
  });
}

/** Where a piece is at a point `t` of the flight: straight out, slowing down, while gravity pulls it down. */
export function flightAt(piece: Piece, t: number): { x: number; y: number } {
  const out = 1 - (1 - t) ** 2;
  return { x: piece.dx * out, y: piece.dy * out + GRAVITY_DROP * t * t };
}

/** One piece. Memoised with its style, since a piece and its progress never change once thrown. */
const PieceView = memo(function PieceView({ piece, progress }: { piece: Piece; progress: Animated.Value }) {
  const style = useMemo(() => {
    const inputRange = [...STEPS];
    const points = STEPS.map((t) => flightAt(piece, t));
    return {
      position: "absolute",
      width: piece.width,
      height: piece.height,
      marginLeft: -piece.width / 2,
      marginTop: -piece.height / 2,
      borderRadius: piece.round ? piece.width / 2 : 1,
      backgroundColor: piece.color,
      opacity: progress.interpolate({ inputRange: [0, 0.02, 0.7, 1], outputRange: [0, 1, 1, 0] }),
      transform: [
        { translateX: progress.interpolate({ inputRange, outputRange: points.map((p) => p.x) }) },
        { translateY: progress.interpolate({ inputRange, outputRange: points.map((p) => p.y) }) },
        { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${piece.spin}deg`] }) },
      ],
    } as const;
  }, [piece, progress]);
  return <Animated.View style={style} />;
});

/**
 * A burst of confetti and a shockwave ring from the centre of its parent. Every piece reads the same `progress`, 0 to
 * 1, so the whole burst is one animation on the native driver. Draws nothing for touch or screen readers.
 */
export function Confetti({
  progress,
  colors,
  ringColor,
  small = false,
}: {
  progress: Animated.Value;
  colors: readonly string[];
  ringColor: string;
  small?: boolean;
}) {
  const pieces = useMemo(
    () => makePieces([...colors, ...PARTY_COLORS], small ? SMALL_PIECES : PIECES, small ? SMALL_REACH : 1),
    [colors, small],
  );
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0 }}
    >
      <Animated.View
        style={{
          position: "absolute",
          width: 80,
          height: 80,
          marginLeft: -40,
          marginTop: -40,
          borderRadius: 40,
          borderWidth: 4,
          borderColor: ringColor,
          opacity: progress.interpolate({
            inputRange: [0, 0.02, 0.35],
            outputRange: [0, 0.9, 0],
            extrapolate: "clamp",
          }),
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 0.35],
                outputRange: [0.2, small ? 3 : 5],
                extrapolate: "clamp",
              }),
            },
          ],
        }}
      />
      {pieces.map((piece, index) => (
        // The pieces never reorder, so their position is a stable key.
        // biome-ignore lint/suspicious/noArrayIndexKey: a burst's pieces are fixed for its whole life.
        <PieceView key={index} piece={piece} progress={progress} />
      ))}
    </View>
  );
}
