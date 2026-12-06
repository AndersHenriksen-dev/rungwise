import { BURSTS, type BurstShape, flightAt, makePieces } from "./confetti";

/** A fixed stand-in for Math.random, so every run throws the same burst. */
function seeded(seed = 7): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const ALL_ROUND: BurstShape = { count: 40, reachX: 200, reachY: 200, fromDeg: -180, toDeg: 180, gravity: 1, ring: 0 };

describe("makePieces", () => {
  it("throws the shape's number of pieces in the given colours", () => {
    const pieces = makePieces(["#111111", "#222222"], { ...ALL_ROUND, count: 12 }, seeded());
    expect(pieces).toHaveLength(12);
    expect(pieces.every((piece) => ["#111111", "#222222"].includes(piece.color))).toBe(true);
  });

  it("keeps a wide blast wider than it is tall, and a tower taller than it is wide", () => {
    const extent = (shape: BurstShape) => {
      const pieces = makePieces(["#111111"], shape, seeded());
      return {
        wide: Math.max(...pieces.map((piece) => Math.abs(piece.dx))),
        tall: Math.max(...pieces.map((piece) => Math.abs(piece.dy))),
      };
    };
    expect(extent(BURSTS.blast).wide).toBeGreaterThan(extent(BURSTS.blast).tall);
    expect(extent(BURSTS.tower).tall).toBeGreaterThan(extent(BURSTS.tower).wide);
  });

  it("throws an upward shape only upwards", () => {
    expect(makePieces(["#111111"], BURSTS.tower, seeded()).every((piece) => piece.dy < 0)).toBe(true);
  });

  it("mixes looks and sizes, so no two bursts read as copies", () => {
    const pieces = makePieces(["#111111"], ALL_ROUND, seeded());
    expect(new Set(pieces.map((piece) => piece.look)).size).toBeGreaterThan(2);
    expect(new Set(pieces.map((piece) => piece.width)).size).toBeGreaterThan(3);
    const other = makePieces(["#111111"], ALL_ROUND, seeded(99));
    expect(other.map((piece) => piece.dx)).not.toEqual(pieces.map((piece) => piece.dx));
  });
});

describe("flightAt", () => {
  it("waits at the centre until the piece's launch, and ends lower than it would without gravity", () => {
    const [piece] = makePieces(["#111111"], { ...ALL_ROUND, count: 1 }, seeded());
    if (piece === undefined) throw new Error("no piece");
    expect(flightAt(piece, 0)).toEqual({ x: 0, y: 0 });
    expect(flightAt(piece, piece.start).y).toBeCloseTo(0);
    expect(flightAt(piece, 1).y).toBeGreaterThan(piece.dy);
  });
});
