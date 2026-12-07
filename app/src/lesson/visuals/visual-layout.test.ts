import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Visual } from "@rungwise/schema";
import { layoutFlow } from "./flow-layout";
import { contains, inflate, overlaps, type Point, segmentHitsRect, segments } from "./geometry";
import { layoutMatrix } from "./matrix-layout";
import { parseVisual } from "./parse-visual";

/**
 * The layout check: every visual in every lesson, laid out at three phone widths, must keep its labels clear of boxes,
 * other labels and other lines, and its lines out of boxes and off each other. A lesson that breaks it fails here,
 * before anyone sees the picture.
 */

const NODES = join(__dirname, "..", "..", "..", "..", "content", "nodes");
const WIDTHS = [300, 340, 380];
/** Narrower than this, a box's label would need type below 9 dp. */
const MIN_BOX = 56;

function lessonVisuals(): { where: string; visual: Visual }[] {
  return readdirSync(NODES).flatMap((node) => {
    const text = readFileSync(join(NODES, node, "lesson.md"), "utf8");
    const blocks = [...text.matchAll(/```visual\n([\s\S]*?)```/g)].map((match) => match[1] ?? "");
    return blocks.flatMap((block, index) => {
      const visual = parseVisual(block);
      return visual ? [{ where: `${node} #${index + 1}`, visual }] : [];
    });
  });
}

/** Two straight pieces that lie along the same line and share more than a point. */
function runTogether([a, b]: readonly [Point, Point], [c, d]: readonly [Point, Point]): boolean {
  const flat = (p: Point, q: Point) => Math.abs(p.y - q.y) < 0.5;
  const upright = (p: Point, q: Point) => Math.abs(p.x - q.x) < 0.5;
  const shared = (lo1: number, hi1: number, lo2: number, hi2: number) =>
    Math.min(Math.max(lo1, hi1), Math.max(lo2, hi2)) - Math.max(Math.min(lo1, hi1), Math.min(lo2, hi2)) > 2;
  if (flat(a, b) && flat(c, d) && Math.abs(a.y - c.y) < 3) return shared(a.x, b.x, c.x, d.x);
  if (upright(a, b) && upright(c, d) && Math.abs(a.x - c.x) < 3) return shared(a.y, b.y, c.y, d.y);
  return false;
}

/** Every layout problem of one flow diagram at one width, in words. */
function flowProblems(visual: Extract<Visual, { type: "flow" }>, width: number): string[] {
  const layout = layoutFlow(visual, width);
  const problems: string[] = [];
  const area = { x: 0, y: 0, width, height: layout.height };
  for (const [i, box] of layout.boxes.entries()) {
    if (!contains(area, box)) problems.push(`box ${box.id} leaves the picture`);
    if (box.width < MIN_BOX) problems.push(`box ${box.id} is only ${Math.round(box.width)} dp wide`);
    for (const other of layout.boxes.slice(i + 1))
      if (overlaps(box, other)) problems.push(`boxes ${box.id} and ${other.id} overlap`);
  }
  for (const [i, arrow] of layout.arrows.entries()) {
    const name = `${arrow.from}->${arrow.to}`;
    if (arrow.points.some((p) => p.x < 0 || p.y < 0 || p.x > width || p.y > layout.height))
      problems.push(`arrow ${name} leaves the picture`);
    for (const box of layout.boxes)
      if (segments(arrow.points).some(([a, b]) => segmentHitsRect(a, b, inflate(box, -1))))
        problems.push(`arrow ${name} runs through box ${box.id}`);
    for (const other of layout.arrows.slice(i + 1))
      if (segments(arrow.points).some((one) => segments(other.points).some((two) => runTogether(one, two))))
        problems.push(`arrows ${name} and ${other.from}->${other.to} run on top of each other`);
    const label = arrow.label;
    if (label === undefined) continue;
    if (!contains(area, label)) problems.push(`label ${label.text} leaves the picture`);
    for (const box of layout.boxes) if (overlaps(label, box)) problems.push(`label ${label.text} covers box ${box.id}`);
    for (const other of layout.arrows) {
      if (other === arrow) continue;
      if (other.label && overlaps(label, other.label))
        problems.push(`labels ${label.text} and ${other.label.text} collide`);
      if (segments(other.points).some(([a, b]) => segmentHitsRect(a, b, label)))
        problems.push(`label ${label.text} sits on arrow ${other.from}->${other.to}`);
    }
  }
  return [...new Set(problems)].map((problem) => `${problem} at ${width} dp`);
}

/** Every layout problem of one matrix at one width: labels must stay in the grid and clear of everything else. */
function matrixProblems(visual: Extract<Visual, { type: "matrix" }>, width: number): string[] {
  const { grid, corners, dots } = layoutMatrix(visual, width);
  const problems: string[] = [];
  const middle = { x: grid.x + grid.width / 2, y: grid.y + grid.height / 2 };
  const midLines: [Point, Point][] = [
    [
      { x: middle.x, y: grid.y },
      { x: middle.x, y: grid.y + grid.height },
    ],
    [
      { x: grid.x, y: middle.y },
      { x: grid.x + grid.width, y: middle.y },
    ],
  ];
  for (const [i, dot] of dots.entries()) {
    const label = dot.label;
    if (!contains(grid, label)) problems.push(`label ${label.text} leaves the grid`);
    if (midLines.some(([a, b]) => segmentHitsRect(a, b, label)))
      problems.push(`label ${label.text} crosses a centre line`);
    for (const corner of corners)
      if (overlaps(label, corner)) problems.push(`label ${label.text} covers ${corner.text}`);
    for (const [j, other] of dots.entries()) {
      if (i === j) continue;
      const spot = { x: other.x - other.r, y: other.y - other.r, width: 2 * other.r, height: 2 * other.r };
      if (overlaps(label, spot)) problems.push(`label ${label.text} covers the dot of ${other.label.text}`);
      if (j > i && overlaps(label, other.label)) problems.push(`labels ${label.text} and ${other.label.text} collide`);
    }
  }
  return problems.map((problem) => `${problem} at ${width} dp`);
}

const visuals = lessonVisuals();

describe("lesson visuals", () => {
  it("finds the visuals in the lessons", () => {
    expect(visuals.length).toBeGreaterThan(100);
  });

  it("lays out every flow diagram with nothing colliding", () => {
    const problems = visuals.flatMap(({ where, visual }) =>
      visual.type === "flow" ? WIDTHS.flatMap((width) => flowProblems(visual, width)).map((p) => `${where}: ${p}`) : [],
    );
    expect(problems).toEqual([]);
  });

  it("keeps every matrix label in its grid and clear of the rest", () => {
    const problems = visuals.flatMap(({ where, visual }) =>
      visual.type === "matrix"
        ? WIDTHS.flatMap((width) => matrixProblems(visual, width)).map((p) => `${where}: ${p}`)
        : [],
    );
    expect(problems).toEqual([]);
  });
});
