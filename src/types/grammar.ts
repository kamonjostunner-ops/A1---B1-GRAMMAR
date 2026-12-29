export type GrammarLevel = 'A1' | 'A2' | 'B1';

export interface GrammarLevelMeta {
  level: GrammarLevel;
  titleEn: string;
  titleDe: string;
  shortLabel: string;
  goalEn: string;
  goalDe: string;
  badgeTextEn: string;
  badgeTextDe: string;
}

export interface GrammarTable {
  titleEn: string;
  titleDe: string;
  headers: string[];
  rows: string[][];
  captionEn?: string;
  captionDe?: string;
}

export interface GrammarExample {
  de: string;
  en: string;
  noteEn?: string;
  noteDe?: string;
  highlight?: string;
}

export interface GrammarTrap {
  titleEn: string;
  titleDe: string;
  wrong: string;
  right: string;
  explanationEn: string;
  explanationDe: string;
}

export interface GrammarSubtopic {
  number: string; // e.g., "1.1"
  titleEn: string;
  titleDe: string;
  explanationEn: string;
  explanationDe: string;
  keyPatterns?: string[];
  tables?: GrammarTable[];
  examples: GrammarExample[];
  trap?: GrammarTrap;
}

export interface GrammarQuizQuestion {
  id: string;
  promptEn: string;
  promptDe: string;
  sentence?: string; // German fill-in-the-blank sentence
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationDe: string;
}

export interface GrammarTopic {
  id: string; // e.g., "a1-01"
  level: GrammarLevel;
  topicNumber: number;
  titleEn: string;
  titleDe: string;
  summaryEn: string;
  summaryDe: string;
  estimatedMinutes: number;
  examFocus?: boolean;
  subtopics: GrammarSubtopic[];
  examTraps: GrammarTrap[];
  quiz: GrammarQuizQuestion[];
}

export interface GrammarQuizScore {
  correct: number;
  total: number;
  percentage: number;
  completedAt: number;
}

export interface GrammarProgressState {
  studiedTopicIds: string[];
  studiedSubtopicIds: string[];
  learnedVocabIds?: string[];
  quizScores: Record<string, GrammarQuizScore>;
  personalNotes: Record<string, string>;
  lastOpenedTopicId: string | null;
}

export type GrammarPdfScope =
  | 'TOPIC'
  | 'TOPIC_QUIZ'
  | 'SUBTOPIC'
  | 'SUBTOPIC_QUIZ'
  | 'A1'
  | 'A2'
  | 'B1'
  | 'ALL';
