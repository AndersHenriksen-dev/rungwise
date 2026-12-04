import {
  type Answer,
  type ConceptGraph,
  currentStreak,
  DEPTH_LEVELS,
  masteryByNode,
  memoryByNode,
  rankScore,
  retrievability,
  weakestPrerequisite,
} from "@rungwise/engine";
import type { DepthLevel } from "@rungwise/schema";
import type { QuestionFormat, Stats } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Days shown in the rank trend and the retention forecast (SPEC section 4: "the next 7 days"). */
export const STATS_DAYS = 7;
/** How many weak prerequisites the stats screen lists. */
export const WEAKEST_SHOWN = 3;

const FORMATS: readonly QuestionFormat[] = ["multipleChoice", "numeric", "ordering", "spotTheError", "scenario"];

/** An answer as the stats need it: the engine's fields plus the question format. */
export type StatsAnswer = Answer & { readonly format: string };

function rankAt(answers: readonly Answer[], at: Date): number {
  const before = answers.filter((answer) => answer.answeredAt.getTime() <= at.getTime());
  return rankScore(masteryByNode(before), memoryByNode(before), at);
}

function accuracy(answers: readonly StatsAnswer[]): Record<QuestionFormat, number | null> {
  const entries = FORMATS.map((format) => {
    const own = answers.filter((answer) => answer.format === format);
    return [format, own.length === 0 ? null : own.filter((answer) => answer.correct).length / own.length] as const;
  });
  return Object.fromEntries(entries) as Record<QuestionFormat, number | null>;
}

/**
 * Count, for every wrong answer, the failing node's weakest prerequisite: the nodes that most often hold up the ones
 * above them.
 */
function weakest(
  answers: readonly Answer[],
  graph: ConceptGraph,
  mastery: ReturnType<typeof masteryByNode>,
  titleOf: (nodeId: string) => string,
): Stats["weakestPrerequisites"] {
  const counts = new Map<string, number>();
  for (const answer of answers) {
    if (answer.correct) continue;
    const prerequisite = weakestPrerequisite(graph, answer.nodeId, mastery);
    if (prerequisite !== undefined) counts.set(prerequisite, (counts.get(prerequisite) ?? 0) + 1);
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, WEAKEST_SHOWN)
    .map(([nodeId, failures]) => ({ title: titleOf(nodeId), failures }));
}

/**
 * Everything on the stats screen, derived from the answer log. Rank and retention come from the engine, so the
 * numbers match the path.
 *
 * @param timeZone IANA time zone that decides where a streak day starts.
 */
export function statsFrom(
  answers: readonly StatsAnswer[],
  graph: ConceptGraph,
  titles: ReadonlyMap<string, string>,
  now: Date,
  timeZone: string,
): Stats {
  const mastery = masteryByNode(answers);
  const memories = memoryByNode(answers);
  const days = Array.from({ length: STATS_DAYS }, (_, index) => index);
  const masteredByDepth = Object.fromEntries(
    DEPTH_LEVELS.map((depth) => [depth, [...mastery.values()].filter((node) => node.mastered.has(depth)).length]),
  ) as Record<DepthLevel, number>;
  const retentionNext7Days = days.map((day) => {
    if (memories.size === 0) return 0;
    const at = new Date(now.getTime() + day * DAY_MS);
    const total = [...memories.values()].reduce((sum, memory) => sum + retrievability(memory, at), 0);
    return total / memories.size;
  });
  return {
    streakDays: currentStreak(answers, now, timeZone).days,
    rank: rankScore(mastery, memories, now),
    rankTrend: days.map((day) => rankAt(answers, new Date(now.getTime() - (STATS_DAYS - 1 - day) * DAY_MS))),
    masteredByDepth,
    retentionNext7Days,
    accuracyByFormat: accuracy(answers),
    weakestPrerequisites: weakest(answers, graph, mastery, (id) => titles.get(id) ?? id),
  };
}
