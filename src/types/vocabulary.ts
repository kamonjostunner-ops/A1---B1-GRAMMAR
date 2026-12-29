import { GrammarLevel } from './grammar';

export type VocabPartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'phrase'
  | 'connector'
  | 'preposition'
  | 'pronoun'
  | 'numeral';

export type VocabArticle = 'der' | 'die' | 'das' | '';

export interface VocabEntry {
  id: string;
  article?: VocabArticle;
  de: string;
  plural?: string;
  pos: VocabPartOfSpeech;
  en: string;
  exampleDe: string;
  exampleEn: string;
  ipa?: string;
  frequencyRank?: number;
  verbForms?: string;
  regional?: string;
}

export interface VocabPack {
  id: string;
  level: GrammarLevel;
  packNumber: number;
  titleEn: string;
  titleDe: string;
  summaryEn: string;
  summaryDe: string;
  entries: VocabEntry[];
}
