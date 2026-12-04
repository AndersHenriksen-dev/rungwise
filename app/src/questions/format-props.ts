import type { Answer } from "@/screen-data/types";

/** What every question format component takes: its question, whether it has been checked, and a way to report the answer so far. */
export type FormatProps<Q> = {
  readonly question: Q;
  readonly checked: boolean;
  /** Called with the answer as it stands, or null while it is incomplete. */
  readonly onDraft: (answer: Answer | null) => void;
};
