import { GrammarLevel, GrammarLevelMeta, GrammarTopic } from '../../types/grammar';
import { A1_GRAMMAR_TOPICS } from './a1Topics';
import { A2_GRAMMAR_TOPICS } from './a2Topics';
import { B1_GRAMMAR_TOPICS } from './b1Topics';

export const GRAMMAR_LEVELS: GrammarLevelMeta[] = [
  {
    level: 'A1',
    titleEn: 'Level A1 — Beginner (Foundation)',
    titleDe: 'Stufe A1 — Anfänger (Grundlagen)',
    shortLabel: 'A1 Foundation',
    goalEn: 'Form simple, correct main clauses, introduce yourself, and describe your immediate environment.',
    goalDe: 'Einfache, korrekte Hauptsätze bilden, sich vorstellen und die unmittelbare Umgebung beschreiben.',
    badgeTextEn: '9 Topics · 24 Subtopics',
    badgeTextDe: '9 Themen · 24 Unterpunkte',
  },
  {
    level: 'A2',
    titleEn: 'Level A2 — Elementary (Expansion)',
    titleDe: 'Stufe A2 — Grundstufe (Ausbau)',
    shortLabel: 'A2 Elementary',
    goalEn: 'Connect ideas, talk about the past, give reasons, and handle everyday transactions.',
    goalDe: 'Ideen verbinden, über die Vergangenheit sprechen, Gründe nennen und Alltagssituationen meistern.',
    badgeTextEn: '6 Topics · 17 Subtopics',
    badgeTextDe: '6 Themen · 17 Unterpunkte',
  },
  {
    level: 'B1',
    titleEn: 'Level B1 — Intermediate (Exam Focus)',
    titleDe: 'Stufe B1 — Mittelstufe (Prüfungsfokus)',
    shortLabel: 'B1 Exam Focus',
    goalEn: 'Express opinions, describe experiences, handle hypothetical situations, and pass Goethe/ÖSD/telc exams.',
    goalDe: 'Meinungen ausdrücken, Erfahrungen schildern, Hypothesen formulieren und Goethe/ÖSD/telc bestehen.',
    badgeTextEn: '7 Topics · 18 Subtopics',
    badgeTextDe: '7 Themen · 18 Unterpunkte',
  },
];

export const ALL_GRAMMAR_TOPICS: GrammarTopic[] = [
  ...A1_GRAMMAR_TOPICS,
  ...A2_GRAMMAR_TOPICS,
  ...B1_GRAMMAR_TOPICS,
];

export const GRAMMAR_TOPICS_BY_LEVEL: Record<GrammarLevel, GrammarTopic[]> = {
  A1: A1_GRAMMAR_TOPICS,
  A2: A2_GRAMMAR_TOPICS,
  B1: B1_GRAMMAR_TOPICS,
};

export function getGrammarLevelMeta(level: GrammarLevel): GrammarLevelMeta {
  return GRAMMAR_LEVELS.find((l) => l.level === level) || GRAMMAR_LEVELS[0];
}
