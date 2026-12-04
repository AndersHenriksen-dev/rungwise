import { memo, useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { DisplayFormula, InlineFormula } from "./formula";
import { type Align, type Block, type Inline, parseMarkdown } from "./markdown";
import { LessonVisual } from "./visuals/lesson-visual";

type TextRun = Exclude<Inline, { math: string }>;

function runClass(run: TextRun): string | undefined {
  const classes = [run.bold ? "font-bold" : "", run.italic ? "italic" : ""].filter(Boolean);
  return classes.length > 0 ? classes.join(" ") : undefined;
}

function Runs({ content, fontSize }: { content: readonly Inline[]; fontSize?: number }) {
  return content.map((run, index) =>
    "math" in run ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: runs have no id and never reorder, so the index is stable
      <InlineFormula key={index} tex={run.math} fontSize={fontSize} />
    ) : (
      // biome-ignore lint/suspicious/noArrayIndexKey: runs have no id and never reorder, so the index is stable
      <Text key={index} className={runClass(run)}>
        {run.text}
      </Text>
    ),
  );
}

/** Table cells are 16 px (`text-base`). */
const TABLE_FONT_SIZE = 16;

/** A table column is at least this wide, so a wide table scrolls sideways instead of squeezing its numbers. */
const MIN_COLUMN_WIDTH = 80;
const ALIGN_CLASS: Record<Align, string> = { left: "text-left", right: "text-right", center: "text-center" };

function Table({ block }: { block: Extract<Block, { kind: "table" }> }) {
  const row = (cells: readonly (readonly Inline[])[], header: boolean) =>
    cells.map((cell, index) => (
      <Text
        // biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder
        key={index}
        className={`flex-1 px-2 py-2 text-base text-ink ${ALIGN_CLASS[block.align[index] ?? "left"]} ${header ? "font-bold" : ""}`}
        style={{ fontVariant: ["tabular-nums"] }}
      >
        <Runs content={cell} fontSize={TABLE_FONT_SIZE} />
      </Text>
    ));
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="min-w-full">
      <View
        accessibilityRole="grid"
        className="w-full overflow-hidden rounded-xl border border-line"
        style={{ minWidth: block.align.length * MIN_COLUMN_WIDTH }}
      >
        <View className="flex-row border-b border-line bg-surface">{row(block.header, true)}</View>
        {block.rows.map((cells, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: rows never reorder
          <View key={index} className={`flex-row ${index > 0 ? "border-t border-line" : ""}`}>
            {row(cells, false)}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const HEADING_SIZE = { 1: "text-2xl", 2: "text-xl", 3: "text-lg" } as const;
/** The pixel sizes of those classes, so a formula in a heading matches the heading's text. */
const HEADING_FONT_SIZE = { 1: 24, 2: 20, 3: 18 } as const;

/** A lesson's Markdown body as native text, sized for reading on a phone. */
export const LessonBody = memo(function LessonBody({ markdown }: { markdown: string }) {
  const blocks = useMemo(() => parseMarkdown(markdown), [markdown]);
  return (
    <View className="gap-4">
      {blocks.map((block, index) => {
        const key = `${block.kind}-${index}`;
        if (block.kind === "heading") {
          return (
            <Text
              key={key}
              accessibilityRole="header"
              className={`mt-2 font-bold text-ink ${HEADING_SIZE[block.level]}`}
            >
              <Runs content={block.content} fontSize={HEADING_FONT_SIZE[block.level]} />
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
        if (block.kind === "table") return <Table key={key} block={block} />;
        // Keyed by its source too, so a slider starts over when the lesson changes under the same screen.
        if (block.kind === "visual") return <LessonVisual key={`${key}-${block.source}`} source={block.source} />;
        if (block.kind === "math") return <DisplayFormula key={key} tex={block.tex} />;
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
});
