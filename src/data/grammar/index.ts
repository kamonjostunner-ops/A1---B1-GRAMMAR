import { GrammarLevel, GrammarLevelMeta, GrammarTopic } from '../../types/grammar';
import { A1_GRAMMAR_TOPICS } from './a1Topics';
import { A2_GRAMMAR_TOPICS } from './a2Topics';
import { B1_GRAMMAR_TOPICS } from './b1Topics';
import { A1_NEW_TOPICS, A1_SYLLABUS_ENRICHMENT } from './syllabusA1';
import { A2_NEW_TOPICS, A2_SYLLABUS_ENRICHMENT } from './syllabusA2';
import { B1_NEW_TOPICS, B1_SYLLABUS_ENRICHMENT } from './syllabusB1';
import { TopicSyllabusEnrichment } from './syllabusTypes';

function applySyllabusEnrichment(
  baseTopics: GrammarTopic[],
  enrichments: Record<string, TopicSyllabusEnrichment>,
  newTopics: GrammarTopic[]
): GrammarTopic[] {
  const enriched = baseTopics.map((topic) => {
    const extra = enrichments[topic.id];
    if (!extra) return topic;
    return {
      ...topic,
      cefrSubLevel: extra.cefrSubLevel,
      syllabusRef: extra.syllabusRef,
      isExtension: extra.isExtension ?? topic.isExtension,
      prerequisitesEn: extra.prerequisitesEn,
      prerequisitesDe: extra.prerequisitesDe,
      learningObjectivesEn: extra.learningObjectivesEn,
      learningObjectivesDe: extra.learningObjectivesDe,
      comparisonEn: extra.comparisonEn,
      comparisonDe: extra.comparisonDe,
      practicalApplicationEn: extra.practicalApplicationEn,
      practicalApplicationDe: extra.practicalApplicationDe,
      revisionChecklistEn: extra.revisionChecklistEn,
      revisionChecklistDe: extra.revisionChecklistDe,
      subtopics: extra.subtopicAdditions?.length
        ? [...topic.subtopics, ...extra.subtopicAdditions]
        : topic.subtopics,
      examTraps: extra.trapAdditions?.length
        ? [...topic.examTraps, ...extra.trapAdditions]
        : topic.examTraps,
    };
  });
  return [...enriched, ...newTopics];
}

const A1_ENRICHED = applySyllabusEnrichment(
  A1_GRAMMAR_TOPICS,
  A1_SYLLABUS_ENRICHMENT,
  A1_NEW_TOPICS
);
const A2_ENRICHED = applySyllabusEnrichment(
  A2_GRAMMAR_TOPICS,
  A2_SYLLABUS_ENRICHMENT,
  A2_NEW_TOPICS
);
const B1_ENRICHED = applySyllabusEnrichment(
  B1_GRAMMAR_TOPICS,
  B1_SYLLABUS_ENRICHMENT,
  B1_NEW_TOPICS
);

function formatBadgeEn(topics: GrammarTopic[]): string {
  const subCount = topics.reduce((sum, t) => sum + t.subtopics.length, 0);
  return `${topics.length} Topics · ${subCount} Subtopics`;
}

function formatBadgeDe(topics: GrammarTopic[]): string {
  const subCount = topics.reduce((sum, t) => sum + t.subtopics.length, 0);
  return `${topics.length} Themen · ${subCount} Unterpunkte`;
}

export const GRAMMAR_LEVELS: GrammarLevelMeta[] = [
  {
    level: 'A1',
    titleEn: 'Level A1 — Beginner (Foundation)',
    titleDe: 'Stufe A1 — Anfänger (Grundlagen)',
    shortLabel: 'A1 Foundation',
    goalEn: 'Form simple, correct main clauses, introduce yourself, and describe your immediate environment.',
    goalDe: 'Einfache, korrekte Hauptsätze bilden, sich vorstellen und die unmittelbare Umgebung beschreiben.',
    badgeTextEn: formatBadgeEn(A1_ENRICHED),
    badgeTextDe: formatBadgeDe(A1_ENRICHED),
  },
  {
    level: 'A2',
    titleEn: 'Level A2 — Elementary (Expansion)',
    titleDe: 'Stufe A2 — Grundstufe (Ausbau)',
    shortLabel: 'A2 Elementary',
    goalEn: 'Connect ideas, talk about the past, give reasons, and handle everyday transactions.',
    goalDe: 'Ideen verbinden, über die Vergangenheit sprechen, Gründe nennen und Alltagssituationen meistern.',
    badgeTextEn: formatBadgeEn(A2_ENRICHED),
    badgeTextDe: formatBadgeDe(A2_ENRICHED),
  },
  {
    level: 'B1',
    titleEn: 'Level B1 — Intermediate (Exam Focus)',
    titleDe: 'Stufe B1 — Mittelstufe (Prüfungsfokus)',
    shortLabel: 'B1 Exam Focus',
    goalEn: 'Express opinions, describe experiences, handle hypothetical situations, and pass Goethe/ÖSD/telc exams.',
    goalDe: 'Meinungen ausdrücken, Erfahrungen schildern, Hypothesen formulieren und Goethe/ÖSD/telc bestehen.',
    badgeTextEn: formatBadgeEn(B1_ENRICHED),
    badgeTextDe: formatBadgeDe(B1_ENRICHED),
  },
];

export const ALL_GRAMMAR_TOPICS: GrammarTopic[] = [
  ...A1_ENRICHED,
  ...A2_ENRICHED,
  ...B1_ENRICHED,
];

export const GRAMMAR_TOPICS_BY_LEVEL: Record<GrammarLevel, GrammarTopic[]> = {
  A1: A1_ENRICHED,
  A2: A2_ENRICHED,
  B1: B1_ENRICHED,
};

export function getGrammarLevelMeta(level: GrammarLevel): GrammarLevelMeta {
  return GRAMMAR_LEVELS.find((l) => l.level === level) || GRAMMAR_LEVELS[0];
}
