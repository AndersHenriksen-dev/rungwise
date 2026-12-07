import type { Answer } from "@rungwise/engine";
import type { AnswerEvent } from "@rungwise/schema";
import { SAMPLE_PACK } from "./sample-pack";

/**
 * A stand-in for `@/data` in screen tests: the sample pack as installed content and an answer log the test controls.
 * Every hook returns the same array between calls, as the live queries do, so memoised values stay put.
 */
const AREAS = [
  { area: SAMPLE_PACK.area, version: 1, validAsOf: SAMPLE_PACK.validAsOf, route: SAMPLE_PACK.route, importedAt: "" },
];
const NODES = SAMPLE_PACK.nodes;
const EDGES = SAMPLE_PACK.edges;
const SOURCES = SAMPLE_PACK.sources.map((source) => ({ id: source.id, area: SAMPLE_PACK.area, body: source }));
const lessonRows = new Map(
  SAMPLE_PACK.nodes.map((node) => [
    node.id,
    SAMPLE_PACK.lessons
      .filter((lesson) => lesson.nodeId === node.id)
      .map((lesson) => ({ ...lesson, area: SAMPLE_PACK.area, body: lesson })),
  ]),
);
const ALL_LESSONS = [...lessonRows.values()].flat();
const questionRows = SAMPLE_PACK.questions.map((question) => ({
  id: question.id,
  nodeId: question.nodeId,
  area: SAMPLE_PACK.area,
  depth: question.depth,
  format: question.format,
  body: question,
}));
const byNode = new Map(
  SAMPLE_PACK.nodes.map((node) => [node.id, questionRows.filter((row) => row.nodeId === node.id)]),
);
const NONE: never[] = [];

export const dataState: { log: AnswerEvent[]; engineAnswers: Answer[]; areas: typeof AREAS } = {
  log: [],
  engineAnswers: [],
  areas: AREAS,
};

/** The installed areas a test starts from: the sample pack. */
export const SAMPLE_AREAS = AREAS;
export const recordAnswerMock = jest.fn();

export const dataMock = {
  useAreas: () => dataState.areas,
  useConceptNodes: () => NODES,
  useConceptEdges: () => EDGES,
  useSources: () => SOURCES,
  useLessons: (nodeId: string) => lessonRows.get(nodeId) ?? NONE,
  useAllLessons: () => ALL_LESSONS,
  useQuestions: (nodeId: string) => byNode.get(nodeId) ?? NONE,
  useQuestionsForNodes: (nodeIds: readonly string[]) =>
    nodeIds.length === 0 ? NONE : questionRows.filter((row) => nodeIds.includes(row.nodeId)),
  useAnswerLog: () => dataState.log,
  useEngineAnswers: () => dataState.engineAnswers,
  useRecordAnswer: () => recordAnswerMock,
  useIsDemo: () => true,
  isDemoMode: () => true,
};
