import { formatValue } from "@rungwise/engine";
import type { Visual } from "@rungwise/schema";
import { Text, View } from "react-native";
import Svg, { Circle, Line, Path, Text as SvgText } from "react-native-svg";
import type { ColorName } from "@/theme/theme";
import { useVisualColors, VisualFrame } from "./visual-frame";
import { axisAmount, gridStep, tickIndexes } from "./visual-maths";

type LinesVisual = Extract<Visual, { type: "lines" }>;
type Series = LinesVisual["series"][number];

const HEIGHT = 220;
const LEFT = 44;
const RIGHT = 12;
const TOP = 20;
const BOTTOM = 22;
/** About how much width one x label needs at 11 dp, such as "Month 12". */
const TICK_WIDTH = 46;

/** Plain lines in ink, then muted; the series the lesson is about in the accent and thicker. */
function seriesStyle(series: Series, index: number): { color: ColorName; width: number; dash: string | undefined } {
  const color: ColorName = series.highlight ? "accent" : index === 0 ? "ink" : "muted";
  return { color, width: series.highlight ? 3 : 2, dash: series.dashed ? "6 4" : undefined };
}

/** Where a series ends: its last value that has an x label. */
function lastValue(series: Series, visual: LinesVisual): number {
  return series.values[Math.min(series.values.length, visual.xLabels.length) - 1] ?? 0;
}

function Legend({ visual }: { visual: LinesVisual }) {
  const c = useVisualColors();
  return (
    <View className="flex-row flex-wrap gap-x-4 gap-y-1">
      {visual.series.map((series, index) => {
        const style = seriesStyle(series, index);
        return (
          <View key={series.label} className="flex-row items-center gap-2">
            <Svg width={22} height={8}>
              <Line
                x1={1}
                x2={21}
                y1={4}
                y2={4}
                stroke={c(style.color)}
                strokeWidth={style.width}
                strokeDasharray={style.dash}
              />
            </Svg>
            <Text className={series.highlight ? "text-sm font-bold text-ink" : "text-sm text-ink"}>
              {series.highlight
                ? `${series.label}: ${formatValue(lastValue(series, visual), visual.format)}`
                : series.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function Chart({ visual, width }: { visual: LinesVisual; width: number }) {
  const c = useVisualColors();
  const count = visual.xLabels.length;
  const all = visual.series.flatMap((series) => series.values);
  const low = Math.min(0, ...all);
  const high = Math.max(...all) * 1.08 || 1;
  const step = gridStep(high - low);
  const floor = Math.floor(low / step) * step;
  const grid = Array.from({ length: Math.floor((high - floor) / step) + 1 }, (_, index) => floor + index * step);
  const x = (index: number) => LEFT + ((width - LEFT - RIGHT) * index) / (count - 1);
  const y = (value: number) => HEIGHT - BOTTOM - ((HEIGHT - BOTTOM - TOP) * (value - floor)) / (high - floor);
  const path = (values: readonly number[]) =>
    values.map((value, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join("");
  const ticks = tickIndexes(count, Math.floor((width - LEFT - RIGHT) / TICK_WIDTH) + 1);
  return (
    <Svg width={width} height={HEIGHT}>
      {grid.map((value) => (
        <Line
          key={value}
          x1={LEFT}
          x2={width - RIGHT}
          y1={y(value)}
          y2={y(value)}
          stroke={c("line")}
          strokeDasharray={value === 0 ? undefined : "2 4"}
        />
      ))}
      {grid.map((value) => (
        <SvgText key={`g${value}`} x={LEFT - 6} y={y(value) + 4} fill={c("muted")} fontSize={11} textAnchor="end">
          {axisAmount(value, visual.format)}
        </SvgText>
      ))}
      {ticks.map((index) => (
        <SvgText
          key={`t${index}`}
          x={x(index)}
          y={HEIGHT - 4}
          fill={c("muted")}
          fontSize={11}
          textAnchor={index === 0 ? "start" : index === count - 1 ? "end" : "middle"}
        >
          {visual.xLabels[index]}
        </SvgText>
      ))}
      {visual.series.map((series, index) => {
        const style = seriesStyle(series, index);
        return (
          <Path
            key={series.label}
            d={path(series.values.slice(0, count))}
            stroke={c(style.color)}
            strokeWidth={style.width}
            strokeDasharray={style.dash}
            strokeLinejoin="round"
            fill="none"
          />
        );
      })}
      {visual.series
        .filter((series) => series.highlight)
        .map((series) => {
          const last = Math.min(series.values.length, count) - 1;
          return (
            <Circle
              key={`e${series.label}`}
              cx={x(last)}
              cy={y(lastValue(series, visual))}
              r={4.5}
              fill={c("accent")}
              stroke={c("ink")}
            />
          );
        })}
    </Svg>
  );
}

/**
 * Up to three series over time, such as a budget S-curve against actual cost. A series may stop early, which is how
 * a status report shows actuals to date against the full plan. The legend under the picture names each line and
 * gives the highlighted series' latest value, which on the picture would collide with the other lines.
 */
export function LineChart({ visual }: { visual: LinesVisual }) {
  const show = (value: number) => formatValue(value, visual.format);
  const description = visual.series
    .map((series) => {
      const last = Math.min(series.values.length, visual.xLabels.length) - 1;
      return `${series.label} from ${show(series.values[0] ?? 0)} at ${visual.xLabels[0]} to ${show(series.values[last] ?? 0)} at ${visual.xLabels[last]}`;
    })
    .join("; ");
  return (
    <VisualFrame label={`Line chart: ${description}`} caption={visual.caption} controls={<Legend visual={visual} />}>
      {(width) => <Chart visual={visual} width={width} />}
    </VisualFrame>
  );
}
