import { formatValue } from "@rungwise/engine";
import type { Visual } from "@rungwise/schema";
import { useState } from "react";
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { Slider } from "@/components/slider";
import { useVisualColors, VisualFrame } from "./visual-frame";
import { gridStep, growthPaths, shortAmount } from "./visual-maths";

type GrowthVisual = Extract<Visual, { type: "growth" }>;

const HEIGHT = 220;
/** Slider ranges, matching the schema's limits for rate and years. */
const RATE = { min: 0.01, max: 0.12, step: 0.01 };
const YEARS = { min: 5, max: 40, step: 1 };

function Chart({ principal, rate, years, width }: { principal: number; rate: number; years: number; width: number }) {
  const c = useVisualColors();
  const { compound, simple } = growthPaths(principal, rate, years);
  const final = compound[years] ?? principal;
  const finalSimple = simple[years] ?? principal;
  const left = 40;
  const right = 10;
  const top = 12;
  const bottom = 22;
  const yMax = Math.max(final * 1.08, principal * 2);
  const x = (year: number) => left + ((width - left - right) * year) / years;
  const y = (value: number) => HEIGHT - bottom - ((HEIGHT - bottom - top) * value) / yMax;
  const line = (values: readonly number[]) =>
    values.map((value, year) => `${year === 0 ? "M" : "L"}${x(year).toFixed(1)} ${y(value).toFixed(1)}`).join("");
  const backAlongSimple = simple
    .map((value, year) => `L${x(year).toFixed(1)} ${y(value).toFixed(1)}`)
    .reverse()
    .join("");
  const step = gridStep(yMax);
  const grid = Array.from({ length: Math.floor(yMax / step) + 1 }, (_, index) => index * step);
  const label = (lx: number, ly: number, text: string, anchor: "start" | "middle" | "end", bold = false) => (
    <SvgText
      key={`${text}-${lx}`}
      x={lx}
      y={ly}
      fill={bold ? c("ink") : c("muted")}
      fontSize={bold ? 12 : 11}
      fontWeight={bold ? "700" : "400"}
      textAnchor={anchor}
    >
      {text}
    </SvgText>
  );
  return (
    <Svg width={width} height={HEIGHT}>
      {grid.map((value) => (
        <Line
          key={value}
          x1={left}
          x2={width - right}
          y1={y(value)}
          y2={y(value)}
          stroke={c("line")}
          strokeDasharray={value === 0 ? undefined : "2 4"}
        />
      ))}
      {grid.map((value) => label(left - 6, y(value) + 4, shortAmount(value), "end"))}
      {label(x(0), HEIGHT - 4, "now", "middle")}
      {label(x(years), HEIGHT - 4, `${years} y`, "end")}
      <Path d={`${line(compound)}${backAlongSimple}Z`} fill={c("accent")} opacity={0.55} />
      <Rect x={left} y={y(principal)} width={width - left - right} height={y(0) - y(principal)} fill={c("bar")} />
      {label(left + 8, y(principal / 2) + 4, "what you put in", "start")}
      <Path d={line(simple)} stroke={c("muted")} strokeWidth={2} strokeDasharray="5 4" fill="none" />
      <Path d={line(compound)} stroke={c("ink")} strokeWidth={2.5} fill="none" />
      <Circle cx={x(years)} cy={y(final)} r={5} fill={c("ink")} />
      {label(x(years) - 12, y(final) + 4, "compound", "end", true)}
      {label(x(years) - 4, y(finalSimple) + 20, "simple", "end")}
    </Svg>
  );
}

/** Compound growth against simple growth of the same amount, with the gap between them (interest on interest) shaded. */
export function GrowthChart({ visual }: { visual: GrowthVisual }) {
  const [rate, setRate] = useState(visual.rate);
  const [years, setYears] = useState(visual.years);
  const { compound, simple } = growthPaths(visual.principal, rate, years);
  const final = compound[years] ?? visual.principal;
  const finalSimple = simple[years] ?? visual.principal;
  const kr = (value: number) => formatValue(value, "kr");
  return (
    <VisualFrame
      label={`Line chart: ${kr(visual.principal)} grows to ${kr(final)} compound and ${kr(finalSimple)} simple`}
      summary={`${kr(visual.principal)} at ${formatValue(rate, "pct")} for ${years} years: ${kr(final)} compound, ${kr(finalSimple)} simple. ${kr(final - finalSimple)} of it is interest on interest, the yellow area.`}
      caption={visual.caption}
      controls={
        visual.interactive ? (
          <>
            <Slider {...RATE} label="Rate" value={rate} display={formatValue(rate, "pct")} onChange={setRate} />
            <Slider {...YEARS} label="Years" value={years} display={`${years}`} onChange={setYears} />
          </>
        ) : null
      }
    >
      {(width) => <Chart principal={visual.principal} rate={rate} years={years} width={width} />}
    </VisualFrame>
  );
}
