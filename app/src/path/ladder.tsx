import { Fragment, useRef } from "react";
import { ScrollView, type ScrollViewInstance, Text, View } from "react-native";
import type { PathItem } from "@/screen-data/types";
import { useTheme } from "@/theme/theme";
import { rungKey } from "./just-cleared";
import { Rung } from "./rung";
import { RailPieces, RungGlow } from "./rung-glow";

/** A section's name across the ladder, on the ground colour so the rails pass behind it. */
function SectionHeading({ title }: { title: string }) {
  return (
    <View accessibilityRole="header" className="mx-4 items-center">
      <Text className="rounded-full bg-ground px-3 py-1 text-xs font-bold uppercase tracking-widest text-muted">
        {title}
      </Text>
    </View>
  );
}

/**
 * The path drawn as a ladder: the first node is the bottom rung and I climb upwards. Opens scrolled to the bottom so
 * the current rung is in view on a long path.
 */
export function Ladder({
  items,
  onOpen,
  cleared = null,
}: {
  items: readonly PathItem[];
  onOpen: (item: PathItem) => void;
  /** The rung I have just cleared, by `rungKey`, to light up. */
  cleared?: string | null;
}) {
  const scroll = useRef<ScrollViewInstance>(null);
  const { colors } = useTheme();
  const numbered = items.map((item, index) => ({ item, number: index + 1 })).reverse();
  return (
    <View className="mt-4 flex-1">
      <View className="absolute bottom-0 left-11 top-0 w-1 bg-line" />
      <View className="absolute bottom-0 right-11 top-0 w-1 bg-line" />
      <ScrollView
        ref={scroll}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
        contentContainerClassName="grow justify-end gap-3 pb-4 pt-2"
      >
        {numbered.map(({ item, number }) => (
          <Fragment key={`${item.kind}:${item.id}`}>
            {/* Only the rung just cleared gets the glow's wrapper, so the rest of a long ladder stays plain views. */}
            {cleared === rungKey(item.kind, item.id) ? (
              <RungGlow>
                <Rung item={item} number={number} onPress={() => onOpen(item)} />
              </RungGlow>
            ) : item.status === "mastered" ? (
              // A done rung paints the rails beside it green, so the climb so far reads as one filled stretch.
              <View>
                <RailPieces color={colors.correct} />
                <Rung item={item} number={number} onPress={() => onOpen(item)} />
              </View>
            ) : (
              <Rung item={item} number={number} onPress={() => onOpen(item)} />
            )}
            {/* The ladder climbs upwards, so a section's name sits below its first rung. */}
            {item.section !== undefined ? <SectionHeading title={item.section} /> : null}
          </Fragment>
        ))}
      </ScrollView>
    </View>
  );
}
