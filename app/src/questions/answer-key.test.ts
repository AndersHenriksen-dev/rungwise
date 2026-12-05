import { isNumberCorrect } from "@rungwise/engine";
import { FIXTURE_QUESTIONS } from "@/screen-data/test-support";
import type { NumericQuestion } from "@/screen-data/types";
import { answerKey, shortestEntry } from "./answer-key";
import { gradeAnswer } from "./grade";

function numeric(expected: number, tolerance: NumericQuestion["tolerance"]): NumericQuestion {
  const base = FIXTURE_QUESTIONS.find((q) => q.format === "numeric");
  if (base?.format !== "numeric") throw new Error("no numeric fixture");
  return { ...base, expected, tolerance };
}

describe("shortestEntry", () => {
  it("drops decimals the tolerance does not need", () => {
    expect(shortestEntry(numeric(11025.4, { absolute: 1 }))).toBe("11025");
  });

  it("keeps the decimals a tight tolerance needs", () => {
    expect(shortestEntry(numeric(0.0525, { absolute: 0.0001 }))).toBe("0.0525");
  });

  it("types a negative answer with its sign", () => {
    expect(shortestEntry(numeric(-1500, { relative: 0.01 }))).toBe("-1500");
  });

  it("gives up when no entry fits on the pad", () => {
    expect(shortestEntry(numeric(123456789012, { absolute: 0.5 }))).toBeUndefined();
  });
});

describe("answerKey", () => {
  it("names the right choice for a multiple choice question", () => {
    const question = FIXTURE_QUESTIONS.find((q) => q.format === "multipleChoice");
    if (question?.format !== "multipleChoice") throw new Error("no multiple choice fixture");
    const key = answerKey(question);
    const index = question.options.findIndex((option) => option.text === key.right[0]);
    expect(gradeAnswer(question, { format: "multipleChoice", index })).toBe(true);
    expect(key.wrong).not.toEqual(key.right);
  });

  it("spells a number as pad keys", () => {
    expect(answerKey(numeric(-2.5, { absolute: 0.01 })).right).toEqual(["Change sign", "2", "Decimal point", "5"]);
  });
});

describe("the wrong numeric answer", () => {
  it("grades wrong even under a wide tolerance", () => {
    const question = numeric(5, { absolute: 50 });
    const taps = answerKey(question).wrong;
    expect(isNumberCorrect(Number(taps.join("")), question.expected, question.tolerance)).toBe(false);
  });
});
