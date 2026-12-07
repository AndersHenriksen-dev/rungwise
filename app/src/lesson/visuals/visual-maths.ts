/** The numbers behind the lesson visuals: plain functions of the values a lesson's visual block gives. */

/** The gain that undoes a loss: after losing `loss` of the start, the rest must grow by 1 / (1 − loss) − 1. */
export function recoveryGain(loss: number): number {
  return 1 / (1 - loss) - 1;
}

/** The balance at the end of each year from 0 to `years`, compound and simple, for one starting amount. */
export function growthPaths(principal: number, rate: number, years: number) {
  const span = Array.from({ length: years + 1 }, (_, year) => year);
  return {
    compound: span.map((year) => principal * (1 + rate) ** year),
    simple: span.map((year) => principal * (1 + rate * year)),
  };
}

/** What `amount` received in `years` is worth at each year from today (index 0) to the day it arrives. */
export function discountSteps(amount: number, rate: number, years: number): number[] {
  return Array.from({ length: years + 1 }, (_, year) => amount / (1 + rate) ** (years - year));
}

/** A round gridline spacing that gives 2 to 5 lines up to `max`: 1, 2 or 5 times a power of ten. */
export function gridStep(max: number): number {
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= rough);
  return step ?? 10 * power;
}

/** A gridline value written short: 40,000 as 40k, 2,500,000 as 2.5m. */
export function shortAmount(value: number): string {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}m`;
  if (value >= 1_000) return `${Number((value / 1_000).toFixed(1))}k`;
  return `${Number(value.toFixed(2))}`;
}

/** A point's quadrant of a 2x2 grid, in reading order: 0 top left, 1 top right, 2 bottom left, 3 bottom right. */
export function matrixQuadrant(x: number, y: number): 0 | 1 | 2 | 3 {
  const right = x >= 0.5 ? 1 : 0;
  return y >= 0.5 ? right : right === 1 ? 3 : 2;
}

/** The x labels a line chart can show without crowding: the first, the last, and evenly spaced ones between. */
export function tickIndexes(count: number, room: number): number[] {
  const step = Math.max(1, Math.ceil((count - 1) / Math.max(1, room - 1)));
  const picked = Array.from({ length: count }, (_, index) => index).filter((index) => index % step === 0);
  const last = count - 1;
  const lastPicked = picked[picked.length - 1] ?? 0;
  if (lastPicked !== last) {
    // A label right before the last would crowd it, so the last takes its place.
    if (last - lastPicked < step && picked.length > 1) picked.pop();
    picked.push(last);
  }
  return picked;
}

/** A gridline value for a chart whose values are written in `format`: shares as whole percent, amounts short. */
export function axisAmount(value: number, format: string | undefined): string {
  if (format === "pct" || format === "pct1") return `${Number((value * 100).toFixed(1))}%`;
  return value < 0 ? `-${shortAmount(-value)}` : shortAmount(value);
}

/**
 * The value range and gridlines of a line chart. The range always includes 0, so a chart whose values all sit below
 * it still shows the zero line, and it never collapses to nothing when every value is 0.
 */
export function lineScale(values: readonly number[]): { floor: number; high: number; grid: number[] } {
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values) * 1.08 || (low < 0 ? 0 : 1);
  const step = gridStep(high - low);
  const floor = Math.floor(low / step) * step;
  const grid = Array.from({ length: Math.floor((high - floor) / step + 1e-9) + 1 }, (_, index) => floor + index * step);
  return { floor, high, grid };
}
