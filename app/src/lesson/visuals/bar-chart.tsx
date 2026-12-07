import { formatValue } from "@rungwise/engine";
import type { Visual } from "@rungwise/schema";
import Svg, { Rect, Text as SvgText } from "react-native-svg";
import { useVisualColors, VisualFrame } from "./visual-frame";

type BarsVisual = Extract<Visual, { type: "bars" }>;

const ROW_HEIGHT = 34;
const BAR_HEIGHT = 22;
/** Room for a label such as "Year 10" or "ÅOP 2.9%" at 12 dp, and for the value printed after the bar. */
const LABEL_WIDTH = 82;
const VALUE_WIDTH = 78;
/** About how wide one character of a bold 12 dp value is, so a long value such as "8,000,000 kr" gets its room. */
const VALUE_CHAR_WIDTH = 7.4;

/**
 * The numbers of a worked example as horizontal bars, one row each, with the value written after the bar. Rows read
 * on a narrow phone where columns would squeeze their labels.
 */
export function BarChart({ visual }: { visual: BarsVisual }) {
  const c = useVisualColors();
  const show = (value: number) => formatValue(value, visual.format);
  const max = Math.max(...visual.bars.map((bar) => bar.value)) || 1;
  const height = visual.bars.length * ROW_HEIGHT;
  const description = visual.bars.map((bar) => `${bar.label} ${show(bar.value)}`).join(", ");
  return (
    <VisualFrame label={`Bar chart: ${description}`} caption={visual.caption}>
      {(width) => {
        const longest = Math.max(...visual.bars.map((bar) => show(bar.value).length));
        const span = Math.max(10, width - LABEL_WIDTH - Math.max(VALUE_WIDTH, longest * VALUE_CHAR_WIDTH + 8));
        return (
          <Svg width={width} height={height}>
            {visual.bars
              .map((bar, row) => ({ bar, row }))
              .map(({ bar, row }) => {
                const y = row * ROW_HEIGHT + (ROW_HEIGHT - BAR_HEIGHT) / 2;
                const barWidth = Math.max(2, (span * bar.value) / max);
                return [
                  <SvgText key={`l${row}`} x={0} y={y + 15} fill={c("ink")} fontSize={12}>
                    {bar.label}
                  </SvgText>,
                  <Rect
                    key={`b${row}`}
                    x={LABEL_WIDTH}
                    y={y}
                    width={barWidth}
                    height={BAR_HEIGHT}
                    rx={6}
                    fill={bar.highlight ? c("accent") : c("bar")}
                  />,
                  <SvgText
                    key={`v${row}`}
                    x={LABEL_WIDTH + barWidth + 6}
                    y={y + 15}
                    fill={c("ink")}
                    fontSize={12}
                    fontWeight={bar.highlight ? "700" : "400"}
                  >
                    {show(bar.value)}
                  </SvgText>,
                ];
              })}
          </Svg>
        );
      }}
    </VisualFrame>
  );
}
