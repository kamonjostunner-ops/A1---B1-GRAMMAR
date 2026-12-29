import { GrammarSubtopic, GrammarTopic, GrammarTrap } from '../../types/grammar';

export interface TopicSyllabusEnrichment {
  cefrSubLevel: string;
  syllabusRef: string;
  isExtension?: boolean;
  prerequisitesEn: string;
  prerequisitesDe: string;
  learningObjectivesEn: string[];
  learningObjectivesDe: string[];
  comparisonEn: string;
  comparisonDe: string;
  practicalApplicationEn: string[];
  practicalApplicationDe: string[];
  revisionChecklistEn: string[];
  revisionChecklistDe: string[];
  subtopicAdditions?: GrammarSubtopic[];
  trapAdditions?: GrammarTrap[];
}
