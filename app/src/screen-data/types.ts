/**
 * The shapes the screens read. Questions are "presented" questions: the schema's question after its template is
 * drawn and rendered, so screens never see placeholders. Lesson and stats shapes are stand-ins until the SQLite layer
 * lands; their names follow `@rungwise/schema` where a schema type exists.
 */

/** Bloom depth levels, lowest first (SPEC section 2). */
export type DepthLevel = "remember" | "understand" | "apply" | "analyse" | "evaluate";

/** Where a rung stands for me: done, the one the engine picks next, open to practise, or locked. */
export type RungStatus = "mastered" | "next" | "open" | "locked";

/** One rung on the path: a lesson node or a checkpoint. */
export type PathItem = {
  /** The node id, or the checkpoint id for a checkpoint. */
  readonly id: string;
  readonly kind: "lesson" | "checkpoint";
  readonly title: string;
  readonly status: RungStatus;
  /** Highest mastered depth level, 0 to 5. Always 0 for a checkpoint. */
  readonly level: number;
  /** Due for a spaced review today. */
  readonly due: boolean;
  /** The name of the section this rung starts, when the area names its sections. */
  readonly section?: string;
};

/** What the big button offers. A detour sends me back to a weak prerequisite after repeated failure. */
export type NextStep =
  | { readonly kind: "lesson" | "detour"; readonly id: string; readonly title: string; readonly depth: DepthLevel }
  | {
      readonly kind: "checkpoint";
      readonly id: string;
      readonly title: string;
      /** The 10 nodes the checkpoint draws one question each from, picked by the engine. */
      readonly questionNodeIds: readonly string[];
    }
  | { readonly kind: "complete" };

/** The path for one area, in climbing order (first item is the bottom rung). */
export type AreaPath = {
  readonly areaId: string;
  readonly areaTitle: string;
  readonly items: readonly PathItem[];
  readonly next: NextStep;
  readonly reviewsDue: number;
};

/** A lesson, read in 5 to 7 minutes. */
/** A source resolved from the pack's `sources[]`, ready to cite. */
export type Citation = { readonly title: string; readonly publisher: string; readonly url: string };

/** The card to come back to at work: a proven method (toolkit) or a map of a field (overview). */
export type Reference = {
  readonly kind: "toolkit" | "overview";
  readonly title: string;
  /** Markdown in the lesson's subset. */
  readonly body: string;
  readonly sources: readonly Citation[];
};

export type Lesson = {
  readonly nodeId: string;
  readonly title: string;
  readonly minutes: number;
  /** The work situation the lesson is for, in one sentence that follows "Use this when". */
  readonly useWhen?: string;
  /** Markdown with Unicode maths, as in `lesson.schema.json`. */
  readonly body: string;
  readonly reference?: Reference;
  readonly validAsOf?: string;
  readonly sources: readonly Citation[];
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
  /** Share right per format, or null for a format I have not answered yet. */
  readonly accuracyByFormat: Readonly<Record<QuestionFormat, number | null>>;
  readonly weakestPrerequisites: readonly { readonly title: string; readonly failures: number }[];
};

/** The lessons on an installed area's path, and which of them are mastered, by node id. */
export type AreaProgress = {
  readonly nodeIds: readonly string[];
  readonly masteredIds: readonly string[];
  /** The title and topic the area's pack gives, which place an area the catalogue does not list yet. */
  readonly title?: string | null;
  readonly topic?: string | null;
};

/** One area on the picker. `available` is false until its content pack is installed. */
export type AreaSummary = {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** The shared maths foundation, listed under every topic. */
  readonly shared: boolean;
  readonly available: boolean;
  readonly mastered: number;
  readonly total: number;
};

/**
 * One topic on the main menu, with its areas. Progress counts each lesson once, even where areas share it (the maths
 * foundation sits on every path). `available` is false while none of its areas has content.
 */
export type TopicView = {
  readonly id: string;
  readonly title: string;
  readonly areas: readonly AreaSummary[];
  readonly available: boolean;
  readonly mastered: number;
  readonly total: number;
};
