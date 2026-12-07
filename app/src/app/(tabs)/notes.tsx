import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { ABOVE_TABS, Screen } from "@/components/screen";
import { useNotes } from "@/screen-data/hooks";
import type { Note, NoteFilter } from "@/screen-data/notes-view";
import { useColor } from "@/theme/theme";

const FILTERS: readonly { readonly id: NoteFilter; readonly label: string }[] = [
  { id: "all", label: "All" },
  { id: "saved", label: "★ Saved" },
  { id: "toolkit", label: "Toolkits" },
  { id: "overview", label: "Overviews" },
];

function NoteRow({ note, onPress }: { note: Note; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${note.reference.title}, ${note.reference.kind}${note.saved ? ", saved" : ""}`}
      onPress={onPress}
      className="rounded-lg border border-line bg-surface px-4 py-3"
    >
      <Text className="text-base font-bold text-ink">
        {note.reference.title}
        {note.saved ? " ★" : ""}
      </Text>
      <Text className="mt-0.5 text-sm text-muted" numberOfLines={2}>
        {note.snippet}
      </Text>
      <View className="mt-1.5 flex-row gap-1.5">
        <Text className="rounded-sm bg-sunken px-1.5 py-0.5 text-xs text-muted">{note.reference.kind}</Text>
        <Text className="rounded-sm bg-sunken px-1.5 py-0.5 text-xs text-muted">{note.lessonTitle}</Text>
      </View>
    </Pressable>
  );
}

/**
 * Reference notes: the toolkit and overview cards of every rung I have studied, to find again at work. Search runs
 * over the titles, the use-when lines and the card text.
 */
export default function NotesScreen() {
  const router = useRouter();
  const muted = useColor("muted");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<NoteFilter>("all");
  const { groups, unread } = useNotes(query, filter);
  return (
    <Screen edges={ABOVE_TABS}>
      <Text accessibilityRole="header" className="text-xl font-bold text-ink">
        Notes
      </Text>
      <TextInput
        accessibilityLabel="Search notes"
        placeholder="Search toolkits and overviews"
        placeholderTextColor={muted}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        clearButtonMode="while-editing"
        className="mt-3 min-h-12 rounded-lg border border-line bg-surface px-4 text-base text-ink"
      />
      <View className="mt-3 flex-row flex-wrap gap-2">
        {FILTERS.map((option) => {
          const on = option.id === filter;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => setFilter(option.id)}
              className={`min-h-10 justify-center rounded-full border px-3.5 ${on ? "border-ink bg-ink" : "border-line bg-surface"}`}
            >
              <Text className={`text-sm font-semibold ${on ? "text-inverse" : "text-ink"}`}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <ScrollView className="mt-3 flex-1" contentContainerClassName="gap-2 pb-4" keyboardShouldPersistTaps="handled">
        {groups.length === 0 ? (
          <Text className="text-base text-muted">
            {query === "" && filter === "all"
              ? "Cards from the rungs you study land here. Answer a rung's questions to add its card."
              : "No card matches."}
          </Text>
        ) : null}
        {groups.map((group) => (
          <View key={group.areaId} className="gap-2">
            <Text accessibilityRole="header" className="mt-2 text-xs font-bold uppercase text-muted">
              {group.title}
            </Text>
            {group.notes.map((note) => (
              <NoteRow
                key={note.nodeId}
                note={note}
                onPress={() => router.push(`/note/${encodeURIComponent(note.nodeId)}`)}
              />
            ))}
          </View>
        ))}
        {unread > 0 ? (
          <Text className="mt-2 text-sm text-muted">
            {unread} more {unread === 1 ? "card joins" : "cards join"} as you study.
          </Text>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
