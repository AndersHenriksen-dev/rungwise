import type { Visual } from "@rungwise/schema";
import Svg, { Circle, Line, Rect, Text as SvgText } from "react-native-svg";
import { useVisualColors, VisualFrame } from "./visual-frame";
import { matrixQuadrant } from "./visual-maths";

type MatrixVisual = Extract<Visual, { type: "matrix" }>;

/** Room for the y axis's low and high words (6 characters at most) left of the grid, and the axis titles. */
const LEFT = 46;
const RIGHT = 6;
const TOP = 22;
const BOTTOM = 36;
const MAX_GRID = 260;
/** Items are drawn inside this share of each axis, so a dot at 0 or 1 never sits on the border. */
const INSET = 0.06;
/** Past this x, an item's label goes to the left of its dot, so it stays on the card. */
const LABEL_FLIP = 0.62;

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
        const gridWidth = width - LEFT - RIGHT;
        const gridHeight = Math.min(gridWidth, MAX_GRID);
        const height = TOP + gridHeight + BOTTOM;
        const px = (x: number) => LEFT + gridWidth * (INSET + (1 - 2 * INSET) * x);
        const py = (y: number) => TOP + gridHeight * (1 - INSET - (1 - 2 * INSET) * y);
        const corners = [
          { x: LEFT + 6, y: TOP + 14, anchor: "start" },
          { x: LEFT + gridWidth - 6, y: TOP + 14, anchor: "end" },
          { x: LEFT + 6, y: TOP + gridHeight - 6, anchor: "start" },
          { x: LEFT + gridWidth - 6, y: TOP + gridHeight - 6, anchor: "end" },
        ] as const;
        return (
          <Svg width={width} height={height}>
            <Rect x={LEFT} y={TOP} width={gridWidth} height={gridHeight} fill={c("ground")} stroke={c("line")} />
            <Line
              x1={LEFT + gridWidth / 2}
              x2={LEFT + gridWidth / 2}
              y1={TOP}
              y2={TOP + gridHeight}
              stroke={c("line")}
            />
            <Line
              x1={LEFT}
              x2={LEFT + gridWidth}
              y1={TOP + gridHeight / 2}
              y2={TOP + gridHeight / 2}
              stroke={c("line")}
            />
            {visual.quadrants?.map((name, index) => {
              const corner = corners[index];
              return corner ? (
                <SvgText
                  key={name}
                  x={corner.x}
                  y={corner.y}
                  fill={c("muted")}
                  fontSize={11}
                  textAnchor={corner.anchor}
                >
                  {name}
                </SvgText>
              ) : null;
            })}
            <SvgText x={LEFT} y={14} fill={c("ink")} fontSize={12} fontWeight="700">
              {yTitle}
            </SvgText>
            <SvgText x={LEFT - 6} y={TOP + 12} fill={c("muted")} fontSize={11} textAnchor="end">
              {visual.y.high}
            </SvgText>
            <SvgText x={LEFT - 6} y={TOP + gridHeight - 2} fill={c("muted")} fontSize={11} textAnchor="end">
              {visual.y.low}
            </SvgText>
            <SvgText x={LEFT} y={TOP + gridHeight + 14} fill={c("muted")} fontSize={11}>
              {visual.x.low}
            </SvgText>
            <SvgText x={LEFT + gridWidth} y={TOP + gridHeight + 14} fill={c("muted")} fontSize={11} textAnchor="end">
              {visual.x.high}
            </SvgText>
            <SvgText
              x={LEFT + gridWidth / 2}
              y={TOP + gridHeight + 30}
              fill={c("ink")}
              fontSize={12}
              fontWeight="700"
              textAnchor="middle"
            >
              {xTitle}
            </SvgText>
            {visual.items.map((item) => {
              const flip = item.x > LABEL_FLIP;
              return [
                <Circle
                  key={`d${item.label}`}
                  cx={px(item.x)}
                  cy={py(item.y)}
                  r={item.highlight ? 7 : 5}
                  fill={item.highlight ? c("accent") : c("ink")}
                  stroke={c("ink")}
                  strokeWidth={item.highlight ? 1.5 : 0}
                />,
                <SvgText
                  key={`l${item.label}`}
                  x={px(item.x) + (flip ? -10 : 10)}
                  y={py(item.y) + 4}
                  fill={c("ink")}
                  fontSize={12}
                  fontWeight={item.highlight ? "700" : "400"}
                  textAnchor={flip ? "end" : "start"}
                >
                  {item.label}
                </SvgText>,
              ];
            })}
          </Svg>
        );
      }}
    </VisualFrame>
  );
}
