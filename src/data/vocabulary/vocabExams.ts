import { GrammarQuizQuestion, GrammarTopic } from '../../types/grammar';
import { VocabEntry, VocabPack } from '../../types/vocabulary';
import { VOCAB_PACKS_BY_LEVEL } from './index';

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function displayGerman(entry: VocabEntry): string {
  return entry.article ? `${entry.article} ${entry.de}` : entry.de;
}

function pickDistractors<T>(
  pool: T[],
  excludeFn: (item: T) => boolean,
  keyFn: (item: T) => string,
  count: number,
  seed: number
): T[] {
  const unique: T[] = [];
  const seen = new Set<string>();
  const start = pool.length > 0 ? seed % pool.length : 0;

  for (let i = 0; i < pool.length && unique.length < count; i++) {
    const item = pool[(start + i * 7 + (i % 3)) % pool.length];
    if (excludeFn(item)) continue;
    const key = keyFn(item).toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  if (unique.length < count) {
    for (let i = 0; i < pool.length && unique.length < count; i++) {
      const item = pool[i];
      if (excludeFn(item)) continue;
      const key = keyFn(item).toLowerCase().trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      unique.push(item);
    }
  }
  return unique;
}

function insertCorrectOption(
  correct: string,
  distractors: string[],
  seed: number
): { options: string[]; correctIndex: number } {
  const correctIndex = seed % (distractors.length + 1);
  const options = [...distractors];
  options.splice(correctIndex, 0, correct);
  return { options, correctIndex };
}

function buildExplanation(entry: VocabEntry): { en: string; de: string } {
  const head = displayGerman(entry);
  const details: string[] = [];
  if (entry.plural) details.push(`Plural: ${entry.plural}`);
  if (entry.verbForms) details.push(`Forms: ${entry.verbForms}`);
  if (entry.regional) details.push(entry.regional);
  const detailsStr = details.length > 0 ? ` (${details.join(' · ')})` : '';
  return {
    en: `"${head}" means "${entry.en}"${detailsStr}. Example: ${entry.exampleDe} — ${entry.exampleEn}`,
    de: `„${head}“ bedeutet „${entry.en}“${detailsStr}. Beispiel: ${entry.exampleDe} — ${entry.exampleEn}`,
  };
}

function buildClozeSentence(entry: VocabEntry): string | null {
  const word = entry.de.trim();
  if (word.length < 3 || word.includes(' ')) return null;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rx = new RegExp(`(?<![\\p{L}])${escaped}(?![\\p{L}])`, 'u');
  if (!rx.test(entry.exampleDe)) return null;
  return entry.exampleDe.replace(rx, '_____');
}

function generateVocabPackQuestions(pack: VocabPack, targetCount = 30): GrammarQuizQuestion[] {
  const levelPool = VOCAB_PACKS_BY_LEVEL[pack.level].flatMap((p) => p.entries);
  const samePosPool = (entry: VocabEntry) => {
    const inPack = pack.entries.filter((e) => e.pos === entry.pos && e.id !== entry.id);
    const inLevel = levelPool.filter((e) => e.pos === entry.pos && e.id !== entry.id);
    return inPack.length >= 3 ? [...inPack, ...inLevel] : inLevel.length >= 3 ? inLevel : levelPool;
  };

  const questions: GrammarQuizQuestion[] = [];
  const entries = pack.entries;
  if (entries.length === 0) return questions;

  // Round 1: German -> English meaning for each entry in pack
  entries.forEach((entry, idx) => {
    const seed = hashString(`${pack.id}-de2en-${entry.id}-${idx}`);
    const pool = samePosPool(entry);
    const distractors = pickDistractors(
      pool,
      (cand) => cand.id === entry.id || cand.en.toLowerCase() === entry.en.toLowerCase(),
      (cand) => cand.en,
      3,
      seed
    ).map((d) => d.en);
    if (distractors.length < 3) return;
    const { options, correctIndex } = insertCorrectOption(entry.en, distractors, seed);
    const expl = buildExplanation(entry);
    questions.push({
      id: `vq-${pack.id}-m-${entry.id}`,
      promptEn: `What does "${displayGerman(entry)}" mean?`,
      promptDe: `Was bedeutet „${displayGerman(entry)}“?`,
      options,
      correctIndex,
      explanationEn: expl.en,
      explanationDe: expl.de,
    });
  });

  // Round 2: Article questions for nouns, Cloze sentences, or English -> German until 30 questions
  let cursor = 0;
  while (questions.length < targetCount && cursor < entries.length * 3) {
    const entry = entries[cursor % entries.length];
    const round = Math.floor(cursor / entries.length);
    cursor++;
    const seed = hashString(`${pack.id}-r${round}-${entry.id}-${cursor}`);
    const expl = buildExplanation(entry);

    if (round === 0 && entry.pos === 'noun' && (entry.article === 'der' || entry.article === 'die' || entry.article === 'das')) {
      const allArticles = ['der', 'die', 'das', 'kein Artikel'];
      const correctIndex = allArticles.indexOf(entry.article);
      questions.push({
        id: `vq-${pack.id}-art-${entry.id}`,
        promptEn: `Choose the correct definite article for "${entry.de}" (${entry.en}).`,
        promptDe: `Wählen Sie den richtigen Artikel für „${entry.de}“ (${entry.en}).`,
        sentence: `___ ${entry.de}`,
        options: allArticles,
        correctIndex,
        explanationEn: expl.en,
        explanationDe: expl.de,
      });
      continue;
    }

    if (round === 0) {
      const cloze = buildClozeSentence(entry);
      if (cloze) {
        const distractors = pickDistractors(
          samePosPool(entry),
          (cand) => cand.id === entry.id || cand.de.toLowerCase() === entry.de.toLowerCase(),
          (cand) => cand.de,
          3,
          seed
        ).map((d) => d.de);
        if (distractors.length === 3) {
          const { options, correctIndex } = insertCorrectOption(entry.de, distractors, seed);
          questions.push({
            id: `vq-${pack.id}-clz-${entry.id}`,
            promptEn: `Complete the sentence (${entry.en}):`,
            promptDe: `Ergänzen Sie den Satz (${entry.en}):`,
            sentence: cloze,
            options,
            correctIndex,
            explanationEn: expl.en,
            explanationDe: expl.de,
          });
          continue;
        }
      }
    }

    // Fallback: English -> German translation
    const qId = `vq-${pack.id}-en2de-${round}-${entry.id}`;
    if (questions.some((q) => q.id === qId)) continue;
    const correctLabel = displayGerman(entry);
    const distractors = pickDistractors(
      samePosPool(entry),
      (cand) => cand.id === entry.id || displayGerman(cand).toLowerCase() === correctLabel.toLowerCase(),
      displayGerman,
      3,
      seed
    ).map(displayGerman);
    if (distractors.length < 3) continue;
    const { options, correctIndex } = insertCorrectOption(correctLabel, distractors, seed);
    questions.push({
      id: qId,
      promptEn: `Which German word means "${entry.en}"?`,
      promptDe: `Welches deutsche Wort bedeutet „${entry.en}“?`,
      options,
      correctIndex,
      explanationEn: expl.en,
      explanationDe: expl.de,
    });
  }

  return questions.slice(0, targetCount);
}

const vocabTopicCache = new Map<string, GrammarTopic>();

export function getVocabExamTopic(pack: VocabPack): GrammarTopic {
  const cached = vocabTopicCache.get(pack.id);
  if (cached) return cached;

  const topic: GrammarTopic = {
    id: `vocab-${pack.id}`,
    level: pack.level,
    topicNumber: pack.packNumber,
    titleEn: pack.titleEn,
    titleDe: pack.titleDe,
    summaryEn: pack.summaryEn,
    summaryDe: pack.summaryDe,
    estimatedMinutes: 15,
    subtopics: [],
    examTraps: [],
    quiz: generateVocabPackQuestions(pack, 30),
  };

  vocabTopicCache.set(pack.id, topic);
  return topic;
}
