import type { Question as PackQuestion } from "@rungwise/schema";
import type { Choice, Question } from "./types";

/**
 * The template functions a question needs, as `@rungwise/engine` exports them. Passed in rather than imported so the
 * presenter is testable with plain stand-ins and does not care where the evaluator lives.
 */
export type TemplateTools = {
  readonly drawValues: (
    params: PackQuestion["params"],
    derived: PackQuestion["derived"],
    random: () => number,
  ) => Record<string, number>;
  readonly renderText: (template: string, values: Readonly<Record<string, number>>) => string;
  readonly evaluate: (source: string, values: Readonly<Record<string, number>>) => number;
};

/** Fisher-Yates with the given random source, so a test can fix the order. */
function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

/**
 * Turn a content-pack question into one attempt: draw fresh numbers, render every placeholder, work out the numeric
 * answer, and shuffle choice lists. Ordering steps stay in the correct order here; the ordering screen shuffles them.
 *
 * @param random A source of numbers in [0, 1). `Math.random` in the app, a fixed sequence in tests.
 */
export function presentQuestion(question: PackQuestion, tools: TemplateTools, random: () => number): Question {
  const values = tools.drawValues(question.params, question.derived, random);
  const render = (text: string) => tools.renderText(text, values);
  const renderChoices = (choices: readonly Choice[]) =>
    shuffled(
      choices.map((choice) => ({ text: render(choice.text), correct: choice.correct })),
      random,
    );
  const base = {
    id: question.id,
    nodeId: question.nodeId,
    depth: question.depth,
    prompt: render(question.prompt),
    explanation: render(question.explanation),
  };
  switch (question.format) {
    case "multipleChoice":
      return { ...base, format: "multipleChoice", options: renderChoices(question.options) };
    case "numeric":
      return {
        ...base,
        format: "numeric",
        expected: tools.evaluate(question.answer.expression, values),
        tolerance: question.answer.tolerance,
        ...(question.answer.unit === undefined ? {} : { unit: question.answer.unit }),
      };
    case "ordering":
      return { ...base, format: "ordering", steps: question.steps.map(render) };
    case "spotTheError":
      return { ...base, format: "spotTheError", lines: question.lines.map(render), errorLine: question.errorLine };
    case "scenario":
      return {
        ...base,
        format: "scenario",
        options: renderChoices(question.options),
        reasons: renderChoices(question.reasons),
      };
  }
}
