import type { Question } from "./types";

/** Hand-written presented questions, one per format, for component tests that need fixed text and order. */
export const FIXTURE_QUESTIONS: readonly Question[] = [
  {
    id: "compound-interest/why-bigger",
    nodeId: "compound-interest",
    depth: "understand",
    format: "multipleChoice",
    prompt: "You save 10,000 kr at 5% a year and leave the interest in. Why is year 2's interest bigger than year 1's?",
    options: [
      { text: "The rate goes up in year 2", correct: false },
      { text: "Interest is paid on last year's interest too", correct: true },
      { text: "Banks add a loyalty bonus", correct: false },
      { text: "Inflation increases the balance", correct: false },
    ],
    explanation: "Year 2 earns 5% on 10,500 kr, so 525 kr instead of 500 kr.",
  },
  {
    id: "compound-interest/two-years",
    nodeId: "compound-interest",
    depth: "apply",
    format: "numeric",
    prompt: "You save 10,000 kr at 5% a year, interest left in. What is the balance after 2 years?",
    expected: 11025,
    tolerance: { absolute: 1 },
    unit: "kr",
    explanation: "10,000 × 1.05 × 1.05 = 11,025 kr.",
  },
  {
    id: "compound-interest/steps",
    nodeId: "compound-interest",
    depth: "apply",
    format: "ordering",
    prompt: "Put the steps for working out 3 years of compound growth in order.",
    steps: [
      "Write the rate as a decimal: 4% is 0.04",
      "Add 1 to get the growth factor: 1.04",
      "Raise the factor to the number of years: 1.04³",
      "Multiply by the starting amount",
    ],
    explanation: "Rate, factor, power, then scale by the starting amount.",
  },
  {
    id: "compound-interest/wrong-line",
    nodeId: "compound-interest",
    depth: "analyse",
    format: "spotTheError",
    prompt: "This working for 2 years at 10% on 1,000 kr has one wrong line. Tap it.",
    lines: [
      "Growth factor: 1 + 0.10 = 1.10",
      "After year 1: 1,000 × 1.10 = 1,100",
      "After year 2: 1,100 + 100 = 1,200",
    ],
    errorLine: 2,
    explanation: "Year 2 earns 10% of 1,100, which is 110, so the balance is 1,210 kr.",
  },
  {
    id: "compound-interest/two-loans",
    nodeId: "compound-interest",
    depth: "evaluate",
    format: "scenario",
    prompt: "Two loans of 100,000 kr, no fees. Which costs less over a year?",
    options: [
      { text: "Loan A: 6.0%, added monthly", correct: false },
      { text: "Loan B: 6.1%, added yearly", correct: true },
    ],
    reasons: [
      { text: "Monthly compounding makes A's yearly rate about 6.17%", correct: true },
      { text: "A lower headline rate always costs less", correct: false },
    ],
    explanation: "Monthly compounding turns 6.0% into 6.17% a year, which is more than 6.1%.",
  },
];

/** A random source that walks a fixed list, for tests that need a repeatable draw. */
export function sequenceRandom(values: readonly number[]): () => number {
  let index = 0;
  return () => {
    const value = values[index % values.length] ?? 0;
    index += 1;
    return value;
  };
}
