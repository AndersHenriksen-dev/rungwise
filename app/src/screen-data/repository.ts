import type { Answer, AreaPath, Lesson, Question, Stats } from "./types";

/**
 * Everything the screens read and write. The stub below serves sample data; the SQLite layer replaces it without the
 * screens changing.
 */
export type LearningRepository = {
  getPath(): Promise<AreaPath>;
  getLesson(nodeId: string): Promise<Lesson | undefined>;
  getQuestions(nodeId: string): Promise<readonly Question[]>;
  getCheckpointQuestions(checkpointId: string): Promise<readonly Question[]>;
  getStats(): Promise<Stats>;
  recordAnswer(questionId: string, answer: Answer, correct: boolean): Promise<void>;
};
