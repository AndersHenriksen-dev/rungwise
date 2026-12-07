import { CHECKPOINT_PASS_MARK, CHECKPOINT_QUESTIONS } from "@rungwise/engine";

/** Every word on the welcome screen and the intro, in one place so the wording can change without touching layout. */

export const WELCOME = {
  name: "Rungwise",
  tagline: "Finance and AI, one rung at a time.",
  getStarted: "Get started",
  createAccount: "Create account",
  logIn: "Log in",
  google: "Continue with Google",
  accountNote: "Sign in once, then the app works offline. Your progress follows your account to any phone.",
} as const;

export type IntroPage = { readonly title: string; readonly paragraphs: readonly string[] };

/** The intro's pages, in order: how the path is built, then how a sitting and reviews work. */
export const INTRO_PAGES: readonly IntroPage[] = [
  {
    title: "How the path works",
    paragraphs: [
      "Each lesson is a rung, and the lessons that build on it open once you have answered enough of its questions correctly.",
      `Every 5 or 6 rungs there is a checkpoint of ${CHECKPOINT_QUESTIONS} questions on what you have covered since the last one, and you need ${CHECKPOINT_PASS_MARK} right to carry on.`,
    ],
  },
  {
    title: "Sittings and reviews",
    paragraphs: [
      "A sitting is one round of questions on a lesson and takes a few minutes, so passing one opens the next lesson, and coming back later takes you a level deeper.",
      "Older questions come back as reviews just before you would probably forget them, and lessons download ahead of time, so you can keep going on a commute without a signal.",
    ],
  },
];

export const INTRO_BUTTONS = { next: "Next", finish: "Start climbing", skip: "Skip", back: "Back" } as const;
