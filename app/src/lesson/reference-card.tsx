import { Pressable, Share, Text, View } from "react-native";
import { toggleSaved, useSavedNotes } from "@/notes/saved";
import { noteAsText } from "@/screen-data/notes-view";
import type { Reference } from "@/screen-data/types";
import { LessonBody } from "./lesson-body";

/** What the tag on the card says for each kind. */
const KIND_LABEL: Readonly<Record<Reference["kind"], string>> = { toolkit: "Toolkit", overview: "Overview" };

function CardButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-12 flex-1 items-center justify-center rounded-md border border-line bg-surface px-3"
    >
      <Text className="text-base font-semibold text-ink">{label}</Text>
    </Pressable>
  );
}

/**
 * The card to come back to at work, under a lesson and in the Notes tab. Starring files it under Saved; sharing hands
 * it to the phone's share sheet as plain text, to paste into notes or a message.
 */
export function ReferenceCard({
  nodeId,
  lessonTitle,
  reference,
}: {
  nodeId: string;
  lessonTitle: string;
  reference: Reference;
}) {
  const saved = useSavedNotes().includes(nodeId);
  return (
    <View className="mt-6 rounded-xl border-2 border-accent bg-surface p-4">
      <View className="flex-row">
        <Text className="rounded-sm bg-accent px-2 py-0.5 text-xs font-bold uppercase text-on-accent">
          {KIND_LABEL[reference.kind]}
        </Text>
      </View>
      <Text accessibilityRole="header" className="mt-2 text-xl font-bold text-ink">
        {reference.title}
      </Text>
      <View className="mt-2">
        <LessonBody markdown={reference.body} />
      </View>
      {reference.sources.length === 0 ? null : (
        <Text className="mt-2 text-sm text-muted">
          Source: {reference.sources.map((source) => source.title).join("; ")}
        </Text>
      )}
      <View className="mt-3 flex-row gap-2">
        <CardButton label={saved ? "★ Saved" : "☆ Save"} onPress={() => toggleSaved(nodeId)} />
        <CardButton label="Share" onPress={() => void Share.share({ message: noteAsText(lessonTitle, reference) })} />
      </View>
    </View>
  );
}
