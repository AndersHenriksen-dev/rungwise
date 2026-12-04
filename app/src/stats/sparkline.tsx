import Svg, { Polyline } from "react-native-svg";

/** "x,y x,y" points for a polyline that fills `width` by `height`, lowest value at the bottom. */
export function sparklinePoints(values: readonly number[], width: number, height: number, pad = 3): string {
  if (values.length === 0) return "";
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const step = values.length > 1 ? (width - 2 * pad) / (values.length - 1) : 0;
  return values
    .map((value, index) => {
      const x = pad + index * step;
      const y = height - pad - ((value - min) / span) * (height - 2 * pad);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

/** A small trend line with no axes, for the rank over the last days. */
export function Sparkline({
  values,
  color,
  label,
  width = 120,
  height = 36,
}: {
  values: readonly number[];
  color: string;
  label: string;
  width?: number;
  height?: number;
}) {
  return (
    <Svg width={width} height={height} accessibilityRole="image" accessibilityLabel={label}>
      <Polyline
        points={sparklinePoints(values, width, height)}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}
