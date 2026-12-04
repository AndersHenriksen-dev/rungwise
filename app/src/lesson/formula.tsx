import { ScrollView, Text, useColorScheme, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { color } from "@/theme/theme";
import { texToSvg } from "./math";

/** Body text is 18 px (`text-lg`); formulas match it so they sit in a line of text at the same size. */
export const BODY_FONT_SIZE = 18;

function useInk(): string {
  return color(useColorScheme() === "dark" ? "dark" : "light", "ink");
}

/**
 * A formula inside a line of text. It drops by its depth so its baseline meets the text's. TeX that does not parse is
 * shown as written, so a typo in a lesson never hides the sentence around it.
 */
export function InlineFormula({ tex, fontSize = BODY_FONT_SIZE }: { tex: string; fontSize?: number }) {
  const ink = useInk();
  const svg = texToSvg(tex, false, fontSize);
  if (svg === null) return <Text>{tex}</Text>;
  return (
    <View accessible accessibilityLabel={tex} style={{ transform: [{ translateY: svg.depth }] }}>
      <SvgXml xml={svg.xml} width={svg.width} height={svg.height} color={ink} />
    </View>
  );
}

/** A formula on its own line, centred. One wider than the screen scrolls sideways instead of shrinking. */
export function DisplayFormula({ tex }: { tex: string }) {
  const ink = useInk();
  const svg = texToSvg(tex, true, BODY_FONT_SIZE);
  if (svg === null) return <Text className="text-lg leading-7 text-ink">{tex}</Text>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="min-w-full justify-center">
      <View accessible accessibilityRole="image" accessibilityLabel={tex} className="py-1">
        <SvgXml xml={svg.xml} width={svg.width} height={svg.height} color={ink} />
      </View>
    </ScrollView>
  );
}
