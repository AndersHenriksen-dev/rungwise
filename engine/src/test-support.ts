import type { ConceptEdge, ConceptNode, DepthLevel } from "@rungwise/schema";
import type { Answer, AnswerContext } from "./answer";

/** Fixed start time for tests, so every date in a test is relative to one known instant. */
export const T0 = new Date("2026-01-05T08:00:00Z");

const MS_PER_MINUTE = 60_000;

/** A node in area "test" unless another area is given. */
export function node(id: string, area = "test"): ConceptNode {
  return { id, title: id, area };
}

/** An edge from a prerequisite to the node that needs it. */
export function edge(from: string, to: string): ConceptEdge {
  return { from, to };
}

/** An answer `minutes` after T0. */
export function answer(
  nodeId: string,
  depth: DepthLevel,
  correct: boolean,
  minutes: number,
  context: AnswerContext = "lesson",
  checkpointId?: string,
): Answer {
  const answeredAt = new Date(T0.getTime() + minutes * MS_PER_MINUTE);
  return checkpointId === undefined
    ? { nodeId, depth, correct, answeredAt, context }
    : { nodeId, depth, correct, answeredAt, context, checkpointId };
}

/** Four correct answers at each level up to and including `upTo`, one minute apart from `minutes`. */
export function masterUpTo(nodeId: string, upTo: DepthLevel, minutes = 0): Answer[] {
  const levels: DepthLevel[] = ["remember", "understand", "apply", "analyse", "evaluate"];
  const result: Answer[] = [];
  let offset = minutes;
  for (const depth of levels.slice(0, levels.indexOf(upTo) + 1)) {
    for (let index = 0; index < 4; index += 1) {
      result.push(answer(nodeId, depth, true, offset));
      offset += 1;
    }
  }
  return result;
}
