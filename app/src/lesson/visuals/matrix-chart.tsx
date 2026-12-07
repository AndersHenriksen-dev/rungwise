import type { Visual } from "@rungwise/schema";
import Svg, { Circle, Line, Rect, Text as SvgText } from "react-native-svg";
import { layoutMatrix } from "./matrix-layout";
import { useVisualColors, VisualFrame } from "./visual-frame";
import { matrixQuadrant } from "./visual-maths";

type MatrixVisual = Extract<Visual, { type: "matrix" }>;

/**
 * A 2x2 grid with labelled axes and the lesson's items placed on it, such as value against effort. Quadrant names sit
 * in the outer corners, where items rarely go; the lesson places items so their labels do not collide.
 */
export function MatrixChart({ visual }: { visual: MatrixVisual }) {
  const c = useVisualColors();
  const where = (item: MatrixVisual["items"][number]) => {
    const quadrant = visual.quadrants?.[matrixQuadrant(item.x, item.y)];
    const xEnd = item.x < 0.5 ? visual.x.low : visual.x.high;
    const yEnd = item.y < 0.5 ? visual.y.low : visual.y.high;
    const place = quadrant ?? `${visual.x.label} ${xEnd}, ${visual.y.label} ${yEnd}`;
    return item.highlight ? `${place}, highlighted` : place;
  };
  const yTitle = `↑ ${visual.y.label}`;
  const xTitle = `${visual.x.label} →`;
  const description = visual.items.map((item) => `${item.label}: ${where(item)}`).join("; ");
  return (
    <VisualFrame
      label={`Matrix of ${visual.y.label} against ${visual.x.label}. ${description}`}
      caption={visual.caption}
    >
      {(width) => {
        const { grid, height, corners, dots } = layoutMatrix(visual, width);
        const left = grid.x;
        const right = grid.x + grid.width;
        const bottom = grid.y + grid.height;
        return (
          <Svg width={width} height={height}>
            <Rect {...grid} fill={c("ground")} stroke={c("line")} />
            <Line x1={left + grid.width / 2} x2={left + grid.width / 2} y1={grid.y} y2={bottom} stroke={c("line")} />
            <Line x1={left} x2={right} y1={grid.y + grid.height / 2} y2={grid.y + grid.height / 2} stroke={c("line")} />
            {corners.map((corner, index) => (
              <SvgText
                // biome-ignore lint/suspicious/noArrayIndexKey: the four corners never reorder
                key={index}
                x={corner.anchor === "start" ? corner.x : corner.x + corner.width}
                y={corner.baseline}
                fill={c("muted")}
                fontSize={11}
                textAnchor={corner.anchor}
              >
                {corner.text}
              </SvgText>
            ))}
            <SvgText x={left} y={14} fill={c("ink")} fontSize={12} fontWeight="700">
              {yTitle}
            </SvgText>
            <SvgText x={left - 6} y={grid.y + 12} fill={c("muted")} fontSize={11} textAnchor="end">
              {visual.y.high}
            </SvgText>
            <SvgText x={left - 6} y={bottom - 2} fill={c("muted")} fontSize={11} textAnchor="end">
              {visual.y.low}
            </SvgText>
            <SvgText x={left} y={bottom + 14} fill={c("muted")} fontSize={11}>
              {visual.x.low}
            </SvgText>
            <SvgText x={right} y={bottom + 14} fill={c("muted")} fontSize={11} textAnchor="end">
              {visual.x.high}
            </SvgText>
            <SvgText
              x={left + grid.width / 2}
              y={bottom + 30}
              fill={c("ink")}
              fontSize={12}
              fontWeight="700"
              textAnchor="middle"
            >
              {xTitle}
            </SvgText>
            {dots.map((dot, index) => [
              <Circle
                // biome-ignore lint/suspicious/noArrayIndexKey: items keep the lesson's order
                key={`d${index}`}
                cx={dot.x}
                cy={dot.y}
                r={dot.r}
                fill={dot.highlight ? c("accent") : c("ink")}
                stroke={c("ink")}
                strokeWidth={dot.highlight ? 1.5 : 0}
              />,
              <SvgText
                // biome-ignore lint/suspicious/noArrayIndexKey: as above
                key={`l${index}`}
                x={dot.label.anchor === "start" ? dot.label.x : dot.label.x + dot.label.width}
                y={dot.label.baseline}
                fill={c("ink")}
                fontSize={12}
                fontWeight={dot.highlight ? "700" : "400"}
                textAnchor={dot.label.anchor}
              >
                {dot.label.text}
              </SvgText>,
            ])}
          </Svg>
        );
      }}
    </VisualFrame>
  );
}
