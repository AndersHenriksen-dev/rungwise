import {
  buildGraph,
  type ConceptGraph,
  type Answer as EngineAnswer,
  masteryByNode,
  NO_MASTERY,
  planPath,
} from "@rungwise/engine";
import type { AnswerEvent } from "@rungwise/schema";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  type AnswerInput,
  useAllLessons,
  useAnswerLog,
  useAreas,
  useConceptEdges,
  useConceptNodes,
  useEngineAnswers,
  useLessons,
  useQuestions,
  useQuestionsForNodes,
  useRecordAnswer,
  useSources,
} from "@/data";
import { useSavedNotes } from "@/notes/saved";
import { usePreferences } from "@/settings/preferences";
import { parseLesson, parseSources, toLessonView } from "./lesson-view";
import { type NoteFilter, type NoteSource, type NotesView, notesView } from "./notes-view";
import { toAreaPath } from "./path-view";
import { presentQuestion } from "./present";
import { pickRecap, type RecapNode, type RecapScope, recapScopes } from "./recap";
import { parseQuestions, pickCheckpoint, pickSitting } from "./session-pick";
import { type StatsAnswer, statsFrom } from "./stats-view";
import { TEMPLATE_TOOLS } from "./template-tools";
import { topicViews } from "./topics-view";
import type { Answer, AreaPath, DepthLevel, Lesson, Question, Stats, TopicView } from "./types";

/** The device's time zone, which decides where a streak day starts. */
function localTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** The concept graph and node titles of everything installed. */
function useGraph(): { graph: ConceptGraph; titles: Map<string, string> } {
  const nodes = useConceptNodes();
  const edges = useConceptEdges();
  const areas = useAreas();
  return useMemo(() => {
    // The engine breaks ties in the order the nodes come, so they come in the order of the packs' routes: the path
    // then follows the order the content was written in, and a named section's lessons stay together.
    const position = new Map<string, number>();
    for (const nodeId of areas.flatMap((row) => row.route)) {
      if (!position.has(nodeId)) position.set(nodeId, position.size);
    }
    const ordered = [...nodes].sort(
      (a, b) => (position.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (position.get(b.id) ?? Number.MAX_SAFE_INTEGER),
    );
    return {
      graph: buildGraph(
        ordered.map((node) => ({ id: node.id, title: node.title, area: node.area })),
        edges,
      ),
      titles: new Map(nodes.map((node) => [node.id, node.title])),
    };
  }, [nodes, edges, areas]);
}

/** The path for one area, or `undefined` while its pack is not installed. */
export function useAreaPath(areaId: string): AreaPath | undefined {
  const areas = useAreas();
  const answers = useEngineAnswers();
  const { graph, titles } = useGraph();
  const { unlockAll } = usePreferences();
  const row = areas.find((candidate) => candidate.area === areaId);
  const sections = row?.sections ?? undefined;
  const packTitle = row?.title ?? undefined;
  const installed = row !== undefined;
  return useMemo(() => {
    if (!installed) return undefined;
    const path = toAreaPath(planPath(graph, areaId, answers, new Date()), areaId, titles, unlockAll, sections);
    // The pack's own title wins: the catalogue lists only the areas the app knew about when it was built.
    return packTitle ? { ...path, areaTitle: packTitle } : path;
  }, [installed, areaId, graph, answers, titles, unlockAll, sections, packTitle]);
}

/** The main menu's topics: every catalogue area, with progress for the installed ones. */
export function useTopics(): TopicView[] {
  const areas = useAreas();
  const answers = useEngineAnswers();
  const { graph } = useGraph();
  return useMemo(() => {
    const now = new Date();
    const progress = new Map(
      areas.map((row) => {
        const lessons = planPath(graph, row.area, answers, now).items.flatMap((item) =>
          item.kind === "node" ? [item] : [],
        );
        const nodeIds = lessons.map((item) => item.nodeId);
        const masteredIds = lessons.filter((item) => item.status === "mastered").map((item) => item.nodeId);
        return [row.area, { nodeIds, masteredIds, title: row.title, topic: row.topic }] as const;
      }),
    );
    return topicViews(progress);
  }, [areas, graph, answers]);
}

/** One lesson with its citations, or `undefined` while it loads or when the node has none. */
export function useLesson(nodeId: string): Lesson | undefined {
  const rows = useLessons(nodeId);
  const sourceRows = useSources();
  return useMemo(() => {
    const lesson = parseLesson(rows[0]?.body);
    return lesson === undefined ? undefined : toLessonView(lesson, parseSources(sourceRows.map((row) => row.body)));
  }, [rows, sourceRows]);
}

/**
 * The Notes tab: reference cards of studied rungs, searched and filtered, grouped by area in the order of the
 * installed packs and their routes.
 */
export function useNotes(query: string, filter: NoteFilter): NotesView {
  const rows = useAllLessons();
  const sourceRows = useSources();
  const areas = useAreas();
  const log = useAnswerLog();
  const saved = useSavedNotes();
  const { unlockAllNotes } = usePreferences();
  const sources = useMemo((): NoteSource[] => {
    const cited = parseSources(sourceRows.map((row) => row.body));
    const lessons = new Map(
      rows.flatMap((row) => {
        const lesson = parseLesson(row.body);
        return lesson === undefined ? [] : [[lesson.nodeId, toLessonView(lesson, cited)] as const];
      }),
    );
    // A node shared by several packs, such as the maths foundation, is filed under the first area that routes it.
    const placed = new Set<string>();
    return areas.flatMap((area) =>
      area.route.flatMap((nodeId) => {
        const lesson = lessons.get(nodeId);
        if (lesson === undefined || placed.has(nodeId)) return [];
        placed.add(nodeId);
        return [{ lesson, areaId: area.area }];
      }),
    );
  }, [rows, sourceRows, areas]);
  const areaTitles = useMemo(() => new Map(areas.map((area) => [area.area, area.title ?? area.area])), [areas]);
  const studied = useMemo(() => new Set(log.map((event) => event.nodeId)), [log]);
  return useMemo(
    () => notesView(sources, areaTitles, studied, saved, query, filter, unlockAllNotes),
    [sources, areaTitles, studied, saved, query, filter, unlockAllNotes],
  );
}

/**
 * Keep the first non-empty list a hook produces, then the same list for good. Recording an answer re-renders every live query, and a sitting must
 * not reshuffle or draw new numbers halfway through.
 */
export function useFrozen<T>(value: readonly T[]): readonly T[] {
  const [frozen, setFrozen] = useState<readonly T[]>([]);
  if (frozen.length === 0 && value.length > 0) {
    setFrozen(value);
    return value;
  }
  return frozen;
}

function masteredDepths(answers: readonly EngineAnswer[], nodeId: string): ReadonlySet<DepthLevel> {
  const own = answers.filter((answer) => answer.nodeId === nodeId);
  return (masteryByNode(own).get(nodeId) ?? NO_MASTERY).mastered;
}

/** The depths of one node I have mastered, live, so a finished sitting can say what it changed. */
export function useMasteredDepths(nodeId: string): ReadonlySet<DepthLevel> {
  const answers = useEngineAnswers();
  return useMemo(() => masteredDepths(answers, nodeId), [answers, nodeId]);
}

/** A practice sitting on one node at its lowest unmastered depth, drawn once and then held. */
export function usePracticeQuestions(nodeId: string): readonly Question[] {
  const rows = useQuestions(nodeId);
  const answers = useEngineAnswers();
  const drawn = useMemo(() => {
    const questions = parseQuestions(rows.map((row) => row.body));
    return pickSitting(questions, masteredDepths(answers, nodeId), Math.random).map((question) =>
      presentQuestion(question, TEMPLATE_TOOLS, Math.random),
    );
  }, [rows, answers, nodeId]);
  return useFrozen(drawn);
}

/** A checkpoint run: one question from each node the engine picked, drawn once and then held. */
export function useCheckpointQuestions(questionNodeIds: readonly string[]): readonly Question[] {
  const rows = useQuestionsForNodes(questionNodeIds);
  const drawn = useMemo(
    () =>
      pickCheckpoint(parseQuestions(rows.map((row) => row.body)), questionNodeIds, Math.random).map((question) =>
        presentQuestion(question, TEMPLATE_TOOLS, Math.random),
      ),
    [rows, questionNodeIds],
  );
  return useFrozen(drawn);
}

/** Every installed node by id, with its title and area, to label where a question comes from. */
export function useNodeIndex(): ReadonlyMap<string, RecapNode> {
  const nodes = useConceptNodes();
  return useMemo(
    () => new Map(nodes.map((node) => [node.id, { id: node.id, title: node.title, area: node.area }])),
    [nodes],
  );
}

/** The recap picker for one topic: the whole topic and each installed area, with the nodes I have studied there. */
export function useRecapScopes(topic: TopicView | undefined): RecapScope[] {
  const nodeIndex = useNodeIndex();
  const log = useAnswerLog();
  return useMemo(
    () => (topic === undefined ? [] : recapScopes(topic, [...nodeIndex.values()], log)),
    [topic, nodeIndex, log],
  );
}

/** A recap run over studied nodes, with fresh numbers and options, drawn once and then held. */
export function useRecapQuestions(nodeIds: readonly string[]): readonly Question[] {
  const rows = useQuestionsForNodes(nodeIds);
  const log = useAnswerLog();
  const drawn = useMemo(
    () =>
      pickRecap(parseQuestions(rows.map((row) => row.body)), nodeIds, log, Math.random).map((question) =>
        presentQuestion(question, TEMPLATE_TOOLS, Math.random),
      ),
    [rows, nodeIds, log],
  );
  return useFrozen(drawn);
}

/** The event-log fields of one answer, before the context says where it was given. */
function answerFields(question: Question, answer: Answer, correct: boolean) {
  return {
    questionId: question.id,
    nodeId: question.nodeId,
    depth: question.depth,
    format: question.format,
    correct,
    response: answer,
  };
}

/** Outside a checkpoint, a node answered before counts as a review and a new one as a lesson. */
function practiceContext(studied: Set<string>, nodeId: string): AnswerEvent["context"] {
  return studied.has(nodeId) ? "review" : "lesson";
}

/** A function that writes one practice or recap answer to the event log, with what the engine and the stats need. */
export function useAnswerRecorder(): (question: Question, answer: Answer, correct: boolean) => void {
  const record = useRecordAnswer();
  const log = useAnswerLog();
  const studied = useMemo(() => new Set(log.map((event) => event.nodeId)), [log]);
  return useCallback(
    (question, answer, correct) => {
      record({ ...answerFields(question, answer, correct), context: practiceContext(studied, question.nodeId) });
    },
    [record, studied],
  );
}

/** What a checkpoint screen hands its question run: `answer` for each answer, `finish` once all 10 are given. */
export type CheckpointRecorder = {
  readonly answer: (question: Question, answer: Answer, correct: boolean) => void;
  readonly finish: () => void;
};

/**
 * Record one checkpoint attempt. The engine judges a checkpoint in whole attempts of 10, so the answers are held until
 * `finish` and then written together as checkpoint answers. Leaving the screen before that writes them as lessons or
 * reviews instead, at the times they were given: they still count towards mastery and memory, but not as an attempt.
 */
export function useCheckpointRecorder(checkpointId: string): CheckpointRecorder {
  const record = useRecordAnswer();
  const log = useAnswerLog();
  const held = useRef<AnswerInput[]>([]);
  // The unmount cleanup below must see the latest log and writer without re-running, or it would flush mid-attempt.
  const latest = useRef({ record, log });
  latest.current = { record, log };

  useEffect(
    () => () => {
      const { record: write, log: current } = latest.current;
      const studied = new Set(current.map((event) => event.nodeId));
      for (const { checkpointId: _attempt, ...input } of held.current) {
        write({ ...input, context: practiceContext(studied, input.nodeId) });
        studied.add(input.nodeId);
      }
      held.current = [];
    },
    [],
  );

  return useMemo(
    () => ({
      answer: (question, answer, correct) => {
        held.current.push({
          ...answerFields(question, answer, correct),
          context: "checkpoint",
          checkpointId,
          answeredAt: new Date(),
        });
      },
      finish: () => {
        for (const input of held.current) latest.current.record(input);
        held.current = [];
      },
    }),
    [checkpointId],
  );
}

/** Everything on the stats screen, from the answer log. */
export function useStats(): Stats {
  const log = useAnswerLog();
  const { graph, titles } = useGraph();
  return useMemo(() => {
    const answers: StatsAnswer[] = log.map((event) => ({
      nodeId: event.nodeId,
      depth: event.depth,
      correct: event.correct,
      answeredAt: new Date(event.answeredAt),
      context: event.context,
      ...(event.checkpointId === undefined ? {} : { checkpointId: event.checkpointId }),
      format: event.format,
    }));
    return statsFrom(answers, graph, titles, new Date(), localTimeZone());
  }, [log, graph, titles]);
}
