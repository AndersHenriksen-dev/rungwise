/**
 * Places the boxes and arrows of a flow diagram. Boxes go in ranks by their longest path from a start, in the order
 * the lesson lists them within a rank; an edge that points back to an earlier rank is drawn as a loop around the side.
 */

export type FlowKind = "llm" | "tool" | "gate" | "human" | "data" | "end" | "step" | "decision";
export type FlowInput = {
  readonly direction?: "right" | "down" | undefined;
  readonly nodes: readonly {
    readonly id: string;
    readonly label: string;
    readonly kind: FlowKind;
    readonly highlight?: boolean | undefined;
  }[];
  readonly edges: readonly {
    readonly from: string;
    readonly to: string;
    readonly label?: string | undefined;
    readonly highlight?: boolean | undefined;
  }[];
};

export type FlowBox = {
  readonly id: string;
  readonly lines: readonly string[];
  readonly kind: FlowKind;
  readonly highlight?: boolean | undefined;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};
export type FlowArrow = {
  /** The line or curve, as an SVG path. */
  readonly path: string;
  /** A filled triangle at the end the arrow points to. */
  readonly head: string;
  readonly back: boolean;
  /** Drawn in the accent colour, for a path the lesson is about. */
  readonly highlight?: boolean;
  readonly label?: { readonly text: string; readonly x: number; readonly y: number };
};
export type FlowLayout = {
  readonly boxes: FlowBox[];
  readonly arrows: FlowArrow[];
  readonly height: number;
  /** The label size every box shares, so a diagram never mixes sizes. */
  readonly fontSize: number;
  readonly lineHeight: number;
};

/** Sizes in dp. */
const GAP = 22;
const ROW_GAP = 14;
const MAX_BOX_WIDTH = 120;
/** Narrower than this, a flow to the right is drawn downwards instead, where boxes share a row only when parallel. */
const MIN_BOX_WIDTH = 56;
const BOX_PADDING = 8;
/** Label type is 12 dp, shrinking to 9 dp when the longest word would not fit a narrow box otherwise. */
const MAX_FONT = 12;
const MIN_FONT = 9;
/** A semibold character is about this share of the font size wide, a little over the average so labels never spill. */
const CHAR_SHARE = 0.62;
const LINE_SHARE = 1.25;
/** Room above a row of boxes for the labels of sideways arrows. */
const LABEL_SPACE = 18;
/** Edge labels are 11 dp. */
const EDGE_CHAR_WIDTH = 6.4;
const LOOP_SPACE = 34;
const HEAD = 7;
const CORNER = 8;

/** Splits a label into lines that fit `width`, at spaces where it can. */
export function wrapLabel(label: string, width: number, fontSize = MAX_FONT): string[] {
  const perLine = Math.max(1, Math.floor((width - 2 * BOX_PADDING) / (fontSize * CHAR_SHARE)));
  const lines: string[] = [];
  let line = "";
  for (const word of label.split(" ")) {
    const next = line === "" ? word : `${line} ${word}`;
    if (next.length <= perLine || line === "") line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  lines.push(line);
  return lines;
}

/** Edges that close a loop, found by a depth-first walk from the nodes nothing points to, in the lesson's order. */
export function backEdges(input: FlowInput): Set<number> {
  const back = new Set<number>();
  const state = new Map<string, "open" | "done">();
  const visit = (id: string) => {
    state.set(id, "open");
    input.edges.forEach((edge, index) => {
      if (edge.from !== id) return;
      const seen = state.get(edge.to);
      if (seen === "open") back.add(index);
      else if (seen === undefined) visit(edge.to);
    });
    state.set(id, "done");
  };
  const targets = new Set(input.edges.map((edge) => edge.to));
  const starts = input.nodes.filter((node) => !targets.has(node.id));
  for (const node of [...starts, ...input.nodes]) if (!state.has(node.id)) visit(node.id);
  return back;
}

/** Each node's rank: 0 for a start, otherwise one more than the highest rank that points to it. */
export function ranks(input: FlowInput, back: ReadonlySet<number>): Map<string, number> {
  const rank = new Map(input.nodes.map((node) => [node.id, 0]));
  // The forward edges form a DAG of at most 10 nodes, so relaxing once per node settles every rank.
  for (let pass = 0; pass < input.nodes.length; pass++) {
    input.edges.forEach((edge, index) => {
      const from = rank.get(edge.from);
      const to = rank.get(edge.to);
      if (back.has(index) || from === undefined || to === undefined) return;
      if (to < from + 1) rank.set(edge.to, from + 1);
    });
  }
  return rank;
}

type Point = { x: number; y: number };

function arrowHead(tip: Point, from: Point): string {
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
  const side = (turn: number) =>
    `${(tip.x - HEAD * Math.cos(angle + turn)).toFixed(1)} ${(tip.y - HEAD * Math.sin(angle + turn)).toFixed(1)}`;
  return `M${tip.x.toFixed(1)} ${tip.y.toFixed(1)}L${side(0.45)}L${side(-0.45)}Z`;
}

/** Where the line from a box's centre towards `toward` leaves the box. */
function borderPoint(box: FlowBox, toward: Point): Point {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const dx = toward.x - cx;
  const dy = toward.y - cy;
  const scale = Math.min(Math.abs(box.width / 2 / (dx || 1e-9)), Math.abs(box.height / 2 / (dy || 1e-9)));
  return { x: cx + dx * scale, y: cy + dy * scale };
}

const centre = (box: FlowBox): Point => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
const fmt = (point: Point) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;

function straightArrow(from: FlowBox, to: FlowBox, label: string | undefined): FlowArrow {
  const start = borderPoint(from, centre(to));
  const tip = borderPoint(to, centre(from));
  const across = Math.abs(tip.x - start.x) > Math.abs(tip.y - start.y);
  // Above the boxes for a sideways arrow, where a wide label has room, or beside a downward one.
  const mid = across
    ? { x: (start.x + tip.x) / 2, y: Math.min(from.y, to.y) - LABEL_SPACE / 2 }
    : { x: (start.x + tip.x) / 2 + (label?.length ?? 0) * (EDGE_CHAR_WIDTH / 2) + 6, y: (start.y + tip.y) / 2 };
  return {
    path: `M${fmt(start)}L${fmt(tip)}`,
    head: arrowHead(tip, start),
    back: false,
    ...(label ? { label: { text: label, ...mid } } : {}),
  };
}

/**
 * A loop from one box back to an earlier one, run outside every box: below them when the flow reads to the right,
 * beside them when it reads down. Straight runs with rounded corners, so it never cuts through a box in between.
 */
function loopArrow(from: FlowBox, to: FlowBox, down: boolean, label: string | undefined, outer: number): FlowArrow {
  const r = CORNER;
  if (down) {
    const start = { x: from.x + from.width, y: from.y + from.height / 2 };
    const tip = { x: to.x + to.width, y: to.y + to.height / 2 };
    const path =
      `M${fmt(start)}H${outer - r}Q${outer} ${start.y} ${outer} ${start.y - r}` +
      `V${tip.y + r}Q${outer} ${tip.y} ${outer - r} ${tip.y}H${tip.x}`;
    return {
      path,
      head: arrowHead(tip, { x: tip.x + 10, y: tip.y }),
      back: true,
      ...(label ? { label: { text: label, x: outer, y: (start.y + tip.y) / 2 } } : {}),
    };
  }
  const start = { x: from.x + from.width / 2, y: from.y + from.height };
  const tip = { x: to.x + to.width / 2, y: to.y + to.height };
  const path =
    `M${fmt(start)}V${outer - r}Q${start.x} ${outer} ${start.x - r} ${outer}` +
    `H${tip.x + r}Q${tip.x} ${outer} ${tip.x} ${outer - r}V${tip.y}`;
  return {
    path,
    head: arrowHead(tip, { x: tip.x, y: tip.y + 10 }),
    back: true,
    ...(label ? { label: { text: label, x: (start.x + tip.x) / 2, y: outer } } : {}),
  };
}

/** Every box and arrow of a flow diagram drawn `width` dp wide, and the height it needs. */
export function layoutFlow(input: FlowInput, width: number): FlowLayout {
  const back = backEdges(input);
  const rank = ranks(input, back);
  const rankCount = new Set(rank.values()).size;
  const down = input.direction === "down" || (width - (rankCount - 1) * GAP) / rankCount < MIN_BOX_WIDTH;
  const levels: FlowInput["nodes"][number][][] = [];
  for (const node of input.nodes) {
    const level = rank.get(node.id) ?? 0;
    levels[level] = [...(levels[level] ?? []), node];
  }
  const filled = levels.filter((level) => level !== undefined);
  const hasBack = back.size > 0;
  const across = down ? Math.max(...filled.map((level) => level.length)) : filled.length;
  const usable = width - (down && hasBack ? LOOP_SPACE : 0);
  const boxWidth = Math.min(MAX_BOX_WIDTH, (usable - (across - 1) * GAP) / across);
  const longestWord = Math.max(...input.nodes.flatMap((node) => node.label.split(" ").map((word) => word.length)));
  const fitting = (boxWidth - 2 * BOX_PADDING) / (longestWord * CHAR_SHARE);
  const fontSize = Math.max(MIN_FONT, Math.min(MAX_FONT, Math.floor(fitting * 2) / 2));
  const lineHeight = Math.round(fontSize * LINE_SHARE);
  const linesOf = (label: string) => wrapLabel(label, boxWidth, fontSize);
  const boxHeight = Math.max(...input.nodes.map((node) => linesOf(node.label).length)) * lineHeight + 2 * BOX_PADDING;
  const sidewaysLabels = !down && input.edges.some((edge, index) => edge.label && !back.has(index));
  const top = sidewaysLabels ? LABEL_SPACE : 0;

  const boxes: FlowBox[] = [];
  const tallest = Math.max(...filled.map((level) => level.length));
  const stackHeight = (count: number) => count * boxHeight + (count - 1) * ROW_GAP;
  filled.forEach((level, step) => {
    level.forEach((node, slot) => {
      const lines = linesOf(node.label);
      if (down) {
        const rowWidth = level.length * boxWidth + (level.length - 1) * GAP;
        const x = (usable - rowWidth) / 2 + slot * (boxWidth + GAP);
        boxes.push({ ...node, lines, x, y: step * (boxHeight + GAP + 8), width: boxWidth, height: boxHeight });
      } else {
        const columnWidth = filled.length * boxWidth + (filled.length - 1) * GAP;
        const x = (width - columnWidth) / 2 + step * (boxWidth + GAP);
        const y = top + (stackHeight(tallest) - stackHeight(level.length)) / 2 + slot * (boxHeight + ROW_GAP);
        boxes.push({ ...node, lines, x, y, width: boxWidth, height: boxHeight });
      }
    });
  });

  const byId = new Map(boxes.map((box) => [box.id, box]));
  const contentHeight = down ? filled.length * boxHeight + (filled.length - 1) * (GAP + 8) : stackHeight(tallest);
  const outer = down ? usable + LOOP_SPACE / 2 : top + contentHeight + LOOP_SPACE / 2;
  const arrows: FlowArrow[] = [];
  input.edges.forEach((edge, index) => {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (from === undefined || to === undefined) return;
    const arrow = back.has(index) ? loopArrow(from, to, down, edge.label, outer) : straightArrow(from, to, edge.label);
    arrows.push(edge.highlight ? { ...arrow, highlight: true } : arrow);
  });
  const height = top + contentHeight + (hasBack && !down ? LOOP_SPACE : 0);
  return { boxes, arrows, height, fontSize, lineHeight };
}
