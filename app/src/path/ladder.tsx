import { useRef } from "react";
import { ScrollView, type ScrollViewInstance, View } from "react-native";
import type { PathItem } from "@/screen-data/types";
import { Rung } from "./rung";

/**
 * The path drawn as a ladder: the first node is the bottom rung and I climb upwards. Opens scrolled to the bottom so
 * the current rung is in view on a long path.
 */
export function Ladder({ items, onOpen }: { items: readonly PathItem[]; onOpen: (item: PathItem) => void }) {
  const scroll = useRef<ScrollViewInstance>(null);
  const numbered = items.map((item, index) => ({ item, number: index + 1 })).reverse();
  return (
    <View className="mt-4 flex-1">
      <View className="absolute bottom-0 left-11 top-0 w-1 bg-line" />
      <View className="absolute bottom-0 right-11 top-0 w-1 bg-line" />
      <ScrollView
        ref={scroll}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
        contentContainerClassName="grow justify-end gap-3 py-2"
      >
        {numbered.map(({ item, number }) => (
          <Rung key={`${item.kind}:${item.id}`} item={item} number={number} onPress={() => onOpen(item)} />
        ))}
      </ScrollView>
    </View>
  );
}
