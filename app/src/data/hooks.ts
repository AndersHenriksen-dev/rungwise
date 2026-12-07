import type { Answer } from "@rungwise/engine";
import type { AnswerEvent } from "@rungwise/schema";
import { asc, eq, inArray } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { useCallback, useMemo } from "react";
import { type AnswerInput, recordAnswer, toAnswerEvent, toEngineAnswer } from "./answers";
import { useDataContext } from "./provider";
import { answerEvents, contentPacks, edges, lessons, nodes, questions, sources } from "./schema";

/** Every concept node, live: re-renders when a content pack is imported. */
export function useConceptNodes() {
  const { db } = useDataContext();
  return useLiveQuery(db.select().from(nodes).orderBy(asc(nodes.id))).data;
}

/** Every prerequisite edge, live, as `{ from, to }` like `ConceptEdge`. */
export function useConceptEdges() {
  const { db } = useDataContext();
  const rows = useLiveQuery(db.select().from(edges)).data;
  return useMemo(() => rows.map((e) => ({ from: e.fromId, to: e.toId })), [rows]);
}

/** The lessons of one node, live. `body` holds the full lesson as the content pack had it. */
export function useLessons(nodeId: string) {
  const { db } = useDataContext();
  return useLiveQuery(db.select().from(lessons).where(eq(lessons.nodeId, nodeId)), [nodeId]).data;
}

/** Every installed lesson, live, for the Notes tab's search across all of them. */
export function useAllLessons() {
  const { db } = useDataContext();
  return useLiveQuery(db.select().from(lessons)).data;
}

/** The questions of one node, live. `body` holds the full question as the content pack had it. */
export function useQuestions(nodeId: string) {
  const { db } = useDataContext();
  return useLiveQuery(db.select().from(questions).where(eq(questions.nodeId, nodeId)), [nodeId]).data;
}

/**
 * The questions of several nodes at once, live, for a checkpoint that draws from up to 10 nodes. Pass the same ids in
 * the same order between renders, or the query restarts.
 */
export function useQuestionsForNodes(nodeIds: readonly string[]) {
  const { db } = useDataContext();
  const key = nodeIds.join(",");
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` stands for `nodeIds`, whose identity changes every render.
  const query = useMemo(
    () =>
      db
        .select()
        .from(questions)
        .where(inArray(questions.nodeId, [...nodeIds])),
    [db, key],
  );
  return useLiveQuery(query, [key]).data;
}

/** Every installed source, live. `body` holds the full source as the content pack had it, for lesson citations. */
export function useSources() {
  const { db } = useDataContext();
  return useLiveQuery(db.select().from(sources)).data;
}

/**
 * The whole answer log, live and oldest first: the input `engine/` derives mastery, FSRS state and ranks from. Every
 * answer, from this device or pulled from another, re-renders the screens that read it.
 */
export function useAnswerLog(): AnswerEvent[] {
  const { db } = useDataContext();
  const rows = useLiveQuery(
    db.select().from(answerEvents).orderBy(asc(answerEvents.answeredAt), asc(answerEvents.id)),
  ).data;
  return useMemo(() => rows.map(toAnswerEvent), [rows]);
}

/** The answer log as `engine/` takes it: the same events, oldest first, with `answeredAt` as a `Date`. */
export function useEngineAnswers(): Answer[] {
  const log = useAnswerLog();
  return useMemo(() => log.map(toEngineAnswer), [log]);
}

/**
 * A function that records one answer and asks for a sync. It works offline: the answer is stored at once and pushed
 * whenever there is signal. In the demo it is stored locally and never leaves the browser.
 */
export function useRecordAnswer(): (input: AnswerInput) => AnswerEvent {
  const { db, sync } = useDataContext();
  return useCallback(
    (input: AnswerInput) => {
      const event = recordAnswer(db, input);
      void sync?.request();
      return event;
    },
    [db, sync],
  );
}

/** Whether the app runs as the read-only public demo, for a banner and to hide sign-in. */
export function useIsDemo(): boolean {
  return useDataContext().demo;
}

/** Every installed area with its path order, live: the main screen draws the path from `route`. */
export function useAreas() {
  const { db } = useDataContext();
  return useLiveQuery(db.select().from(contentPacks).orderBy(asc(contentPacks.area))).data;
}
