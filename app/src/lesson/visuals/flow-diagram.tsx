import type { Visual } from "@rungwise/schema";
import Svg, { G, Path, Rect, Text as SvgText } from "react-native-svg";
import type { ColorName } from "@/theme/theme";
import { EDGE_FONT, type FlowBox, type FlowKind, layoutFlow } from "./flow-layout";
import { useVisualColors, VisualFrame } from "./visual-frame";

type FlowVisual = Extract<Visual, { type: "flow" }>;

/**
 * Each kind's fill, border and text colour. Model calls carry the accent, since they are what the AI lessons are about;
 * step and decision are the plain kinds for other diagrams, and take the accent only when highlighted.
 */
const KIND_STYLE: Record<FlowKind, { fill: ColorName; stroke: ColorName; text: ColorName; dashed?: boolean }> = {
  llm: { fill: "accent", stroke: "accent", text: "on-accent" },
  tool: { fill: "sunken", stroke: "line", text: "ink" },
  gate: { fill: "surface", stroke: "ink", text: "ink" },
  human: { fill: "surface", stroke: "muted", text: "ink", dashed: true },
  data: { fill: "ground", stroke: "line", text: "muted" },
  end: { fill: "ink", stroke: "ink", text: "inverse" },
  step: { fill: "sunken", stroke: "line", text: "ink" },
  decision: { fill: "surface", stroke: "ink", text: "ink" },
};
const HIGHLIGHT_STYLE = { fill: "accent", stroke: "accent", text: "on-accent" } as const;

function Box({ box, fontSize, lineHeight }: { box: FlowBox; fontSize: number; lineHeight: number }) {
  const c = useVisualColors();
  const style = box.highlight ? { ...KIND_STYLE[box.kind], ...HIGHLIGHT_STYLE } : KIND_STYLE[box.kind];
  const framed = box.kind === "gate" || box.kind === "decision";
  const firstLine = box.y + box.height / 2 - ((box.lines.length - 1) * lineHeight) / 2 + fontSize / 3;
  return (
    <G>
      <Rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        rx={box.kind === "human" ? box.height / 2 : framed ? 4 : 10}
        fill={c(style.fill)}
        stroke={c(style.stroke)}
        strokeWidth={framed ? 2 : 1}
        strokeDasharray={style.dashed ? "4 3" : undefined}
      />
      {box.lines.map((line, index) => (
        <SvgText
          // biome-ignore lint/suspicious/noArrayIndexKey: the lines of one label never reorder
          key={index}
          x={box.x + box.width / 2}
          y={firstLine + index * lineHeight}
          fill={c(style.text)}
          fontSize={fontSize}
          fontWeight="600"
          textAnchor="middle"
        >
          {line}
        </SvgText>
      ))}
    </G>
  );
}

/** Boxes joined by arrows, laid out from the lesson's list of nodes and edges. Loops curve around the side. */
export function FlowDiagram({ visual }: { visual: FlowVisual }) {
  const c = useVisualColors();
  const description = visual.edges
    .map((edge) => {
      const name = (id: string) => {
        const node = visual.nodes.find((candidate) => candidate.id === id);
        return node?.highlight ? `${node.label} (highlighted)` : (node?.label ?? id);
      };
      const tags = [edge.label, edge.highlight ? "highlighted" : undefined].filter(Boolean).join(", ");
      return `${name(edge.from)} to ${name(edge.to)}${tags ? ` (${tags})` : ""}`;
    })
    .join(", ");
  return (
    <VisualFrame label={`Diagram: ${description}`} caption={visual.caption}>
      {(width) => {
        const layout = layoutFlow(visual, width);
        return (
          <Svg width={width} height={layout.height}>
            {layout.arrows.map((arrow, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: arrows follow the lesson's edge order, which never changes
              <G key={index}>
                <Path
                  d={arrow.path}
                  stroke={c(arrow.highlight ? "accent" : "muted")}
                  strokeWidth={arrow.highlight ? 3 : 1.5}
                  strokeDasharray={arrow.back ? "5 4" : undefined}
                  fill="none"
                />
                <Path d={arrow.head} fill={c(arrow.highlight ? "accent" : "muted")} />
              </G>
            ))}
            {layout.boxes.map((box) => (
              <Box key={box.id} box={box} fontSize={layout.fontSize} lineHeight={layout.lineHeight} />
            ))}
            {layout.arrows.map((arrow, index) =>
              arrow.label ? (
                // biome-ignore lint/suspicious/noArrayIndexKey: as above
                <G key={index}>
                  <Rect
                    x={arrow.label.x}
                    y={arrow.label.y}
                    width={arrow.label.width}
                    height={arrow.label.height}
                    rx={4}
                    fill={c("surface")}
                  />
                  <SvgText
                    x={arrow.label.x + arrow.label.width / 2}
                    y={arrow.label.y + arrow.label.height / 2 + 4}
                    fill={c("muted")}
                    fontSize={EDGE_FONT}
                    textAnchor="middle"
                  >
                    {arrow.label.text}
                  </SvgText>
                </G>
              ) : null,
            )}
          </Svg>
        );
      }}
    </VisualFrame>
  );
}
