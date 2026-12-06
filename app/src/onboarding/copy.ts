import { CHECKPOINT_PASS_MARK, CHECKPOINT_QUESTIONS } from "@rungwise/engine";

/** Every word on the welcome screen and the intro, in one place so the wording can change without touching layout. */

export const WELCOME = {
  name: "Rungwise",
  tagline: "Finance and AI, one rung at a time.",
  getStarted: "Get started",
  createAccount: "Create account",
  logIn: "Log in",
  accountsSoon: "Accounts are coming soon. Until then, your progress stays on this phone.",
} as const;

export type IntroPage = { readonly title: string; readonly paragraphs: readonly string[] };

/** The intro's pages, in order: how the path is built, then how a sitting and reviews work. */
export const INTRO_PAGES: readonly IntroPage[] = [
  {
    title: "How the path works",
    paragraphs: [
      "Each topic is a path of short lessons, and each lesson is one rung. You read it, answer a few questions on it, and the lessons that build on it open once you get enough of them right.",
      `Every 5 or 6 rungs there is a checkpoint. It asks ${CHECKPOINT_QUESTIONS} questions on what you have covered since the last one, and you need ${CHECKPOINT_PASS_MARK} right to carry on.`,
    ],
  },
  {
    title: "Sittings and reviews",
    paragraphs: [
      "A sitting is one round of questions on a lesson and takes a few minutes. Pass one and the next lesson opens. Come back to the same lesson later and the questions go a level deeper.",
      "Older questions come back just before you would forget them. These reviews are what keep earlier lessons fresh.",
      "Lessons download ahead of time, so you can keep going without a signal.",
    ],
  },
];

export const INTRO_BUTTONS = { next: "Next", finish: "Start climbing", skip: "Skip", back: "Back" } as const;
