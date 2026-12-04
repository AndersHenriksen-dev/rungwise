/**
 * The shapes the screens read. Questions are "presented" questions: the schema's question after its template is
 * drawn and rendered, so screens never see placeholders. Lesson and stats shapes are stand-ins until the SQLite layer
 * lands; their names follow `@rungwise/schema` where a schema type exists.
 */

/** Bloom depth levels, lowest first (SPEC section 2). */
export type DepthLevel = "remember" | "understand" | "apply" | "analyse" | "evaluate";

/** Where a node stands for me on the path. */
export type NodeStatus = "mastered" | "due" | "next" | "locked";

/** One rung on the path: a lesson node or a checkpoint. */
export type PathItem = {
  readonly id: string;
  readonly kind: "lesson" | "checkpoint";
  readonly title: string;
  readonly status: NodeStatus;
  readonly minutes: number;
};

/** The path for one area, in climbing order (first item is the bottom rung). */
export type AreaPath = {
  readonly areaId: string;
  readonly areaTitle: string;
  readonly items: readonly PathItem[];
};

/** A lesson, read in 5 to 7 minutes. */
export type Lesson = {
  readonly nodeId: string;
  readonly title: string;
  readonly minutes: number;
  /** Markdown with Unicode maths, as in `lesson.schema.json`. */
  readonly body: string;
  readonly validAsOf?: string;
  /** Sources resolved from the pack's `sources[]`, ready to cite. */
  readonly sources: readonly { readonly title: string; readonly publisher: string; readonly url: string }[];
};

type QuestionBase = {
  readonly id: string;
  readonly nodeId: string;
  readonly depth: DepthLevel;
  readonly prompt: string;
  readonly explanation: string;
};

/** One option of a choice list. Exactly one in a list is correct. Matches the schema's `Choice`. */
export type Choice = { readonly text: string; readonly correct: boolean };

/** How far a typed number may be from the exact one. Matches the schema's `NumericAnswer.tolerance`. */
export type Tolerance = { readonly absolute: number } | { readonly relative: number };

/** Pick one option. Options are already shuffled. */
export type MultipleChoiceQuestion = QuestionBase & {
  readonly format: "multipleChoice";
  readonly options: readonly Choice[];
};

/** Type a number on the pad. `expected` is the template's answer expression, already evaluated. */
export type NumericQuestion = QuestionBase & {
  readonly format: "numeric";
  readonly expected: number;
  readonly tolerance: Tolerance;
  readonly unit?: string;
};

/** Put the steps in order. `steps` is the correct order; the screen shuffles them. */
export type OrderingQuestion = QuestionBase & {
  readonly format: "ordering";
  readonly steps: readonly string[];
};

/** Tap the wrong line in a worked solution. */
export type SpotTheErrorQuestion = QuestionBase & {
  readonly format: "spotTheError";
  readonly lines: readonly string[];
  readonly errorLine: number;
};

/** Which option wins, and why: pick the winner, then the reason. */
export type ScenarioQuestion = QuestionBase & {
  readonly format: "scenario";
  readonly options: readonly Choice[];
  readonly reasons: readonly Choice[];
};

/**
 * A question ready to show: a schema question whose params are drawn, whose placeholders are rendered and whose
 * options are shuffled. The format names and field names follow `question.schema.json`.
 */
export type Question =
  | MultipleChoiceQuestion
  | NumericQuestion
  | OrderingQuestion
  | SpotTheErrorQuestion
  | ScenarioQuestion;

export type QuestionFormat = Question["format"];

/** What I answered, in the shape of the format that asked. */
export type Answer =
  | { readonly format: "multipleChoice"; readonly index: number }
  | { readonly format: "numeric"; readonly value: number }
  | { readonly format: "ordering"; readonly order: readonly string[] }
  | { readonly format: "spotTheError"; readonly index: number }
  | { readonly format: "scenario"; readonly option: number; readonly reason: number };

/** The numbers on the stats screen (SPEC section 4). */
export type Stats = {
  readonly streakDays: number;
  readonly rank: number;
  readonly rankTrend: readonly number[];
  readonly masteredByDepth: Readonly<Record<DepthLevel, number>>;
  readonly retentionNext7Days: readonly number[];
  readonly accuracyByFormat: Readonly<Record<QuestionFormat, number>>;
  readonly weakestPrerequisites: readonly { readonly title: string; readonly failures: number }[];
  readonly reviewsDue: number;
};
