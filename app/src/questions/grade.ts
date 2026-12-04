import { isNumberCorrect, isOrderCorrect } from "@rungwise/engine";
import type { Answer, Choice, Question } from "@/screen-data/types";

function picksCorrect(choices: readonly Choice[], index: number): boolean {
  return choices[index]?.correct === true;
}

/** Whether `answer` is right for `question`. An answer in another question's format is always wrong. */
export function gradeAnswer(question: Question, answer: Answer): boolean {
  switch (question.format) {
    case "multipleChoice":
      return answer.format === "multipleChoice" && picksCorrect(question.options, answer.index);
    case "numeric":
      return answer.format === "numeric" && isNumberCorrect(answer.value, question.expected, question.tolerance);
    case "ordering":
      return answer.format === "ordering" && isOrderCorrect(answer.order, question.steps);
    case "spotTheError":
      return answer.format === "spotTheError" && answer.index === question.errorLine;
    case "scenario":
      return (
        answer.format === "scenario" &&
        picksCorrect(question.options, answer.option) &&
        picksCorrect(question.reasons, answer.reason)
      );
  }
}
