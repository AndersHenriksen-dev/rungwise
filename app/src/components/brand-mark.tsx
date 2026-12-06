import Svg, { G, Path, Rect } from "react-native-svg";
import { useColor } from "@/theme/theme";

/**
 * The ladder R logo, drawn from the same paths as assets/brand/mark-on-light.svg so it follows the theme: ink strokes,
 * two passed rungs in the correct green and the next rung in the accent.
 */
export function BrandMark({ size = 120, decorative = false }: { size?: number; decorative?: boolean }) {
  const ink = useColor("ink");
  const passed = useColor("correct");
  const next = useColor("accent");
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      {...(decorative
        ? { accessible: false, importantForAccessibility: "no-hide-descendants" as const }
        : { accessibilityRole: "image" as const, accessibilityLabel: "Rungwise logo" })}
    >
      <G fill="none" stroke={ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M50 36 V164" />
        <Path d="M92 36 V164" />
        <Path d="M92 36 H118 A34 34 0 0 1 118 104 H92" />
        <Path d="M116 104 L152 164" />
      </G>
      <Rect x={58} y={141.5} width={26} height={13} fill={passed} />
      <Rect x={58} y={104.5} width={26} height={13} fill={passed} />
      <Rect x={58} y={67.5} width={26} height={13} fill={next} />
    </Svg>
  );
}
