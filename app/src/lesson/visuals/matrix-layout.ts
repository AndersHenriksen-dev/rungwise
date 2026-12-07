import { inflate, overlaps, type Point, type Rect, segmentHitsRect } from "./geometry";

/**
 * Places the parts of a 2x2 matrix: the grid, its quadrant names in the corners, and each item's dot and label. A
 * label goes beside its dot on whichever side keeps it clear of other dots, labels, quadrant names and the centre
 * lines, trying the side away from the nearer edge first.
 */

export type MatrixInput = {
  readonly quadrants?: readonly string[] | undefined;
  readonly items: readonly {
    readonly label: string;
    readonly x: number;
    readonly y: number;
    readonly highlight?: boolean | undefined;
  }[];
};
export type MatrixText = Rect & { readonly text: string; readonly anchor: "start" | "end"; readonly baseline: number };
export type MatrixDot = Point & { readonly r: number; readonly label: MatrixText; readonly highlight: boolean };
export type MatrixLayout = {
  readonly grid: Rect;
  readonly height: number;
  readonly corners: readonly MatrixText[];
  readonly dots: readonly MatrixDot[];
};

/** Room for the y axis's low and high words (6 characters at most) left of the grid, and the axis titles. */
const LEFT = 46;
const RIGHT = 6;
const TOP = 22;
const BOTTOM = 36;
const MAX_GRID = 260;
/** Items are drawn inside this share of each axis, so a dot at 0 or 1 never sits on the border. */
const INSET = 0.06;
/** Item labels are 12 dp: about 6.8 dp a character, 7.4 in bold. Quadrant names are 11 dp. */
const ITEM_CHAR = 6.8;
const BOLD_CHAR = 7.4;
const CORNER_CHAR = 6.2;
const TEXT_HEIGHT = 14;
/** A label starts this far from its dot's centre. */
const LABEL_GAP = 10;

const textBox = (text: string, x: number, baseline: number, anchor: "start" | "end", char: number): MatrixText => {
  const width = text.length * char;
  return {
    text,
    anchor,
    baseline,
    x: anchor === "start" ? x : x - width,
    y: baseline - 11,
    width,
    height: TEXT_HEIGHT,
  };
};

/** The grid, corner names, dots and labels of a matrix drawn `width` dp wide. */
export function layoutMatrix(input: MatrixInput, width: number): MatrixLayout {
  const gridWidth = width - LEFT - RIGHT;
  const gridHeight = Math.min(gridWidth, MAX_GRID);
  const grid = { x: LEFT, y: TOP, width: gridWidth, height: gridHeight };
  const px = (x: number) => LEFT + gridWidth * (INSET + (1 - 2 * INSET) * x);
  const py = (y: number) => TOP + gridHeight * (1 - INSET - (1 - 2 * INSET) * y);
  const spots = [
    { x: LEFT + 6, y: TOP + 14, anchor: "start" },
    { x: LEFT + gridWidth - 6, y: TOP + 14, anchor: "end" },
    { x: LEFT + 6, y: TOP + gridHeight - 6, anchor: "start" },
    { x: LEFT + gridWidth - 6, y: TOP + gridHeight - 6, anchor: "end" },
  ] as const;
  const corners = (input.quadrants ?? []).flatMap((name, index) => {
    const spot = spots[index];
    return spot ? [textBox(name, spot.x, spot.y, spot.anchor, CORNER_CHAR)] : [];
  });
  const centres = input.items.map((item) => ({ x: px(item.x), y: py(item.y), r: item.highlight ? 7 : 5 }));
  const middle = { x: LEFT + gridWidth / 2, y: TOP + gridHeight / 2 };
  const midLines: [Point, Point][] = [
    [
      { x: middle.x, y: TOP },
      { x: middle.x, y: TOP + gridHeight },
    ],
    [
      { x: LEFT, y: middle.y },
      { x: LEFT + gridWidth, y: middle.y },
    ],
  ];
  const placed: MatrixText[] = [];
  const dots = input.items.map((item, index): MatrixDot => {
    const centre = centres[index] ?? { x: 0, y: 0, r: 5 };
    const char = item.highlight ? BOLD_CHAR : ITEM_CHAR;
    const right = textBox(item.label, centre.x + LABEL_GAP, centre.y + 4, "start", char);
    const left = textBox(item.label, centre.x - LABEL_GAP, centre.y + 4, "end", char);
    const above = textBox(item.label, centre.x - right.width / 2, centre.y - centre.r - 5, "start", char);
    const below = textBox(item.label, centre.x - right.width / 2, centre.y + centre.r + 14, "start", char);
    const sides = item.x > 0.5 ? [left, right, above, below] : [right, left, above, below];
    const others = centres
      .filter((_, other) => other !== index)
      .map((dot) => inflate({ x: dot.x - dot.r, y: dot.y - dot.r, width: 2 * dot.r, height: 2 * dot.r }, 2));
    const cost = (box: MatrixText) =>
      (box.x < grid.x + 2 ||
      box.x + box.width > grid.x + grid.width - 2 ||
      box.y < grid.y + 2 ||
      box.y + box.height > grid.y + grid.height - 2
        ? 10
        : 0) +
      [...others, ...placed, ...corners].filter((other) => overlaps(inflate(box, 1), other)).length * 4 +
      midLines.filter(([a, b]) => segmentHitsRect(a, b, box)).length;
    const label = sides.reduce((best, side) => (cost(side) < cost(best) ? side : best));
    placed.push(label);
    return { x: centre.x, y: centre.y, r: centre.r, label, highlight: item.highlight ?? false };
  });
  return { grid, height: TOP + gridHeight + BOTTOM, corners, dots };
}
