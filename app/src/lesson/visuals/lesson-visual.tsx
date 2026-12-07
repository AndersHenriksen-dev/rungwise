import { useMemo } from "react";
import { BarChart } from "./bar-chart";
import { DiscountLadder } from "./discount-ladder";
import { FlowDiagram } from "./flow-diagram";
import { GrowthChart } from "./growth-chart";
import { LineChart } from "./line-chart";
import { LossRecovery } from "./loss-recovery";
import { MatrixChart } from "./matrix-chart";
import { parseVisual } from "./parse-visual";

/** One ```visual block from a lesson, drawn by its type. A block that cannot be read is left out. */
export function LessonVisual({ source }: { source: string }) {
  const visual = useMemo(() => parseVisual(source), [source]);
  switch (visual?.type) {
    case "lossRecovery":
      return <LossRecovery visual={visual} />;
    case "growth":
      return <GrowthChart visual={visual} />;
    case "discount":
      return <DiscountLadder visual={visual} />;
    case "bars":
      return <BarChart visual={visual} />;
    case "flow":
      return <FlowDiagram visual={visual} />;
    case "matrix":
      return <MatrixChart visual={visual} />;
    case "lines":
      return <LineChart visual={visual} />;
    default:
      return null;
  }
}
