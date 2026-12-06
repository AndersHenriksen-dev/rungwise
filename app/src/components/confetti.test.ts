import { flightAt, makePieces } from "./confetti";

/** A fixed stand-in for Math.random, so every run throws the same burst. */
function seeded(): () => number {
  let state = 7;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

describe("makePieces", () => {
  it("throws the asked number of pieces in the given colours", () => {
    const pieces = makePieces(["#111111", "#222222"], 12, 1, seeded());
    expect(pieces).toHaveLength(12);
    expect(new Set(pieces.map((piece) => piece.color))).toEqual(new Set(["#111111", "#222222"]));
  });

  it("sends most pieces upwards, so the burst rises before it falls", () => {
    const pieces = makePieces(["#111111"], 40, 1, seeded());
    expect(pieces.filter((piece) => piece.dy < 0).length).toBeGreaterThan(30);
  });

  it("flies a small burst less far", () => {
    const reach = (scale: number) =>
      Math.max(...makePieces(["#111111"], 40, scale, seeded()).map((piece) => Math.hypot(piece.dx, piece.dy)));
    expect(reach(0.6)).toBeCloseTo(reach(1) * 0.6);
  });
});

describe("flightAt", () => {
  it("starts at the centre and ends lower than it would without gravity", () => {
    const [piece] = makePieces(["#111111"], 1, 1, seeded());
    if (piece === undefined) throw new Error("no piece");
    expect(flightAt(piece, 0)).toEqual({ x: 0, y: 0 });
    expect(flightAt(piece, 1).y).toBeGreaterThan(piece.dy);
  });
});
