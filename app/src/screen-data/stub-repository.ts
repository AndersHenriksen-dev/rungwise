import type { LearningRepository } from "./repository";
import { SAMPLE_LESSONS, SAMPLE_PATH, SAMPLE_QUESTIONS, SAMPLE_STATS } from "./sample-data";
import type { Answer } from "./types";

/** One answer as the stub keeps it, so tests can see what a screen recorded. */
export type RecordedAnswer = { readonly questionId: string; readonly answer: Answer; readonly correct: boolean };

/** In-memory repository over the sample data. Answers are kept in `recorded` and nothing else changes. */
export function createStubRepository(): LearningRepository & { readonly recorded: RecordedAnswer[] } {
  const recorded: RecordedAnswer[] = [];
  return {
    recorded,
    getPath: async () => SAMPLE_PATH,
    getLesson: async (nodeId) => SAMPLE_LESSONS[nodeId],
    getQuestions: async (nodeId) => SAMPLE_QUESTIONS.filter((question) => question.nodeId === nodeId),
    getCheckpointQuestions: async () => SAMPLE_QUESTIONS,
    getStats: async () => SAMPLE_STATS,
    recordAnswer: async (questionId, answer, correct) => {
      recorded.push({ questionId, answer, correct });
    },
  };
}
