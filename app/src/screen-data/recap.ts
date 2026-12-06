import type { Question as PackQuestion } from "@rungwise/schema";
import { areaTitle } from "./catalogue";
import type { DepthLevel, TopicView } from "./types";

/** Questions in one recap run: 8, enough to touch several nodes without turning into a checkpoint. */
export const RECAP_SIZE = 8;

const DEPTH_ORDER: readonly DepthLevel[] = ["remember", "understand", "apply", "analyse", "evaluate"];

/** What I can recap: a whole topic or one of its areas, with the nodes in it I have answered questions on. */
export type RecapScope = {
  readonly id: string;
  readonly kind: "topic" | "area";
  readonly title: string;
  readonly studiedNodeIds: readonly string[];
};

/** A node as the recap needs it: its title, and the area it sits in. */
export type RecapNode = { readonly id: string; readonly title: string; readonly area: string };

/** One answered question as the recap needs it. */
export type RecapAnswer = { readonly nodeId: string; readonly questionId: string; readonly depth: DepthLevel };

/**
 * The scopes on the recap picker for one topic: the whole topic first, then each installed area. A node counts as
 * studied once I have answered a question on it, because a recap checks what I learnt, not what I have not seen.
 */
export function recapScopes(
  topic: TopicView,
  nodes: readonly RecapNode[],
  answers: readonly RecapAnswer[],
): RecapScope[] {
  const studied = new Set(answers.map((answer) => answer.nodeId));
  const studiedIn = (areaIds: ReadonlySet<string>) =>
    nodes.filter((node) => areaIds.has(node.area) && studied.has(node.id)).map((node) => node.id);
  const installed = topic.areas.filter((area) => area.available);
  return [
    {
      id: topic.id,
      kind: "topic",
      title: `All of ${topic.title}`,
      studiedNodeIds: studiedIn(new Set(installed.map((area) => area.id))),
    },
    ...installed.map((area) => ({
      id: area.id,
      kind: "area" as const,
      title: area.title,
      studiedNodeIds: studiedIn(new Set([area.id])),
    })),
  ];
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

/** The deepest level I have answered on each node, so a recap never asks deeper than I have been. */
function reachedDepths(answers: readonly RecapAnswer[]): Map<string, number> {
  const reached = new Map<string, number>();
  for (const answer of answers) {
    const level = DEPTH_ORDER.indexOf(answer.depth);
    reached.set(answer.nodeId, Math.max(level, reached.get(answer.nodeId) ?? -1));
  }
  return reached;
}

/**
 * The questions of a recap run, spread over the nodes in turn. Each node offers questions up to the deepest level I
 * have answered on it, ones I have never answered first, so a recap shows a different angle on the concept where the
 * pack has one. Each question appears once; templated ones draw new numbers when presented.
 */
export function pickRecap(
  questions: readonly PackQuestion[],
  nodeIds: readonly string[],
  answers: readonly RecapAnswer[],
  random: () => number,
  size: number = RECAP_SIZE,
): PackQuestion[] {
  const reached = reachedDepths(answers);
  const seen = new Set(answers.map((answer) => answer.questionId));
  const queues = shuffled(nodeIds, random).map((nodeId) => {
    const depth = reached.get(nodeId) ?? 0;
    const own = shuffled(
      questions.filter((question) => question.nodeId === nodeId && DEPTH_ORDER.indexOf(question.depth) <= depth),
      random,
    );
    return [...own.filter((question) => !seen.has(question.id)), ...own.filter((question) => seen.has(question.id))];
  });
  const picked: PackQuestion[] = [];
  for (let round = 0; picked.length < size && queues.some((queue) => queue.length > round); round += 1) {
    for (const queue of queues) {
      const question = queue[round];
      if (question !== undefined && picked.length < size) picked.push(question);
    }
  }
  return picked;
}

/**
 * "Area · Node", the line that tells me where a recap question comes from.
 *
 * @param packTitles Area id to the title its installed pack gives, which wins over the catalogue's.
 */
export function recapSource(node: RecapNode | undefined, packTitles: ReadonlyMap<string, string> = new Map()): string {
  return node === undefined ? "" : `${packTitles.get(node.area) ?? areaTitle(node.area)} · ${node.title}`;
}
