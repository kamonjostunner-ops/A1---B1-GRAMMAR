import type { GrammarQuizQuestion } from '../../../types/grammar';

export function q(
  id: string,
  promptEn: string,
  promptDe: string,
  sentence: string | undefined,
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanationEn: string,
  explanationDe: string
): GrammarQuizQuestion {
  return {
    id,
    promptEn,
    promptDe,
    ...(sentence ? { sentence } : {}),
    options,
    correctIndex,
    explanationEn,
    explanationDe,
  };
}
