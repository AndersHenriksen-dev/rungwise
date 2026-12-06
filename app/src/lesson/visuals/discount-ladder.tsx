import { formatValue } from "@rungwise/engine";
import type { Visual } from "@rungwise/schema";
import { useState } from "react";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { Slider } from "@/components/slider";
import { useVisualColors, VisualFrame } from "./visual-frame";
import { discountSteps } from "./visual-maths";

type DiscountVisual = Extract<Visual, { type: "discount" }>;

const HEIGHT = 220;
const GAP = 4;
/** Slider ranges, matching the schema's limits for rate and years. */
const RATE = { min: 0.01, max: 0.12, step: 0.01 };
const YEARS = { min: 2, max: 12, step: 1 };

function Ladder({ amount, rate, years, width }: { amount: number; rate: number; years: number; width: number }) {
  const c = useVisualColors();
  const steps = discountSteps(amount, rate, years);
  const top = 22;
  const bottom = 22;
  const barWidth = (width - GAP * years) / (years + 1);
  const y = (value: number) => HEIGHT - bottom - ((HEIGHT - bottom - top) * value) / amount;
  const kr = (value: number) => formatValue(value, "kr");
  const text = (x: number, ty: number, value: string, anchor: "start" | "middle" | "end", bold = false) => (
    <SvgText
      x={x}
      y={ty}
      fill={bold ? c("ink") : c("muted")}
      fontSize={bold ? 12 : 11}
      fontWeight={bold ? "700" : "400"}
      textAnchor={anchor}
    >
      {value}
    </SvgText>
  );
  return (
    <Svg width={width} height={HEIGHT}>
      {steps
        .map((value, year) => ({ value, year }))
        .map(({ value, year }) => {
          const x = year * (barWidth + GAP);
          const fill = year === 0 ? c("accent") : year === years ? c("ink") : c("bar");
          return (
            <Rect
              key={year}
              x={x}
              y={y(value)}
              width={barWidth}
              height={y(0) - y(value)}
              rx={Math.min(6, barWidth / 3)}
              fill={fill}
            />
          );
        })}
      <Line x1={0} x2={width} y1={y(0)} y2={y(0)} stroke={c("line")} />
      {text(0, y(steps[0] ?? 0) - 7, kr(steps[0] ?? 0), "start", true)}
      {text(width, y(amount) - 7, kr(amount), "end", true)}
      {text(0, HEIGHT - 4, "today", "start")}
      {text(width / 2, HEIGHT - 4, `÷ ${formatValue(1 + rate, "d2")} per year back`, "middle")}
      {text(width, HEIGHT - 4, `in ${years} years`, "end")}
    </Svg>
  );
}

/** An amount received in the future stepped back to today, one bar (one division by 1 + r) per year. */
export function DiscountLadder({ visual }: { visual: DiscountVisual }) {
  const [rate, setRate] = useState(visual.rate);
  const [years, setYears] = useState(visual.years);
  const today = visual.amount / (1 + rate) ** years;
  const kr = (value: number) => formatValue(value, "kr");
  return (
    <VisualFrame
      label={`Bar chart: ${kr(visual.amount)} in ${years} years is worth ${kr(today)} today`}
      summary={`${kr(visual.amount)} in ${years} years is worth ${kr(today)} today at ${formatValue(rate, "pct")} a year.`}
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
      {(width) => <Ladder amount={visual.amount} rate={rate} years={years} width={width} />}
    </VisualFrame>
  );
}
