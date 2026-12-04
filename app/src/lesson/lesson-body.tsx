import { Text, View } from "react-native";
import { type Inline, parseMarkdown } from "./markdown";

function Runs({ content }: { content: readonly Inline[] }) {
  return content.map((run, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: runs have no id and never reorder, so the index is stable
    <Text key={index} className={run.bold ? "font-bold" : undefined}>
      {run.text}
    </Text>
  ));
}

const HEADING_SIZE = { 1: "text-2xl", 2: "text-xl", 3: "text-lg" } as const;

/** A lesson's Markdown body as native text, sized for reading on a phone. */
export function LessonBody({ markdown }: { markdown: string }) {
  return (
    <View className="gap-4">
      {parseMarkdown(markdown).map((block, index) => {
        const key = `${block.kind}-${index}`;
        if (block.kind === "heading") {
          return (
            <Text
              key={key}
              accessibilityRole="header"
              className={`mt-2 font-bold text-ink ${HEADING_SIZE[block.level]}`}
            >
              <Runs content={block.content} />
            </Text>
          );
        }
        if (block.kind === "paragraph") {
          return (
            <Text key={key} className="text-lg leading-7 text-ink">
              <Runs content={block.content} />
            </Text>
          );
        }
        return (
          <View key={key} className="gap-2">
            {block.items.map((item, itemIndex) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: list items never reorder
              <View key={itemIndex} className="flex-row gap-2">
                <Text className="text-lg leading-7 text-muted">{block.ordered ? `${itemIndex + 1}.` : "•"}</Text>
                <Text className="flex-1 text-lg leading-7 text-ink">
                  <Runs content={item} />
                </Text>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}
