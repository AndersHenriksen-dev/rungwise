import type { AreaPath, Lesson, Question, Stats } from "./types";

/**
 * Sample content for the stub repository and the web demo until real content packs arrive. Maths only, so nothing
 * here can go stale; Danish rules come with cited content from the content thread.
 */

export const SAMPLE_PATH: AreaPath = {
  areaId: "personal-finance-dk",
  areaTitle: "Personal finance",
  items: [
    { id: "percentages", kind: "lesson", title: "Percentages", status: "mastered", minutes: 5 },
    { id: "growth-rates", kind: "lesson", title: "Growth rates", status: "mastered", minutes: 5 },
    { id: "inflation", kind: "lesson", title: "Inflation", status: "due", minutes: 6 },
    { id: "real-return", kind: "lesson", title: "Real return", status: "mastered", minutes: 6 },
    { id: "checkpoint-1", kind: "checkpoint", title: "Checkpoint 1", status: "mastered", minutes: 8 },
    { id: "compound-interest", kind: "lesson", title: "Compound interest", status: "next", minutes: 6 },
    { id: "effective-rate", kind: "lesson", title: "Effective annual rate", status: "locked", minutes: 6 },
    { id: "index-funds", kind: "lesson", title: "Index funds", status: "locked", minutes: 7 },
  ],
};

const COMPOUND_INTEREST_LESSON: Lesson = {
  nodeId: "compound-interest",
  title: "Compound interest",
  minutes: 6,
  sources: [],
  body: [
    "## The idea",
    "",
    "When interest stays in the account, next year's interest is paid on it too. Growth builds on growth.",
    "",
    "## The formula",
    "",
    "After n years at rate r, a starting amount P becomes **P × (1 + r)ⁿ**.",
    "",
    "## Worked example",
    "",
    "10,000 kr at 5% a year: year 1 ends at 10,500 kr. Year 2 earns 5% of 10,500, which is 525 kr, so it ends at 11,025 kr.",
  ].join("\n"),
};

const COMPOUND_INTEREST_QUESTIONS: readonly Question[] = [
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
    prompt:
      "Two loans of 100,000 kr, no fees. Loan A charges 6.0% added monthly; loan B 6.1% added once a year. Which costs less over a year?",
    options: [
      { text: "Loan A: 6.0%, added monthly", correct: false },
      { text: "Loan B: 6.1%, added yearly", correct: true },
    ],
    reasons: [
      { text: "Monthly compounding makes A's yearly rate about 6.17%", correct: true },
      { text: "A lower headline rate always costs less", correct: false },
      { text: "Yearly interest is paid later, so it is cheaper in itself", correct: false },
    ],
    explanation: "Monthly compounding turns 6.0% into 1.005¹² − 1 = 6.17% a year, which is more than 6.1%.",
  },
];

export const SAMPLE_LESSONS: Readonly<Record<string, Lesson>> = {
  [COMPOUND_INTEREST_LESSON.nodeId]: COMPOUND_INTEREST_LESSON,
};

export const SAMPLE_QUESTIONS: readonly Question[] = COMPOUND_INTEREST_QUESTIONS;

export const SAMPLE_STATS: Stats = {
  streakDays: 12,
  rank: 23,
  rankTrend: [14, 16, 17, 17, 19, 21, 23],
  masteredByDepth: { remember: 5, understand: 5, apply: 4, analyse: 2, evaluate: 1 },
  retentionNext7Days: [0.95, 0.93, 0.92, 0.9, 0.89, 0.87, 0.86],
  accuracyByFormat: {
    multipleChoice: 0.86,
    numeric: 0.71,
    ordering: 0.78,
    spotTheError: 0.64,
    scenario: 0.69,
  },
  weakestPrerequisites: [
    { title: "Percentages", failures: 4 },
    { title: "Growth rates", failures: 2 },
  ],
  reviewsDue: 4,
};
