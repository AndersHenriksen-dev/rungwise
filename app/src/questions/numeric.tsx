import { useState } from "react";
import { Text, View } from "react-native";
import { NumberPad } from "@/components/number-pad";
import type { NumericQuestion } from "@/screen-data/types";
import type { FormatProps } from "./format-props";

/** "12345.6" shown with thousands separators: "12,345.6". */
export function formatEntry(entry: string): string {
  if (entry === "") return "0";
  const [whole = "", fraction] = entry.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

/** Numeric answer typed on the number pad. */
export function Numeric({ question, checked, onDraft }: FormatProps<NumericQuestion>) {
  const [entry, setEntry] = useState("");
  return (
    <View className="gap-3">
      <View
        accessibilityLabel={`Your answer: ${formatEntry(entry)} ${question.unit ?? ""}`.trim()}
        className="h-[72px] flex-row items-center justify-end gap-2 rounded-lg border-2 border-line bg-surface px-4"
      >
        <Text className="text-3xl font-bold text-ink">{formatEntry(entry)}</Text>
        {question.unit === undefined ? null : <Text className="text-base text-muted">{question.unit}</Text>}
      </View>
      <NumberPad
        entry={entry}
        disabled={checked}
        onChange={(next) => {
          setEntry(next);
          const value = Number(next);
          onDraft(next === "" || Number.isNaN(value) ? null : { format: "numeric", value });
        }}
      />
    </View>
  );
}
