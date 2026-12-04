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
