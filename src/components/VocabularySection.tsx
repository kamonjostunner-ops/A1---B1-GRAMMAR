import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
  FileEdit,
  Layers,
  List,
  RotateCcw,
  Shuffle,
  Volume2,
} from 'lucide-react';
import { AppLanguage, CandidateDetails } from '../types/exam';
import { GrammarLevel, GrammarQuizScore } from '../types/grammar';
import { VocabEntry, VocabPack, VocabPartOfSpeech } from '../types/vocabulary';
import { CandidateDetailsForm } from './CandidateDetailsForm';
import { GrammarActionToolbar } from './GrammarActionToolbar';

const LEVEL_ACCENT_TEXT: Record<GrammarLevel, string> = {
  A1: 'text-emerald-700 dark:text-emerald-400',
  A2: 'text-amber-700 dark:text-amber-400',
  B1: 'text-rose-700 dark:text-rose-400',
};

const LEVEL_BAR_FILL: Record<GrammarLevel, string> = {
  A1: 'bg-emerald-600 dark:bg-emerald-500',
  A2: 'bg-amber-500 dark:bg-amber-400',
  B1: 'bg-rose-600 dark:bg-rose-500',
};

function articleColorClass(article?: string): string {
  if (article === 'der') return 'text-blue-700 dark:text-blue-400';
  if (article === 'die') return 'text-rose-700 dark:text-rose-400';
  if (article === 'das') return 'text-emerald-700 dark:text-emerald-400';
  return 'text-slate-500 dark:text-slate-400';
}

function posLabel(pos: VocabPartOfSpeech, lang: AppLanguage): string {
  if (lang === 'de') {
    const map: Record<VocabPartOfSpeech, string> = {
      noun: 'Nomen',
      verb: 'Verb',
      adjective: 'Adjektiv',
      adverb: 'Adverb',
      phrase: 'Wendung',
      connector: 'Konnektor',
      preposition: 'Präposition',
      pronoun: 'Pronomen',
      numeral: 'Zahlwort',
    };
    return map[pos];
  }
  const map: Record<VocabPartOfSpeech, string> = {
    noun: 'Noun',
    verb: 'Verb',
    adjective: 'Adjective',
    adverb: 'Adverb',
    phrase: 'Phrase',
    connector: 'Connector',
    preposition: 'Preposition',
    pronoun: 'Pronoun',
    numeral: 'Numeral',
  };
  return map[pos];
}

function spokenWord(entry: VocabEntry): string {
  return entry.article ? `${entry.article} ${entry.de}` : entry.de;
}

type StatusFilter = 'ALL' | 'STUDIED' | 'REMAINING';

interface VocabLevelPanelProps {
  level: GrammarLevel;
  levelShortTitle: string;
  goalText: string;
  packs: VocabPack[];
  learnedSet: Set<string>;
  quizScores?: Record<string, GrammarQuizScore>;
  personalNotes?: Record<string, string>;
  candidate?: CandidateDetails;
  onCandidateChange?: (partial: Partial<CandidateDetails>) => void;
  statusFilter: StatusFilter;
  searchQuery: string;
  lang: AppLanguage;
  onOpenPack: (packId: string) => void;
  onStartExam: (pack: VocabPack) => void;
  onOpenSolutions: (pack: VocabPack) => void;
  onOpenEditor: (pack: VocabPack) => void;
  onDownloadExamPdf: (pack: VocabPack) => void;
  onDownloadAnswersPdf: (pack: VocabPack) => void;
  onOpenPreview: (pack: VocabPack) => void;
  onToggleLearned: (vocabId: string) => void;
  onPlayAudio: (id: string, text: string) => void;
  onExportLevelPdf: (packs: VocabPack[], label: string) => void;
  onResetFilters: () => void;
}

export const VocabLevelPanel: React.FC<VocabLevelPanelProps> = ({
  level,
  levelShortTitle,
  goalText,
  packs,
  learnedSet,
  quizScores = {},
  personalNotes = {},
  candidate,
  onCandidateChange,
  statusFilter,
  searchQuery,
  lang,
  onOpenPack,
  onStartExam,
  onOpenSolutions,
  onOpenEditor,
  onDownloadExamPdf,
  onDownloadAnswersPdf,
  onOpenPreview,
  onToggleLearned,
  onPlayAudio,
  onExportLevelPdf,
  onResetFilters,
}) => {
  const totalWords = useMemo(
    () => packs.reduce((sum, p) => sum + p.entries.length, 0),
    [packs]
  );
  const learnedCount = useMemo(
    () =>
      packs.reduce(
        (sum, p) => sum + p.entries.filter((e) => learnedSet.has(e.id)).length,
        0
      ),
    [packs, learnedSet]
  );
  const levelPct = totalWords > 0 ? Math.round((learnedCount / totalWords) * 100) : 0;

  const q = searchQuery.trim().toLowerCase();

  const filteredPacks = useMemo(() => {
    return packs.filter((pack) => {
      const packDone = pack.entries.every((e) => learnedSet.has(e.id));
      if (statusFilter === 'STUDIED' && !packDone) return false;
      if (statusFilter === 'REMAINING' && packDone) return false;
      if (!q) return true;
      if (
        pack.titleEn.toLowerCase().includes(q) ||
        pack.titleDe.toLowerCase().includes(q) ||
        pack.summaryEn.toLowerCase().includes(q) ||
        pack.summaryDe.toLowerCase().includes(q)
      ) {
        return true;
      }
      return pack.entries.some(
        (e) =>
          e.de.toLowerCase().includes(q) ||
          e.en.toLowerCase().includes(q) ||
          (e.plural && e.plural.toLowerCase().includes(q)) ||
          (e.verbForms && e.verbForms.toLowerCase().includes(q)) ||
          (e.regional && e.regional.toLowerCase().includes(q)) ||
          e.exampleDe.toLowerCase().includes(q)
      );
    });
  }, [packs, learnedSet, statusFilter, q]);

  const matchingWords = useMemo(() => {
    if (!q) return [];
    const results: Array<{ entry: VocabEntry; pack: VocabPack }> = [];
    packs.forEach((pack) => {
      pack.entries.forEach((entry) => {
        const isLearned = learnedSet.has(entry.id);
        if (statusFilter === 'STUDIED' && !isLearned) return;
        if (statusFilter === 'REMAINING' && isLearned) return;
        if (
          entry.de.toLowerCase().includes(q) ||
          entry.en.toLowerCase().includes(q) ||
          (entry.article && `${entry.article} ${entry.de}`.toLowerCase().includes(q)) ||
          (entry.plural && entry.plural.toLowerCase().includes(q)) ||
          (entry.verbForms && entry.verbForms.toLowerCase().includes(q)) ||
          (entry.regional && entry.regional.toLowerCase().includes(q))
        ) {
          results.push({ entry, pack });
        }
      });
    });
    return results;
  }, [packs, learnedSet, statusFilter, q]);

  return (
    <div className="w-full shrink-0 p-4 sm:p-6">
      {/* Level Goal & Progress Row */}
      <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <span className={LEVEL_ACCENT_TEXT[level]}>{level}</span>
            <span>
              {levelShortTitle} · {lang === 'de' ? 'Wortschatz' : 'Vocabulary'}
            </span>
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums">
              · {learnedCount}/{totalWords}{' '}
              {lang === 'de' ? 'Wörter gelernt' : 'words learned'} ({levelPct}%)
            </span>
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{goalText}</p>
        </div>

        <button
          type="button"
          onClick={() => onExportLevelPdf(packs, level)}
          className="inline-flex min-h-[38px] w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Download className="h-3.5 w-3.5" />
          <span>
            {lang === 'de' ? `${level} Wortschatz PDF` : `${level} Vocab PDF`}
          </span>
        </button>
      </div>

      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full transition-all duration-300 ${LEVEL_BAR_FILL[level]}`}
          style={{ width: `${levelPct}%` }}
        />
      </div>

      {candidate && onCandidateChange && (
        <CandidateDetailsForm
          candidate={candidate}
          onChange={onCandidateChange}
          lang={lang}
          level={level}
          compact
          defaultCollapsed
          className="mb-5"
        />
      )}

      {/* Direct Word Matches when searching */}
      {q && matchingWords.length > 0 && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <p className="mb-3 text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
            {matchingWords.length}{' '}
            {lang === 'de' ? 'passende Wörter gefunden' : 'matching words found'}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {matchingWords.slice(0, 12).map(({ entry, pack }) => {
              const isLearned = learnedSet.has(entry.id);
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {entry.article && (
                          <span className={`mr-1 ${articleColorClass(entry.article)}`}>
                            {entry.article}
                          </span>
                        )}
                        {entry.de}
                      </p>
                      {entry.frequencyRank && (
                        <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          #{entry.frequencyRank}
                        </span>
                      )}
                      {entry.ipa && (
                        <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                          /{entry.ipa}/
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                      {entry.en} · {pack.packNumber}
                    </p>
                    {(entry.verbForms || entry.regional) && (
                      <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {entry.verbForms && <span>{entry.verbForms}</span>}
                        {entry.verbForms && entry.regional && <span className="mx-1">·</span>}
                        {entry.regional && (
                          <span className="font-medium text-amber-700 dark:text-amber-400">
                            {entry.regional}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onPlayAudio(`vocab_${entry.id}`, spokenWord(entry))}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                      aria-label={lang === 'de' ? 'Anhören' : 'Listen'}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLearned(entry.id)}
                      className="rounded-md p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label={isLearned ? 'Unmark learned' : 'Mark learned'}
                    >
                      {isLearned ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pack Card Grid */}
      {filteredPacks.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {lang === 'de'
              ? `Keine ${level}-Wortschatz-Themen passen zu Ihrem Filter.`
              : `No ${level} vocabulary themes match your current filter.`}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-3 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {lang === 'de' ? 'Filter zurücksetzen' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPacks.map((pack) => {
            const doneCount = pack.entries.filter((e) => learnedSet.has(e.id)).length;
            const packPct =
              pack.entries.length > 0
                ? Math.round((doneCount / pack.entries.length) * 100)
                : 0;
            const isPackComplete = doneCount === pack.entries.length && pack.entries.length > 0;
            const previewWords = pack.entries
              .slice(0, 3)
              .map((e) => (e.article ? `${e.article} ${e.de}` : e.de))
              .join(' · ');

            return (
              <article
                key={pack.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <button
                  type="button"
                  onClick={() => onOpenPack(pack.id)}
                  className="flex flex-1 flex-col text-left"
                >
                  <div className="flex w-full items-center justify-between gap-2 text-[11px] font-medium tabular-nums">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <span className={`font-bold ${LEVEL_ACCENT_TEXT[pack.level]}`}>
                        {pack.level}.{pack.packNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {pack.entries.length} {lang === 'de' ? 'Wörter' : 'words'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {doneCount}/{pack.entries.length}
                      </span>
                    </div>
                    {isPackComplete ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                    )}
                  </div>

                  <h3 className="mt-2 text-base font-bold leading-snug text-slate-900 dark:text-white">
                    {lang === 'de' ? pack.titleDe : pack.titleEn}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'de' ? pack.titleEn : pack.titleDe}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {lang === 'de' ? pack.summaryDe : pack.summaryEn}
                  </p>
                  <p className="mt-2.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {previewWords}
                  </p>
                  {(quizScores[`vocab-${pack.id}`] || personalNotes[`vocab-${pack.id}`]) && (
                    <div className="mt-2 flex items-center gap-2 text-[11px] font-semibold tabular-nums">
                      {quizScores[`vocab-${pack.id}`] && (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          Exam {quizScores[`vocab-${pack.id}`].percentage}%
                        </span>
                      )}
                      {quizScores[`vocab-${pack.id}`] && personalNotes[`vocab-${pack.id}`] && (
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                      )}
                      {personalNotes[`vocab-${pack.id}`] && (
                        <span className="text-amber-700 dark:text-amber-400">
                          {lang === 'de' ? 'Eigene Notiz' : 'Note saved'}
                        </span>
                      )}
                    </div>
                  )}
                </button>

                <div className="mt-3.5">
                  <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${LEVEL_BAR_FILL[pack.level]}`}
                      style={{ width: `${packPct}%` }}
                    />
                  </div>
                  <GrammarActionToolbar
                    lang={lang}
                    variant="sidebar"
                    isStudied={isPackComplete}
                    hasPersonalNote={Boolean(personalNotes[`vocab-${pack.id}`])}
                    bookletTitle={lang === 'de' ? 'Wortliste & Lernkarten öffnen' : 'Open Word List & Flashcards'}
                    onPrimaryAction={() => onStartExam(pack)}
                    onSecondaryAction={() => onOpenSolutions(pack)}
                    onOpenEditor={() => onOpenEditor(pack)}
                    onDownloadNotesPdf={() => onDownloadExamPdf(pack)}
                    onDownloadQuizPdf={() => onDownloadAnswersPdf(pack)}
                    onOpenPreview={() => onOpenPreview(pack)}
                    onOpenBooklet={() => onOpenPack(pack.id)}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface VocabPackReaderProps {
  pack: VocabPack;
  prevPack: VocabPack | null;
  nextPack: VocabPack | null;
  learnedSet: Set<string>;
  personalNote?: string;
  quizScore?: GrammarQuizScore;
  lang: AppLanguage;
  onBack: () => void;
  onSwitchLevel: (lvl: GrammarLevel) => void;
  onOpenPack: (packId: string) => void;
  onStartExam: (pack: VocabPack) => void;
  onOpenSolutions: (pack: VocabPack) => void;
  onOpenEditor: (pack: VocabPack, tab?: 'QUESTIONS' | 'NOTES') => void;
  onDownloadExamPdf: (pack: VocabPack) => void;
  onDownloadAnswersPdf: (pack: VocabPack) => void;
  onOpenPreview: (pack: VocabPack) => void;
  onToggleLearned: (vocabId: string) => void;
  onMarkLearned: (vocabId: string) => void;
  onPlayAudio: (id: string, text: string) => void;
  onExportPackPdf: (pack: VocabPack) => void;
}

const LEVELS: GrammarLevel[] = ['A1', 'A2', 'B1'];

export const VocabPackReader: React.FC<VocabPackReaderProps> = ({
  pack,
  prevPack,
  nextPack,
  learnedSet,
  personalNote,
  quizScore,
  lang,
  onBack,
  onSwitchLevel,
  onOpenPack,
  onStartExam,
  onOpenSolutions,
  onOpenEditor,
  onDownloadExamPdf,
  onDownloadAnswersPdf,
  onOpenPreview,
  onToggleLearned,
  onMarkLearned,
  onPlayAudio,
  onExportPackPdf,
}) => {
  const [mode, setMode] = useState<'LIST' | 'FLASHCARDS'>('LIST');
  const [posFilter, setPosFilter] = useState<'ALL' | VocabPartOfSpeech>('ALL');
  const [sortMode, setSortMode] = useState<'DEFAULT' | 'FREQUENCY' | 'ALPHA'>('DEFAULT');
  const [cardOrder, setCardOrder] = useState<string[]>(() => pack.entries.map((e) => e.id));
  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setCardOrder(pack.entries.map((e) => e.id));
    setCardIdx(0);
    setIsFlipped(false);
    setPosFilter('ALL');
    setSortMode('DEFAULT');
  }, [pack.id, pack.entries]);

  const learnedCount = pack.entries.filter((e) => learnedSet.has(e.id)).length;
  const progressPct =
    pack.entries.length > 0 ? Math.round((learnedCount / pack.entries.length) * 100) : 0;

  const visibleEntries = useMemo(() => {
    const base =
      posFilter === 'ALL' ? pack.entries : pack.entries.filter((e) => e.pos === posFilter);
    if (sortMode === 'FREQUENCY') {
      return [...base].sort((a, b) => (a.frequencyRank ?? 99999) - (b.frequencyRank ?? 99999));
    }
    if (sortMode === 'ALPHA') {
      return [...base].sort((a, b) => a.de.localeCompare(b.de, 'de'));
    }
    return base;
  }, [pack.entries, posFilter, sortMode]);

  const availablePos = useMemo(() => {
    const set = new Set<VocabPartOfSpeech>();
    pack.entries.forEach((e) => set.add(e.pos));
    return Array.from(set);
  }, [pack.entries]);

  const orderedCards = useMemo(() => {
    const byId = new Map(pack.entries.map((e) => [e.id, e]));
    return cardOrder.map((id) => byId.get(id)).filter(Boolean) as VocabEntry[];
  }, [pack.entries, cardOrder]);

  const currentCard = orderedCards[cardIdx] || orderedCards[0];

  const handleShuffle = () => {
    const next = [...cardOrder];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setCardOrder(next);
    setCardIdx(0);
    setIsFlipped(false);
  };

  const handleNextCard = () => {
    setIsFlipped(false);
    setCardIdx((idx) => (idx + 1) % orderedCards.length);
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCardIdx((idx) => (idx - 1 + orderedCards.length) % orderedCards.length);
  };

  return (
    <article className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      {/* Back Bar + Quick Level Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-slate-700 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>
            {lang === 'de'
              ? `Zurück zu ${pack.level} Wortschatz`
              : `Back to ${pack.level} Vocabulary`}
          </span>
        </button>

        <div className="flex items-center gap-1 text-xs font-bold">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onSwitchLevel(lvl)}
              className={`rounded-md px-2.5 py-1 transition ${
                pack.level === lvl
                  ? `${LEVEL_ACCENT_TEXT[lvl]} bg-slate-100 dark:bg-slate-800`
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Pack Header */}
      <div className="border-b border-slate-200 p-5 sm:p-7 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          <span className={`font-bold ${LEVEL_ACCENT_TEXT[pack.level]}`}>
            {pack.level} · {lang === 'de' ? 'Wortschatz' : 'Vocabulary'} {pack.packNumber}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {learnedCount}/{pack.entries.length}{' '}
            {lang === 'de' ? 'gelernt' : 'learned'} ({progressPct}%)
          </span>
        </div>

        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white text-balance">
          {lang === 'de' ? pack.titleDe : pack.titleEn}
        </h1>
        <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          {lang === 'de' ? pack.titleEn : pack.titleDe}
        </p>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {lang === 'de' ? pack.summaryDe : pack.summaryEn}
        </p>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full transition-all duration-300 ${LEVEL_BAR_FILL[pack.level]}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* 2-Row Action Toolbar matching screenshot */}
        <GrammarActionToolbar
          lang={lang}
          variant="topic"
          isStudied={learnedCount === pack.entries.length && pack.entries.length > 0}
          hasPersonalNote={Boolean(personalNote)}
          bookletTitle={lang === 'de' ? 'Wortliste / Lernkarten' : 'Word List / Flashcards'}
          className="mt-4"
          onPrimaryAction={() => onStartExam(pack)}
          onSecondaryAction={() => onOpenSolutions(pack)}
          onOpenEditor={() => onOpenEditor(pack, 'QUESTIONS')}
          onDownloadNotesPdf={() => onDownloadExamPdf(pack)}
          onDownloadQuizPdf={() => onDownloadAnswersPdf(pack)}
          onOpenPreview={() => onOpenPreview(pack)}
          onOpenBooklet={() => setMode((m) => (m === 'LIST' ? 'FLASHCARDS' : 'LIST'))}
        />

        {(quizScore || personalNote) && (
          <div className="mt-4 space-y-2.5">
            {quizScore && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {lang === 'de'
                  ? `Bestes Prüfungsergebnis: ${quizScore.correct}/${quizScore.total} (${quizScore.percentage}%)`
                  : `Best exam score: ${quizScore.correct}/${quizScore.total} (${quizScore.percentage}%)`}
              </p>
            )}
            {personalNote && (
              <div className="rounded-xl border border-amber-300/80 bg-amber-50/70 px-4 py-3 text-xs dark:border-amber-800/70 dark:bg-amber-950/30">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300">
                    <FileEdit className="h-3.5 w-3.5" />
                    <span>{lang === 'de' ? 'Meine Wortschatz-Notiz' : 'My Vocabulary Note'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenEditor(pack, 'NOTES')}
                    className="font-semibold text-amber-800 hover:underline dark:text-amber-300"
                  >
                    {lang === 'de' ? 'Bearbeiten' : 'Edit'}
                  </button>
                </div>
                <p className="mt-1 whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
                  {personalNote}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Mode Toggle & PDF */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setMode('LIST')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                mode === 'LIST'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>{lang === 'de' ? 'Wortliste' : 'Word List'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('FLASHCARDS')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                mode === 'FLASHCARDS'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{lang === 'de' ? 'Lernkarten' : 'Flashcards'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onExportPackPdf(pack)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{lang === 'de' ? 'Vokabelliste PDF' : 'Export Vocab PDF'}</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-7">
        {mode === 'LIST' ? (
          <div className="space-y-4">
            {/* Gender Legend + POS Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPosFilter('ALL')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    posFilter === 'ALL'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {lang === 'de' ? 'Alle' : 'All'} ({pack.entries.length})
                </button>
                {availablePos.map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setPosFilter(pos)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      posFilter === pos
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {posLabel(pos, lang)}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="text-blue-700 dark:text-blue-400">der (m)</span>
                  <span className="text-rose-700 dark:text-rose-400">die (f)</span>
                  <span className="text-emerald-700 dark:text-emerald-400">das (n)</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold">
                  {(
                    [
                      { id: 'DEFAULT', en: 'Default', de: 'Standard' },
                      { id: 'FREQUENCY', en: 'Frequency', de: 'Häufigkeit' },
                      { id: 'ALPHA', en: 'A–Z', de: 'A–Z' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortMode(opt.id)}
                      className={`rounded-md px-2 py-0.5 transition-colors ${
                        sortMode === opt.id
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {lang === 'de' ? opt.de : opt.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Word Cards */}
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/50">
              {visibleEntries.map((entry) => {
                const isLearned = learnedSet.has(entry.id);
                return (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-base font-extrabold text-slate-900 dark:text-white">
                          {entry.article && (
                            <span className={`mr-1.5 ${articleColorClass(entry.article)}`}>
                              {entry.article}
                            </span>
                          )}
                          {entry.de}
                        </span>
                        {entry.ipa && (
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                            /{entry.ipa}/
                          </span>
                        )}
                        {entry.frequencyRank && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            #{entry.frequencyRank}
                          </span>
                        )}
                        {entry.plural && (
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            pl. {entry.plural}
                          </span>
                        )}
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                          · {posLabel(entry.pos, lang)}
                        </span>
                      </div>

                      {entry.verbForms && (
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {entry.verbForms}
                        </p>
                      )}

                      <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {entry.en}
                      </p>

                      {entry.regional && (
                        <p className="mt-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                          {entry.regional}
                        </p>
                      )}

                      <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                            {entry.exampleDe}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              onPlayAudio(`vocab_ex_${entry.id}`, entry.exampleDe)
                            }
                            className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
                            aria-label={lang === 'de' ? 'Beispiel anhören' : 'Listen to example'}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs italic text-slate-500 dark:text-slate-400">
                          {entry.exampleEn}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                      <button
                        type="button"
                        onClick={() => onPlayAudio(`vocab_${entry.id}`, spokenWord(entry))}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{lang === 'de' ? 'Anhören' : 'Audio'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleLearned(entry.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                          isLearned
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {isLearned ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Circle className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {isLearned
                            ? lang === 'de'
                              ? 'Gelernt'
                              : 'Learned'
                            : lang === 'de'
                            ? 'Merken'
                            : 'Mark Learned'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : currentCard ? (
          /* Interactive Flashcard Mode */
          <div className="mx-auto max-w-xl space-y-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              <span>
                {lang === 'de' ? 'Karte' : 'Card'} {cardIdx + 1} / {orderedCards.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>{lang === 'de' ? 'Mischen' : 'Shuffle'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardOrder(pack.entries.map((e) => e.id));
                    setCardIdx(0);
                    setIsFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{lang === 'de' ? 'Neu' : 'Reset'}</span>
                </button>
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setIsFlipped((f) => !f);
                } else if (e.key === 'ArrowRight') {
                  handleNextCard();
                } else if (e.key === 'ArrowLeft') {
                  handlePrevCard();
                }
              }}
              className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center shadow-xs transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950"
            >
              {!isFlipped ? (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {posLabel(currentCard.pos, lang)}
                    {currentCard.frequencyRank ? ` · #${currentCard.frequencyRank}` : ''}
                  </p>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                    {currentCard.article && (
                      <span className={`mr-2 ${articleColorClass(currentCard.article)}`}>
                        {currentCard.article}
                      </span>
                    )}
                    {currentCard.de}
                  </p>
                  {currentCard.ipa && (
                    <p className="mt-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      /{currentCard.ipa}/
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayAudio(`fc_${currentCard.id}`, spokenWord(currentCard));
                    }}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{lang === 'de' ? 'Aussprache' : 'Pronounce'}</span>
                  </button>
                  <p className="mt-6 text-xs text-slate-400 dark:text-slate-500">
                    {lang === 'de'
                      ? 'Tippen zum Umdrehen (Bedeutung & Beispiel)'
                      : 'Tap card to reveal meaning & example'}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                    {currentCard.en}
                  </p>
                  {currentCard.plural && (
                    <p className="mt-1.5 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Plural: {currentCard.plural}
                    </p>
                  )}
                  {currentCard.verbForms && (
                    <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {currentCard.verbForms}
                    </p>
                  )}
                  {currentCard.regional && (
                    <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                      {currentCard.regional}
                    </p>
                  )}
                  <div className="mt-5 w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 text-left dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {currentCard.exampleDe}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayAudio(`fc_ex_${currentCard.id}`, currentCard.exampleDe);
                        }}
                        className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800"
                        aria-label="Play example sentence"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400">
                      {currentCard.exampleEn}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevCard}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{lang === 'de' ? 'Zurück' : 'Previous'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onMarkLearned(currentCard.id);
                  handleNextCard();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{lang === 'de' ? 'Kann ich! Weiter' : 'Got It · Next'}</span>
              </button>

              <button
                type="button"
                onClick={handleNextCard}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>{lang === 'de' ? 'Weiter' : 'Next'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Footer Prev/Next Pack Nav */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
        {prevPack ? (
          <button
            type="button"
            onClick={() => onOpenPack(prevPack.id)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {prevPack.level}.{prevPack.packNumber}{' '}
              {lang === 'de' ? prevPack.titleDe : prevPack.titleEn}
            </span>
          </button>
        ) : (
          <span />
        )}
        {nextPack ? (
          <button
            type="button"
            onClick={() => onOpenPack(nextPack.id)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          >
            <span>
              {nextPack.level}.{nextPack.packNumber}{' '}
              {lang === 'de' ? nextPack.titleDe : nextPack.titleEn}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <span />
        )}
      </div>
    </article>
  );
};
