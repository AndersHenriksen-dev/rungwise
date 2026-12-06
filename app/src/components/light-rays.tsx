import type { ComponentProps } from "react";
import { Animated, View } from "react-native";

/** Rays in the fan. Each is one long bar through the centre, so 10 bars draw 20 rays. */
const BARS = 10;
const BAR_LENGTH = 640;
const BAR_WIDTH = 16;

/**
 * Light rays fanning out from the centre of their parent, behind the score card at the big moment. The parent animates
 * `style` (fade, grow and turn); the bars themselves never move. Decorative only.
 */
export function LightRays({ color, style }: { color: string; style: ComponentProps<typeof Animated.View>["style"] }) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0 }}
    >
      <Animated.View style={style}>
        {Array.from({ length: BARS }, (_, index) => (
          <View
            // biome-ignore lint/suspicious/noArrayIndexKey: the bars are fixed.
            key={index}
            style={{
              position: "absolute",
              width: BAR_WIDTH,
              height: BAR_LENGTH,
              marginLeft: -BAR_WIDTH / 2,
              marginTop: -BAR_LENGTH / 2,
              backgroundColor: color,
              opacity: 0.22,
              transform: [{ rotate: `${(index * 180) / BARS}deg` }],
            }}
          />
        ))}
      </Animated.View>
    </View>
  );
}
