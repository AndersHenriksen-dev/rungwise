/**
 * Places the boxes and arrows of a flow diagram. Boxes go in ranks by their longest path from a start; within a rank
 * they keep the lesson's order unless reordering removes crossings. An arrow between neighbouring ranks runs straight
 * across the gap between them. An arrow that skips a rank, or points back to an earlier one, runs around the outside in
 * a lane of its own, so no arrow ever passes through a box or along another arrow.
 */

import { inflate, overlaps, type Point, type Rect, segmentHitsRect, segments } from "./geometry";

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

export type FlowBox = Rect & {
  readonly id: string;
  readonly lines: readonly string[];
  readonly kind: FlowKind;
  readonly highlight?: boolean | undefined;
};
export type FlowLabel = Rect & { readonly text: string };
export type FlowArrow = {
  readonly from: string;
  readonly to: string;
  /** The corners of the line, from the box it leaves to the tip of the head. */
  readonly points: readonly Point[];
  /** The line as an SVG path, with rounded corners. */
  readonly path: string;
  /** A filled triangle at the end the arrow points to. */
  readonly head: string;
  readonly back: boolean;
  /** Drawn in the accent colour, for a path the lesson is about. */
  readonly highlight?: boolean;
  /** The label's pill, centred on the line it names. */
  readonly label?: FlowLabel;
};
export type FlowLayout = {
  readonly boxes: FlowBox[];
  readonly arrows: FlowArrow[];
  readonly width: number;
  readonly height: number;
  readonly direction: "right" | "down";
  /** The label size every box shares, so a diagram never mixes sizes. */
  readonly fontSize: number;
  readonly lineHeight: number;
};

/** Sizes in dp. Gap between boxes in a row, and between the boxes stacked in a column of a flow to the right. */
const GAP = 22;
const ROW_GAP = 14;
/** The gap between ranks of a downward flow: room for a 16 dp label on the arrow with 7 dp to spare each side. */
const DOWN_RANK_GAP = 30;
/** Extra height for a downward gap where two or more labelled arrows fan out of one box. */
const FAN_ROOM = 16;
const MAX_BOX_WIDTH = 120;
/** Narrower than this, a flow to the right is drawn downwards instead, where the type can stay readable. */
const MIN_BOX_WIDTH = 72;
const BOX_PADDING = 8;
/** Label type is 12 dp, shrinking to 9 dp when the longest word would not fit a narrow box otherwise. */
const MAX_FONT = 12;
const MIN_FONT = 9;
/** A semibold character is about this share of the font size wide, a little over the average so labels never spill. */
const CHAR_SHARE = 0.62;
const LINE_SHARE = 1.25;
/** Edge labels are 11 dp: about 6.4 dp a character, in a pill 4 dp wider each side and 16 dp tall. */
export const EDGE_FONT = 11;
const EDGE_CHAR_WIDTH = 6.4;
const PILL_PADDING = 4;
export const PILL_HEIGHT = 16;
/** Space kept clear between a label and a gap's boxes, so a pill never touches a box. */
const LABEL_MARGIN = 5;
/** The first lane sits this far outside the boxes, and each further lane this much further out. */
const LANE_PAD = 16;
const LANE_STEP = 14;
/** Spacing of the arrow ends sharing one side of a box, and of the turns sharing one gap. */
const PORT_STEP = 14;
const RUN_STEP = 6;
/** The first turn in a gap runs this far from the box it leaves or enters. */
const TURN_EDGE = 8;
const HEAD = 7;
/** Sweeps tried when reordering ranks to remove crossings, and spots tried along a run for a label (share of its length). */
const ORDER_ROUNDS = 4;
const LABEL_SPOTS = [0.5, 0.38, 0.62, 0.26, 0.74];
const CORNER = 8;

/** How wide an edge label's pill is drawn. */
export function pillWidth(text: string): number {
  return text.length * EDGE_CHAR_WIDTH + 2 * PILL_PADDING;
}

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

/**
 * Each node's rank: one more than the highest rank that points to it. A start sits one rank before the first box it
 * points to, so a side input such as a document joins the flow where it is used rather than a long way back.
 */
export function ranks(input: FlowInput, back: ReadonlySet<number>): Map<string, number> {
  const rank = new Map(input.nodes.map((node) => [node.id, 0]));
  const forward = input.edges.filter((_, index) => !back.has(index));
  const relax = () => {
    // The forward edges form a DAG of at most 10 nodes, so relaxing once per node settles every rank.
    for (let pass = 0; pass < input.nodes.length; pass++) {
      for (const edge of forward) {
        const from = rank.get(edge.from);
        const to = rank.get(edge.to);
        if (from !== undefined && to !== undefined && to < from + 1) rank.set(edge.to, from + 1);
      }
    }
  };
  relax();
  const targets = new Set(forward.map((edge) => edge.to));
  for (const node of input.nodes) {
    if (targets.has(node.id)) continue;
    const next = forward.filter((edge) => edge.from === node.id).map((edge) => rank.get(edge.to) ?? 1);
    if (next.length > 0) rank.set(node.id, Math.min(...next) - 1);
  }
  return rank;
}

type Edge = FlowInput["edges"][number];

/** Crossings between the straight arrows of neighbouring ranks, for the order given. */
function crossings(levels: readonly (readonly string[])[], edges: readonly Edge[]): number {
  const where = new Map<string, [number, number]>();
  levels.forEach((level, step) => {
    level.forEach((id, slot) => {
      where.set(id, [step, slot]);
    });
  });
  const spans = edges.flatMap((edge) => {
    const from = where.get(edge.from);
    const to = where.get(edge.to);
    return from && to && to[0] === from[0] + 1 ? [{ step: from[0], a: from[1], b: to[1] }] : [];
  });
  let count = 0;
  for (const [i, one] of spans.entries())
    for (const other of spans.slice(i + 1))
      if (one.step === other.step && (one.a - other.a) * (one.b - other.b) < 0) count++;
  return count;
}

/** Each rank sorted by the mean place of its neighbours in the rank before (or after); ties keep their order. */
function sweep(levels: readonly (readonly string[])[], edges: readonly Edge[], down: boolean): string[][] {
  const result = levels.map((level) => [...level]);
  const order = down ? result.keys() : [...result.keys()].reverse();
  for (const step of order) {
    const near = result[step + (down ? -1 : 1)];
    const level = result[step];
    if (near === undefined || level === undefined) continue;
    const score = (id: string, slot: number) => {
      const linked = edges
        .filter((edge) => (down ? edge.to === id : edge.from === id))
        .map((edge) => near.indexOf(down ? edge.from : edge.to))
        .filter((index) => index >= 0);
      return linked.length > 0 ? linked.reduce((sum, index) => sum + index, 0) / linked.length : slot;
    };
    const scored = level.map((id, slot) => ({ id, slot, key: score(id, slot) }));
    scored.sort((one, other) => one.key - other.key || one.slot - other.slot);
    result[step] = scored.map((entry) => entry.id);
  }
  return result;
}

/** The lesson's order within each rank, unless a few sweeps find an order with fewer crossings. */
export function orderRanks(levels: readonly (readonly string[])[], edges: readonly Edge[]): string[][] {
  let best = levels.map((level) => [...level]);
  let bestCount = crossings(best, edges);
  let current = best;
  for (let round = 0; round < ORDER_ROUNDS && bestCount > 0; round++) {
    current = sweep(sweep(current, edges, true), edges, false);
    const count = crossings(current, edges);
    if (count < bestCount) {
      best = current;
      bestCount = count;
    }
  }
  return best;
}

/** A point in flow terms: `m` along the flow, `c` across it. Converted to x and y once at the end. */
type Flow = { m: number; c: number };
type Slot = { m0: number; m1: number; c0: number; c1: number; rank: number; slot: number; last: boolean };
type Face = "m0" | "m1" | "c1";
type End = { edge: number; face: Face; key: number; out: boolean };

function arrowHead(tip: Point, from: Point): string {
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
  const side = (turn: number) =>
    `${(tip.x - HEAD * Math.cos(angle + turn)).toFixed(1)} ${(tip.y - HEAD * Math.sin(angle + turn)).toFixed(1)}`;
  return `M${tip.x.toFixed(1)} ${tip.y.toFixed(1)}L${side(0.45)}L${side(-0.45)}Z`;
}

const fmt = (point: Point) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;

/** A line through `points`, its corners rounded by up to `CORNER` dp. */
export function roundedPath(points: readonly Point[]): string {
  const first = points[0];
  if (first === undefined) return "";
  let path = `M${fmt(first)}`;
  for (let index = 1; index < points.length - 1; index++) {
    const [before, corner, after] = [points[index - 1], points[index], points[index + 1]];
    if (before === undefined || corner === undefined || after === undefined) continue;
    const toward = (target: Point) => {
      const length = Math.hypot(target.x - corner.x, target.y - corner.y);
      const r = Math.min(CORNER, length / 2);
      return length === 0
        ? corner
        : { x: corner.x + ((target.x - corner.x) * r) / length, y: corner.y + ((target.y - corner.y) * r) / length };
    };
    path += `L${fmt(toward(before))}Q${fmt(corner)} ${fmt(toward(after))}`;
  }
  const last = points[points.length - 1];
  return last && points.length > 1 ? `${path}L${fmt(last)}` : path;
}

/**
 * A spot for a label on its own arrow: on the longest runs first, at the middle, then towards either end, taking the
 * first that keeps clear of every box, every other label and every other arrow. With no clear spot, the one that
 * touches the fewest.
 */
function placeLabel(
  text: string,
  points: readonly Point[],
  boxes: readonly Rect[],
  placed: readonly Rect[],
  others: readonly (readonly Point[])[],
  bounds: Rect,
): { label: FlowLabel; cost: number } {
  const width = pillWidth(text);
  const runs = segments(points)
    .map(([a, b], index) => ({ a, b, index, length: Math.hypot(b.x - a.x, b.y - a.y) }))
    .sort((one, other) => other.length - one.length || one.index - other.index);
  let best: { label: FlowLabel; cost: number } | undefined;
  for (const run of runs) {
    for (const t of LABEL_SPOTS) {
      const centre = { x: run.a.x + (run.b.x - run.a.x) * t, y: run.a.y + (run.b.y - run.a.y) * t };
      const label = { text, x: centre.x - width / 2, y: centre.y - PILL_HEIGHT / 2, width, height: PILL_HEIGHT };
      const margin = inflate(label, 2);
      const outside =
        label.x < bounds.x ||
        label.y < bounds.y ||
        label.x + label.width > bounds.x + bounds.width ||
        label.y + label.height > bounds.y + bounds.height;
      const cost =
        (outside ? 10 : 0) +
        boxes.filter((box) => overlaps(margin, box)).length * 4 +
        placed.filter((other) => overlaps(margin, other)).length * 4 +
        others.filter((line) => segments(line).some(([a, b]) => segmentHitsRect(a, b, label))).length;
      if (cost === 0) return { label, cost };
      if (best === undefined || cost < best.cost) best = { label, cost };
    }
  }
  return (
    best ?? { label: { text, x: bounds.x, y: bounds.y, width, height: PILL_HEIGHT }, cost: Number.POSITIVE_INFINITY }
  );
}

/** Where the arrow ends sharing one side of a box sit along it, spread about its middle in the order given. */
function spread(centre: number, length: number, count: number, index: number): number {
  const step = Math.min(PORT_STEP, length / (count + 1));
  return centre + (index - (count - 1) / 2) * step;
}

/** Every box and arrow of a flow diagram drawn `width` dp wide, and the height it needs. */
export function layoutFlow(input: FlowInput, width: number): FlowLayout {
  const back = backEdges(input);
  const rank = ranks(input, back);
  const known = new Set(input.nodes.map((node) => node.id));
  const edges = input.edges.filter((edge) => known.has(edge.from) && known.has(edge.to));
  const backOf = (edge: Edge) => back.has(input.edges.indexOf(edge));
  const unordered: string[][] = [];
  for (const node of input.nodes) {
    const level = rank.get(node.id) ?? 0;
    unordered[level] = [...(unordered[level] ?? []), node.id];
  }
  const forward = edges.filter((edge) => !backOf(edge));
  const levels = orderRanks(
    unordered.filter((level) => level !== undefined),
    forward,
  );
  const step = new Map(levels.flatMap((level, index) => level.map((id) => [id, index] as const)));
  const stepOf = (id: string) => step.get(id) ?? 0;
  // An arrow that skips a rank or points back runs in a lane; the shorter spans take the inner lanes.
  const detours = edges
    .map((edge, index) => ({ edge, index, span: Math.abs(stepOf(edge.to) - stepOf(edge.from)) }))
    .filter(({ edge, span }) => backOf(edge) || span !== 1)
    .sort((one, other) => one.span - other.span || one.index - other.index);
  const lane = new Map(detours.map(({ index }, order) => [index, order]));
  const labelled = (edge: Edge) => edge.label !== undefined && edge.label !== "";
  const isLast = (id: string) => {
    const level = levels[stepOf(id)] ?? [];
    return level[level.length - 1] === id;
  };

  // A lane arrow leaves and enters by the side facing the lanes when its box is the last of its rank, and otherwise
  // turns in the gap beside the box, hugging that box's side of the gap so the middle stays free for labels.
  const turns: { gap: number; near: "start" | "end"; key: string }[] = [];
  for (const { edge, index } of detours) {
    const isBack = stepOf(edge.to) <= stepOf(edge.from);
    // A box's arrow back to itself has no gap to turn in, so it always goes out and back by the lane side.
    const self = edge.from === edge.to;
    if (!self && !isLast(edge.from)) {
      turns.push({ gap: stepOf(edge.from), near: "start", key: `${index}|out` });
    }
    if (!self && !isLast(edge.to)) {
      const gap = isBack ? stepOf(edge.to) : stepOf(edge.to) - 1;
      turns.push({ gap, near: isBack ? "start" : "end", key: `${index}|in` });
    }
  }
  const turnRoom = (gap: number) => {
    const count = (near: "start" | "end") => turns.filter((turn) => turn.gap === gap && turn.near === near).length;
    return [count("start"), count("end")].reduce((sum, n) => sum + (n > 0 ? TURN_EDGE + n * RUN_STEP : 0), 0);
  };

  // Labels on arrows fanning out of one box sit side by side in a downward gap, so it gets taller to part them.
  const fannedLabels = (gap: number) =>
    levels[gap]?.some(
      (id) => edges.filter((edge, index) => edge.from === id && labelled(edge) && !lane.has(index)).length > 1,
    ) ?? false;

  // A flow to the right widens each gap to fit its widest label; one that will not fit reads down instead.
  // One gap after each rank; the one after the last holds only turns, and is empty when there are none.
  const rightGaps = levels.map((_, index) => {
    if (index === levels.length - 1) return turnRoom(index);
    const widest = edges
      .filter((edge) => !lane.has(edges.indexOf(edge)) && labelled(edge) && stepOf(edge.from) === index)
      .map((edge) => pillWidth(edge.label ?? "") + 2 * LABEL_MARGIN);
    return Math.max(GAP, ...widest) + turnRoom(index);
  });
  const rightBox = (width - rightGaps.reduce((sum, gap) => sum + gap, 0)) / levels.length;
  const down = input.direction === "down" || rightBox < MIN_BOX_WIDTH;

  const laneLabels = detours.filter(({ edge }) => labelled(edge)).map(({ edge }) => pillWidth(edge.label ?? ""));
  const laneHalf = laneLabels.length > 0 ? (down ? Math.max(...laneLabels) / 2 : PILL_HEIGHT / 2) : 4;
  const laneRoom = detours.length > 0 ? LANE_PAD + (detours.length - 1) * LANE_STEP + laneHalf + 2 : 0;
  const across = down ? Math.max(...levels.map((level) => level.length)) : levels.length;
  const usable = down ? width - laneRoom : width - rightGaps.reduce((sum, gap) => sum + gap, 0);
  const boxWidth = Math.min(MAX_BOX_WIDTH, down ? (usable - (across - 1) * GAP) / across : usable / across);
  const longestWord = Math.max(...input.nodes.flatMap((node) => node.label.split(" ").map((word) => word.length)));
  const fitting = (boxWidth - 2 * BOX_PADDING) / (longestWord * CHAR_SHARE);
  const fontSize = Math.max(MIN_FONT, Math.min(MAX_FONT, Math.floor(fitting * 2) / 2));
  const lineHeight = Math.round(fontSize * LINE_SHARE);
  const linesOf = (label: string) => wrapLabel(label, boxWidth, fontSize);
  const boxHeight = Math.max(...input.nodes.map((node) => linesOf(node.label).length)) * lineHeight + 2 * BOX_PADDING;

  // Ranks along the flow, boxes across it, all in flow terms.
  const size = down ? { m: boxHeight, c: boxWidth } : { m: boxWidth, c: boxHeight };
  const crossGap = down ? GAP : ROW_GAP;
  const rankGaps = down
    ? levels.map((_, index) =>
        index === levels.length - 1
          ? turnRoom(index)
          : DOWN_RANK_GAP + turnRoom(index) + (fannedLabels(index) ? FAN_ROOM : 0),
      )
    : rightGaps;
  const extent = (count: number) => count * size.c + (count - 1) * crossGap;
  const crossSpan = down ? usable : Math.max(...levels.map((level) => extent(level.length)));
  const slots = new Map<string, Slot>();
  const gapTotal = rankGaps.reduce((sum, gap) => sum + gap, 0);
  let m = down ? 0 : Math.max(0, (width - levels.length * boxWidth - gapTotal) / 2);
  const gapStart: number[] = [];
  levels.forEach((level, index) => {
    const start = (crossSpan - extent(level.length)) / 2;
    level.forEach((id, slot) => {
      const c0 = start + slot * (size.c + crossGap);
      slots.set(id, { m0: m, m1: m + size.m, c0, c1: c0 + size.c, rank: index, slot, last: slot === level.length - 1 });
    });
    const gap = rankGaps[index] ?? 0;
    gapStart.push(m + size.m);
    m += size.m + gap;
  });
  const mEnd = m;
  const laneAt = (order: number) => crossSpan + LANE_PAD + order * LANE_STEP;

  // Which side of a box each arrow leaves and enters by. A lane arrow uses the side facing the lanes when its box is
  // the last of its rank, and otherwise the gap beside it, so the run out to the lane crosses no box.
  const ends: End[] = [];
  edges.forEach((edge, index) => {
    const from = slots.get(edge.from);
    const to = slots.get(edge.to);
    if (from === undefined || to === undefined) return;
    const order = lane.get(index);
    if (order === undefined) {
      ends.push({ edge: index, face: "m1", key: (to.c0 + to.c1) / 2, out: true });
      ends.push({ edge: index, face: "m0", key: (from.c0 + from.c1) / 2, out: false });
      return;
    }
    const isBack = to.rank <= from.rank;
    const side = from.last || edge.from === edge.to;
    const outFace: Face = side ? "c1" : "m1";
    const inFace: Face = to.last || edge.from === edge.to ? "c1" : isBack ? "m1" : "m0";
    ends.push({ edge: index, face: outFace, key: outFace === "c1" ? to.m0 : laneAt(order), out: true });
    ends.push({ edge: index, face: inFace, key: inFace === "c1" ? from.m0 : laneAt(order), out: false });
  });
  const port = new Map<string, number>();
  const byBoxFace = new Map<string, End[]>();
  for (const end of ends) {
    const edge = edges[end.edge];
    const box = end.out ? edge?.from : edge?.to;
    const group = `${box}|${end.face}`;
    byBoxFace.set(group, [...(byBoxFace.get(group) ?? []), end]);
  }
  for (const [group, list] of byBoxFace) {
    const slot = slots.get(group.split("|")[0] ?? "");
    if (slot === undefined) continue;
    list.sort((one, other) => one.key - other.key || one.edge - other.edge);
    const along = list[0]?.face === "c1";
    const centre = along ? (slot.m0 + slot.m1) / 2 : (slot.c0 + slot.c1) / 2;
    const length = along ? slot.m1 - slot.m0 : slot.c1 - slot.c0;
    list.forEach((end, index) => {
      port.set(`${end.edge}|${end.out}`, spread(centre, length, list.length, index));
    });
  }

  // Where each turn crosses its gap: the first turn on a side closest to the box, the next further out.
  const turnAt = (key: string) => {
    const turn = turns.find((candidate) => candidate.key === key);
    if (turn === undefined) return undefined;
    const sameSide = turns.filter((other) => other.gap === turn.gap && other.near === turn.near);
    const offset = TURN_EDGE + sameSide.indexOf(turn) * RUN_STEP;
    const start = gapStart[turn.gap] ?? 0;
    return turn.near === "start" ? start + offset : start + (rankGaps[turn.gap] ?? 0) - offset;
  };

  const flowPoints = edges.map((edge, index): Flow[] => {
    const from = slots.get(edge.from);
    const to = slots.get(edge.to);
    if (from === undefined || to === undefined) return [];
    const out = port.get(`${index}|true`) ?? 0;
    const inn = port.get(`${index}|false`) ?? 0;
    const order = lane.get(index);
    if (order === undefined)
      return [
        { m: from.m1, c: out },
        { m: to.m0, c: inn },
      ];
    const laneC = laneAt(order);
    const isBack = to.rank <= from.rank;
    const points: Flow[] = [];
    const turnOut = turnAt(`${index}|out`);
    const turnIn = turnAt(`${index}|in`);
    if (turnOut === undefined) points.push({ m: out, c: from.c1 }, { m: out, c: laneC });
    else {
      const turn = turnOut;
      points.push({ m: from.m1, c: out }, { m: turn, c: out }, { m: turn, c: laneC });
    }
    if (turnIn === undefined) points.push({ m: inn, c: laneC }, { m: inn, c: to.c1 });
    else {
      const turn = turnIn;
      points.push({ m: turn, c: laneC }, { m: turn, c: inn }, { m: isBack ? to.m1 : to.m0, c: inn });
    }
    return points;
  });

  // Back to x and y.
  const toPoint = (p: Flow): Point => (down ? { x: p.c, y: p.m } : { x: p.m, y: p.c });
  const contentCross = detours.length > 0 ? crossSpan + laneRoom : crossSpan;
  const height = down ? mEnd : contentCross;
  const boxes: FlowBox[] = input.nodes.flatMap((node) => {
    const slot = slots.get(node.id);
    if (slot === undefined) return [];
    const corner = toPoint({ m: slot.m0, c: slot.c0 });
    return [{ ...node, lines: linesOf(node.label), ...corner, width: boxWidth, height: boxHeight }];
  });
  const lines = flowPoints.map((points) => points.map(toPoint));
  const bounds = { x: 0, y: 0, width, height };
  // Labels go on in the lesson's order. While any still touches something, each is placed again with all the others
  // in place, since the first to go on could not see the ones after it.
  const labels = new Map<number, { label: FlowLabel; cost: number }>();
  const place = (index: number) => {
    const edge = edges[index];
    if (edge === undefined || !labelled(edge)) return;
    const placed = [...labels].filter(([other]) => other !== index).map(([, entry]) => entry.label);
    const others = lines.filter((_, other) => other !== index);
    const found = placeLabel(edge.label ?? "", lines[index] ?? [], boxes, placed, others, bounds);
    labels.set(index, found);
  };
  edges.forEach((_, index) => {
    place(index);
  });
  for (let round = 0; round < 3 && [...labels.values()].some((entry) => entry.cost > 0); round++)
    for (const index of labels.keys()) place(index);
  const arrows: FlowArrow[] = [];
  edges.forEach((edge, index) => {
    const points = lines[index] ?? [];
    const tip = points[points.length - 1];
    const before = points[points.length - 2];
    if (tip === undefined || before === undefined) return;
    const label = labels.get(index)?.label;
    arrows.push({
      from: edge.from,
      to: edge.to,
      points,
      path: roundedPath(points),
      head: arrowHead(tip, before),
      back: backOf(edge),
      ...(edge.highlight ? { highlight: true } : {}),
      ...(label ? { label } : {}),
    });
  });
  return { boxes, arrows, width, height, direction: down ? "down" : "right", fontSize, lineHeight };
}
