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
      "Each topic in Rungwise is a path of short lessons, and I call each lesson a rung, since you climb them one at a time. The lessons that build on a rung only open once you have read it and answered enough of its questions correctly.",
      `Every 5 or 6 rungs there is a checkpoint, which asks ${CHECKPOINT_QUESTIONS} questions on everything you have covered since the last one. You need ${CHECKPOINT_PASS_MARK} of them right before the path lets you carry on, so the earlier rungs need to have stuck before you move further up.`,
    ],
  },
  {
    title: "Sittings and reviews",
    paragraphs: [
      "A sitting is one round of questions on a lesson and usually takes a few minutes, so one passed sitting is enough to open the next lesson on the path. When you come back to the same lesson later, the questions go a level deeper each time.",
      "I would rather you remember what you learn than race through the path, so older questions come back as reviews just before you would probably forget them, and those reviews are what keep the earlier lessons fresh over time.",
      "Lessons download ahead of time, so you can keep going on a commute without a signal, and the app syncs your answers the next time you are online.",
    ],
  },
];

export const INTRO_BUTTONS = { next: "Next", finish: "Start climbing", skip: "Skip", back: "Back" } as const;
