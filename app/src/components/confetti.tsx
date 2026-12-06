import { memo, useMemo } from "react";
import { Animated, View } from "react-native";

/** Confetti colours: the accent and green from the theme, plus fixed party colours so a burst never looks flat. */
const PARTY_COLORS = ["#3b82f6", "#ec4899", "#a855f7", "#f97316"] as const;
/** Points along the flight that the curve is drawn through; enough for a flutter to read as a wobble. */
const STEPS = [0, 0.06, 0.12, 0.2, 0.28, 0.36, 0.45, 0.55, 0.65, 0.75, 0.85, 0.93, 1] as const;
/** How far gravity pulls a piece down by the end of a burst, in dp, before its own weight is applied. */
const GRAVITY_DROP = 240;

/**
 * The shape of one burst: how many pieces, how far they fly sideways and up, and which way they are thrown. Each use
 * on screen gets its own shape, so a fountain, a wide blast and a tall pop never look like the same burst again.
 */
export type BurstShape = {
  readonly count: number;
  /** The farthest a piece flies sideways and up or down at full speed, in dp. */
  readonly reachX: number;
  readonly reachY: number;
  /** The angles pieces are thrown at, in degrees: 0 is right, -90 straight up. */
  readonly fromDeg: number;
  readonly toDeg: number;
  /** How hard gravity pulls, as a share of GRAVITY_DROP. */
  readonly gravity: number;
  /** How far the shockwave ring grows, as a scale factor; 0 for no ring. */
  readonly ring: number;
};

/** The bursts the app uses. Angles of -90 plus or minus some degrees throw upwards; -180 to 180 is all round. */
export const BURSTS = {
  /** The card arriving: a small fountain thrown upwards. */
  fountain: { count: 22, reachX: 110, reachY: 190, fromDeg: -150, toDeg: -30, gravity: 1.1, ring: 3 },
  /** The release: a wide blast, flatter than it is tall, to fill the screen's width. */
  blast: { count: 40, reachX: 260, reachY: 170, fromDeg: -180, toDeg: 180, gravity: 1, ring: 5 },
  /** The second hit: a tall, narrow pop that climbs towards the fireworks. */
  tower: { count: 28, reachX: 120, reachY: 320, fromDeg: -125, toDeg: -55, gravity: 0.8, ring: 0 },
  /** A cleared rung on the path: a short, wide spray along the rung. */
  rung: { count: 18, reachX: 170, reachY: 70, fromDeg: -180, toDeg: 0, gravity: 0.5, ring: 0 },
} as const satisfies Record<string, BurstShape>;

type Look = "strip" | "rect" | "square" | "dot";

export type Piece = {
  readonly dx: number;
  readonly dy: number;
  readonly spin: number;
  readonly width: number;
  readonly height: number;
  readonly color: string;
  readonly look: Look;
  /** When the piece leaves, as a share of the burst: pieces launch a little apart, not as one ring. */
  readonly start: number;
  /** How quickly it slows down: higher stops sooner, like a lighter piece of paper. */
  readonly drag: number;
  /** Its own weight, as a share of the burst's gravity. */
  readonly weight: number;
  /** A sideways wobble as it falls, in dp, and how many times it swings. */
  readonly flutter: number;
  readonly swings: number;
  /** When it starts to fade, as a share of the burst. */
  readonly fadeFrom: number;
};

const LOOKS: readonly { readonly look: Look; readonly width: number; readonly height: number }[] = [
  { look: "strip", width: 4, height: 14 },
  { look: "rect", width: 7, height: 11 },
  { look: "square", width: 8, height: 8 },
  { look: "dot", width: 7, height: 7 },
];

function between(random: () => number, low: number, high: number): number {
  return low + random() * (high - low);
}

/**
 * One burst's pieces. Angles are spread over the shape's range in even slots with a random throw inside each slot, so
 * there are no gaps and no visible pattern; reach, size, weight, drag, flutter and launch time are random per piece.
 *
 * @param colors The colours to draw from.
 * @param shape The burst's shape.
 * @param random A source of numbers in [0, 1), so a test can pass a fixed one.
 */
export function makePieces(colors: readonly string[], shape: BurstShape, random: () => number = Math.random): Piece[] {
  const span = shape.toDeg - shape.fromDeg;
  return Array.from({ length: shape.count }, (_, index) => {
    const angle = ((shape.fromDeg + ((index + random()) / shape.count) * span) * Math.PI) / 180;
    // The square root spreads pieces through the whole burst instead of crowding its edge.
    const reach = Math.sqrt(between(random, 0.15, 1));
    const look = LOOKS[Math.floor(random() * LOOKS.length)] ?? { look: "rect", width: 7, height: 11 };
    const size = between(random, 0.8, 1.3);
    return {
      dx: Math.cos(angle) * reach * shape.reachX,
      dy: Math.sin(angle) * reach * shape.reachY,
      spin: (random() - 0.5) * 1600,
      width: Math.round(look.width * size),
      height: Math.round(look.height * size),
      color: colors[Math.floor(random() * colors.length)] ?? "#ffffff",
      look: look.look,
      start: between(random, 0, 0.08),
      drag: between(random, 1.6, 3.2),
      weight: between(random, 0.7, 1.3) * shape.gravity,
      flutter: random() < 0.6 ? between(random, 4, 16) : 0,
      swings: between(random, 1.5, 3.5),
      fadeFrom: between(random, 0.55, 0.85),
    };
  });
}

/** Where a piece is at a point `t` of the burst: thrown out and slowing, wobbling, while gravity pulls it down. */
export function flightAt(piece: Piece, t: number): { x: number; y: number } {
  const local = Math.min(1, Math.max(0, (t - piece.start) / (1 - piece.start)));
  const out = 1 - (1 - local) ** piece.drag;
  const wobble = piece.flutter * Math.sin(local * piece.swings * Math.PI * 2) * local;
  return { x: piece.dx * out + wobble, y: piece.dy * out + GRAVITY_DROP * piece.weight * local * local };
}

/** One piece. Memoised with its style, since a piece and its progress never change once thrown. */
const PieceView = memo(function PieceView({ piece, progress }: { piece: Piece; progress: Animated.Value }) {
  const style = useMemo(() => {
    const inputRange = [...STEPS];
    const points = STEPS.map((t) => flightAt(piece, t));
    const shown = Math.min(piece.start + 0.02, piece.fadeFrom - 0.01);
    return {
      position: "absolute",
      width: piece.width,
      height: piece.height,
      marginLeft: -piece.width / 2,
      marginTop: -piece.height / 2,
      borderRadius: piece.look === "dot" ? piece.width / 2 : 1,
      backgroundColor: piece.color,
      opacity: progress.interpolate({
        inputRange: [0, piece.start, shown, piece.fadeFrom, 1],
        outputRange: [0, 0, 1, 1, 0],
        extrapolate: "clamp",
      }),
      transform: [
        { translateX: progress.interpolate({ inputRange, outputRange: points.map((p) => p.x) }) },
        { translateY: progress.interpolate({ inputRange, outputRange: points.map((p) => p.y) }) },
        { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${piece.spin}deg`] }) },
        // Flat pieces turn over as they fall, which shows as their width flickering.
        {
          scaleX:
            piece.look === "dot"
              ? 1
              : progress.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [1, 0.2, 1, 0.3, 1] }),
        },
      ],
    } as const;
  }, [piece, progress]);
  return <Animated.View style={style} />;
});

/**
 * A burst of confetti, with an optional shockwave ring, from the centre of its parent. Every piece reads the same
 * `progress`, 0 to 1, so the whole burst is one animation on the native driver. Draws nothing for touch or screen
 * readers.
 */
export function Confetti({
  progress,
  colors,
  ringColor,
  shape,
}: {
  progress: Animated.Value;
  colors: readonly string[];
  ringColor: string;
  shape: BurstShape;
}) {
  const pieces = useMemo(() => makePieces([...colors, ...PARTY_COLORS], shape), [colors, shape]);
  const ring = useMemo(
    () => ({
      position: "absolute" as const,
      width: 80,
      height: 80,
      marginLeft: -40,
      marginTop: -40,
      borderRadius: 40,
      borderWidth: 4,
      borderColor: ringColor,
      opacity: progress.interpolate({ inputRange: [0, 0.02, 0.35], outputRange: [0, 0.9, 0], extrapolate: "clamp" }),
      transform: [
        {
          scale: progress.interpolate({ inputRange: [0, 0.35], outputRange: [0.2, shape.ring], extrapolate: "clamp" }),
        },
      ],
    }),
    [progress, ringColor, shape.ring],
  );
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0 }}
    >
      {shape.ring > 0 ? <Animated.View style={ring} /> : null}
      {pieces.map((piece, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a burst's pieces are fixed for its whole life.
        <PieceView key={index} piece={piece} progress={progress} />
      ))}
    </View>
  );
}
