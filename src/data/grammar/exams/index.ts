import { GrammarQuizQuestion } from '../../../types/grammar';
import { A1_EXAMS } from './a1Exams';
import { A2_EXAMS } from './a2Exams';
import { B1_EXAMS } from './b1Exams';

export const GRAMMAR_EXAMS_BY_TOPIC: Record<string, GrammarQuizQuestion[]> = {
  ...A1_EXAMS,
  ...A2_EXAMS,
  ...B1_EXAMS,
};

export const getGrammarExamQuestions = (
  topicId: string,
  fallbackQuiz: GrammarQuizQuestion[] = [],
  customOverrides?: Record<string, GrammarQuizQuestion[]>
): GrammarQuizQuestion[] => {
  const override = customOverrides?.[topicId];
  if (override && override.length > 0) {
    return override;
  }
  const builtIn = GRAMMAR_EXAMS_BY_TOPIC[topicId];
  if (builtIn && builtIn.length > 0) {
    return builtIn;
  }
  return fallbackQuiz;
};
