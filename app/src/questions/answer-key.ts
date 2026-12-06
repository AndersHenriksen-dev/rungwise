import { isNumberCorrect } from "@rungwise/engine";
import { MAX_ENTRY_LENGTH } from "@/components/number-pad";
import type { Choice, NumericQuestion, Question } from "@/screen-data/types";

/**
 * The buttons to tap, by accessibility label and in order, for a right and a wrong answer to a question. The
 * automated web walk (`qa/`) reads it from QA builds, so it can answer every format through the screen as I would.
 */
export type AnswerKey = { readonly right: readonly string[]; readonly wrong: readonly string[] };

/** Labels of the pad keys that are not their own character. */
const KEY_LABEL: Readonly<Record<string, string>> = { ".": "Decimal point", "-": "Change sign" };

/** Most decimals tried when looking for the shortest entry that grades right. */
const MAX_DECIMALS = 8;

function padTaps(entry: string): string[] {
  return [...entry].map((char) => KEY_LABEL[char] ?? char);
}

/** The shortest entry, as typed on the pad, that grades right; undefined when none fits on the pad. */
export function shortestEntry(question: NumericQuestion): string | undefined {
  for (let decimals = 0; decimals <= MAX_DECIMALS; decimals++) {
    const entry = question.expected.toFixed(decimals);
    const digits = entry.replace("-", "");
    if (Number(entry) === 0 && entry.startsWith("-")) continue;
    if (digits.length <= MAX_ENTRY_LENGTH && isNumberCorrect(Number(entry), question.expected, question.tolerance)) {
      return entry;
    }
  }
  return undefined;
}

/** A whole number that grades wrong: far from the answer, and short enough for the pad. */
function wrongEntry(question: NumericQuestion): string {
  for (const candidate of [Math.round(Math.abs(question.expected) * 2 + 10), 0, 1]) {
    const entry = String(candidate);
    if (entry.length <= MAX_ENTRY_LENGTH && !isNumberCorrect(candidate, question.expected, question.tolerance)) {
      return entry;
    }
  }
  return "9".repeat(MAX_ENTRY_LENGTH);
}

function pick(choices: readonly Choice[], correct: boolean): string {
  return choices.find((choice) => choice.correct === correct)?.text ?? "";
}

/** The answer key for one question as the screen shows it. */
export function answerKey(question: Question): AnswerKey {
  switch (question.format) {
    case "multipleChoice":
      return { right: [pick(question.options, true)], wrong: [pick(question.options, false)] };
    case "numeric": {
      const right = shortestEntry(question);
      return { right: right === undefined ? [] : padTaps(right), wrong: padTaps(wrongEntry(question)) };
    }
    case "ordering":
      return { right: [...question.steps], wrong: [...question.steps].reverse() };
    case "spotTheError":
      return {
        right: [question.lines[question.errorLine] ?? ""],
        wrong: [question.lines.find((_, index) => index !== question.errorLine) ?? ""],
      };
    case "scenario":
      return {
        right: [pick(question.options, true), pick(question.reasons, true)],
        wrong: [pick(question.options, false), pick(question.reasons, true)],
      };
  }
}
