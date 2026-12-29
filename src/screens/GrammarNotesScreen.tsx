import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  Download,
  FileEdit,
  HelpCircle,
  Languages,
  Lightbulb,
  Moon,
  Printer,
  Search,
  Sun,
  Table2,
  Target,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { CandidateDetailsForm } from '../components/CandidateDetailsForm';
import {
  ExamWorkspaceMode,
  GrammarExamWorkspace,
} from '../components/GrammarExamWorkspace';
import { GrammarActionToolbar } from '../components/GrammarActionToolbar';
import { VocabLevelPanel, VocabPackReader } from '../components/VocabularySection';
import { useGrammar } from '../context/GrammarContext';
import { ALL_GRAMMAR_TOPICS, GRAMMAR_LEVELS, GRAMMAR_TOPICS_BY_LEVEL } from '../data/grammar';
import { ALL_VOCAB_PACKS, VOCAB_PACKS_BY_LEVEL } from '../data/vocabulary';
import { getVocabExamTopic } from '../data/vocabulary/vocabExams';
import {
  exportGrammarExamPdf,
  exportGrammarPdf,
  exportVocabularyPdf,
  GrammarPdfResult,
} from '../services/grammarPdfGenerator';
import {
  GrammarLevel,
  GrammarPdfScope,
  GrammarSubtopic,
  GrammarTopic,
} from '../types/grammar';
import { VocabPack } from '../types/vocabulary';

const LEVELS: GrammarLevel[] = ['A1', 'A2', 'B1'];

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

const LEVEL_TAB_LINE: Record<GrammarLevel, string> = {
  A1: 'bg-emerald-600 dark:bg-emerald-400',
  A2: 'bg-amber-500 dark:bg-amber-400',
  B1: 'bg-rose-600 dark:bg-rose-400',
};

type StatusFilter = 'ALL' | 'STUDIED' | 'REMAINING';

interface EditorTarget {
  key: string;
  label: string;
  subtitle: string;
}

interface PreviewTarget {
  topic: GrammarTopic;
  subtopic?: GrammarSubtopic;
}

export const GrammarNotesScreen: React.FC = () => {
  const {
    activeLevel,
    setActiveLevel,
    studySection,
    setStudySection,
    activeTopicId,
    setActiveTopicId,
    activeVocabPackId,
    setActiveVocabPackId,
    readerTab,
    setReaderTab,
    openTopic,
    settings,
    setLanguage,
    updateSettings,
    progress,
    toggleTopicStudied,
    toggleSubtopicStudied,
    toggleVocabLearned,
    markVocabLearned,
    candidateDetails,
    updateCandidateDetails,
    examSubmissions,
    getExamQuestions,
    savePersonalNote,
    deletePersonalNote,
    playAudio,
  } = useGrammar();

  const lang = settings.appLanguage;
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [pdfBanner, setPdfBanner] = useState<GrammarPdfResult | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [editorTarget, setEditorTarget] = useState<EditorTarget | null>(null);
  const [editorDraft, setEditorDraft] = useState('');
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget | null>(null);
  const [examWorkspace, setExamWorkspace] = useState<{
    topic: GrammarTopic;
    mode: ExamWorkspaceMode;
    editorTab?: 'QUESTIONS' | 'NOTES';
    noteKey?: string;
    noteLabel?: string;
  } | null>(null);

  // Swipe gesture state for A1 / A2 / B1 horizontal carousel
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number; locked: 'x' | 'y' | null } | null>(null);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const activeLevelIdx = Math.max(0, LEVELS.indexOf(activeLevel));

  const studiedSet = useMemo(() => new Set(progress.studiedTopicIds), [progress.studiedTopicIds]);
  const studiedSubSet = useMemo(
    () => new Set(progress.studiedSubtopicIds),
    [progress.studiedSubtopicIds]
  );
  const learnedVocabSet = useMemo(
    () => new Set(progress.learnedVocabIds || []),
    [progress.learnedVocabIds]
  );

  const totalTopics = ALL_GRAMMAR_TOPICS.length;
  const studiedCount = progress.studiedTopicIds.length;
  const overallPct = totalTopics > 0 ? Math.round((studiedCount / totalTopics) * 100) : 0;
  const notesCount = Object.keys(progress.personalNotes).length;

  const totalVocabWords = useMemo(
    () => ALL_VOCAB_PACKS.reduce((sum, p) => sum + p.entries.length, 0),
    []
  );
  const learnedVocabCount = useMemo(
    () =>
      ALL_VOCAB_PACKS.reduce(
        (sum, p) => sum + p.entries.filter((e) => learnedVocabSet.has(e.id)).length,
        0
      ),
    [learnedVocabSet]
  );
  const vocabOverallPct =
    totalVocabWords > 0 ? Math.round((learnedVocabCount / totalVocabWords) * 100) : 0;

  const avgQuizScore = useMemo(() => {
    const scores = Object.values(progress.quizScores);
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((acc, s) => acc + s.percentage, 0) / scores.length);
  }, [progress.quizScores]);

  const levelStats = useMemo(() => {
    return GRAMMAR_LEVELS.map((lvl) => {
      const topics = GRAMMAR_TOPICS_BY_LEVEL[lvl.level];
      const done = topics.filter((t) => studiedSet.has(t.id)).length;
      const pct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;
      const vocabPacks = VOCAB_PACKS_BY_LEVEL[lvl.level];
      const vocabTotal = vocabPacks.reduce((s, p) => s + p.entries.length, 0);
      const vocabDone = vocabPacks.reduce(
        (s, p) => s + p.entries.filter((e) => learnedVocabSet.has(e.id)).length,
        0
      );
      return { ...lvl, topics, done, pct, vocabPacks, vocabTotal, vocabDone };
    });
  }, [studiedSet, learnedVocabSet]);

  const activeTopic: GrammarTopic | null = useMemo(() => {
    if (!activeTopicId) return null;
    return ALL_GRAMMAR_TOPICS.find((t) => t.id === activeTopicId) || null;
  }, [activeTopicId]);

  const activeVocabPack: VocabPack | null = useMemo(() => {
    if (!activeVocabPackId) return null;
    return ALL_VOCAB_PACKS.find((p) => p.id === activeVocabPackId) || null;
  }, [activeVocabPackId]);

  const activeVocabPackIdx = activeVocabPack
    ? ALL_VOCAB_PACKS.findIndex((p) => p.id === activeVocabPack.id)
    : -1;
  const prevVocabPack = activeVocabPackIdx > 0 ? ALL_VOCAB_PACKS[activeVocabPackIdx - 1] : null;
  const nextVocabPack =
    activeVocabPackIdx >= 0 && activeVocabPackIdx < ALL_VOCAB_PACKS.length - 1
      ? ALL_VOCAB_PACKS[activeVocabPackIdx + 1]
      : null;

  const activeIndex = activeTopic
    ? ALL_GRAMMAR_TOPICS.findIndex((t) => t.id === activeTopic.id)
    : -1;
  const prevTopic = activeIndex > 0 ? ALL_GRAMMAR_TOPICS[activeIndex - 1] : null;
  const nextTopic =
    activeIndex >= 0 && activeIndex < ALL_GRAMMAR_TOPICS.length - 1
      ? ALL_GRAMMAR_TOPICS[activeIndex + 1]
      : null;

  const filterTopics = (topics: GrammarTopic[]): GrammarTopic[] => {
    const q = searchQuery.trim().toLowerCase();
    return topics.filter((topic) => {
      const isStudied = studiedSet.has(topic.id);
      if (statusFilter === 'STUDIED' && !isStudied) return false;
      if (statusFilter === 'REMAINING' && isStudied) return false;
      if (!q) return true;

      const code = `${topic.level} ${topic.topicNumber}`.toLowerCase();
      const dottedCode = `${topic.level}.${topic.topicNumber}`.toLowerCase();
      if (
        code.includes(q) ||
        dottedCode.includes(q) ||
        topic.titleEn.toLowerCase().includes(q) ||
        topic.titleDe.toLowerCase().includes(q) ||
        topic.summaryEn.toLowerCase().includes(q) ||
        topic.summaryDe.toLowerCase().includes(q)
      ) {
        return true;
      }

      return topic.subtopics.some(
        (s) =>
          s.number.toLowerCase().includes(q) ||
          s.titleEn.toLowerCase().includes(q) ||
          s.titleDe.toLowerCase().includes(q) ||
          s.explanationEn.toLowerCase().includes(q) ||
          s.explanationDe.toLowerCase().includes(q) ||
          `${topic.level} ${s.number}`.toLowerCase().includes(q)
      );
    });
  };

  const handleExportPdf = (
    scope: GrammarPdfScope,
    topic?: GrammarTopic,
    subtopic?: GrammarSubtopic
  ) => {
    setPdfError(null);
    try {
      const result = exportGrammarPdf(scope, lang, topic, subtopic, progress.personalNotes);
      setPdfBanner(result);
    } catch (err) {
      console.error('Grammar PDF export failed', err);
      setPdfError(
        lang === 'de'
          ? 'PDF-Export fehlgeschlagen. Bitte versuchen Sie es erneut.'
          : 'Failed to export the grammar PDF handout. Please try again.'
      );
    }
  };

  const handleExportVocabPdf = (packs: VocabPack[], levelLabel: string, slug?: string) => {
    setPdfError(null);
    try {
      const result = exportVocabularyPdf(packs, levelLabel, lang, slug);
      setPdfBanner(result);
    } catch (err) {
      console.error('Vocabulary PDF export failed', err);
      setPdfError(
        lang === 'de'
          ? 'Vokabel-PDF konnte nicht erstellt werden. Bitte versuchen Sie es erneut.'
          : 'Failed to export the vocabulary PDF sheet. Please try again.'
      );
    }
  };

  const handleExportExamPdf = (topic: GrammarTopic, mode: 'EXAM' | 'ANSWERS') => {
    setPdfError(null);
    try {
      const qs = getExamQuestions(topic);
      const submission = examSubmissions[topic.id];
      const result = exportGrammarExamPdf(
        topic,
        qs,
        lang,
        mode,
        candidateDetails,
        submission
      );
      setPdfBanner(result);
    } catch (err) {
      console.error('Exam PDF export failed', err);
      setPdfError(
        lang === 'de'
          ? 'Prüfungs-PDF konnte nicht erstellt werden. Bitte versuchen Sie es erneut.'
          : 'Failed to export the exam PDF. Please try again.'
      );
    }
  };

  const handleOpenNoteEditor = (target: EditorTarget) => {
    setEditorTarget(target);
    setEditorDraft(progress.personalNotes[target.key] || '');
  };

  const handleSaveNote = () => {
    if (!editorTarget) return;
    savePersonalNote(editorTarget.key, editorDraft);
    setEditorTarget(null);
  };

  const handleDeleteNote = () => {
    if (!editorTarget) return;
    deletePersonalNote(editorTarget.key);
    setEditorDraft('');
    setEditorTarget(null);
  };

  // Pointer/Touch swipe handlers for the A1 | A2 | B1 carousel
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    swipeStartRef.current = { x: t.clientX, y: t.clientY, locked: null };
    setIsDragging(false);
    setDragOffsetPx(0);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    const t = e.touches[0];
    if (!start || !t) return;

    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;

    if (!start.locked) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        start.locked = 'x';
        setIsDragging(true);
      } else if (Math.abs(dy) > 10) {
        start.locked = 'y';
      }
    }

    if (start.locked === 'x') {
      // Soft edge resistance when swiping past A1 or B1
      const atStartEdge = activeLevelIdx === 0 && dx > 0;
      const atEndEdge = activeLevelIdx === LEVELS.length - 1 && dx < 0;
      setDragOffsetPx(atStartEdge || atEndEdge ? dx * 0.28 : dx);
    }
  };

  const finishSwipe = () => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.locked !== 'x') {
      setIsDragging(false);
      setDragOffsetPx(0);
      return;
    }

    const containerW = carouselRef.current?.offsetWidth || 360;
    const threshold = Math.min(72, Math.max(48, containerW * 0.18));

    if (dragOffsetPx <= -threshold && activeLevelIdx < LEVELS.length - 1) {
      setActiveLevel(LEVELS[activeLevelIdx + 1]);
    } else if (dragOffsetPx >= threshold && activeLevelIdx > 0) {
      setActiveLevel(LEVELS[activeLevelIdx - 1]);
    }

    setIsDragging(false);
    setDragOffsetPx(0);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveLevel(LEVELS[(activeLevelIdx + 1) % LEVELS.length]);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveLevel(LEVELS[(activeLevelIdx - 1 + LEVELS.length) % LEVELS.length]);
    }
  };

  const isDark =
    settings.themeMode === 'dark' ||
    (settings.themeMode === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const levelShortTitle = (lvl: GrammarLevel) => {
    if (lang === 'de') {
      if (lvl === 'A1') return 'Grundlagen';
      if (lvl === 'A2') return 'Aufbaustufe';
      return 'Mittelstufe';
    }
    if (lvl === 'A1') return 'Foundation';
    if (lvl === 'A2') return 'Elementary';
    return 'Intermediate';
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:pb-14">
      <AppHeader
        onPdfExported={(res) => {
          setPdfError(null);
          setPdfBanner(res);
        }}
        onPdfError={(msg) => setPdfError(msg)}
      />

      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        {/* PDF Feedback Banners */}
        {pdfBanner && (
          <div
            aria-live="polite"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs dark:border-emerald-800 dark:bg-emerald-950/40"
          >
            <div className="flex flex-wrap items-center gap-2 text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="font-bold">{pdfBanner.fileName}</span>
              <span className="font-mono text-[11px] opacity-80 tabular-nums">
                {pdfBanner.pageCount} {lang === 'de' ? 'Seiten' : 'pages'} ·{' '}
                {pdfBanner.fileSizeFormatted}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPdfBanner(null)}
              className="rounded p-1 text-slate-500 hover:bg-emerald-100 dark:text-slate-300 dark:hover:bg-emerald-900/50"
              aria-label={lang === 'de' ? 'Schließen' : 'Close'}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {pdfError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{pdfError}</span>
            </div>
            <button
              type="button"
              onClick={() => setPdfError(null)}
              className="rounded p-1 hover:bg-rose-100 dark:hover:bg-rose-900/50"
              aria-label={lang === 'de' ? 'Schließen' : 'Close'}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* VIEW 1: MAIN SWIPEABLE A1 / A2 / B1 WORKSPACE */}
        {activeVocabPack ? (
          <VocabPackReader
            pack={activeVocabPack}
            prevPack={prevVocabPack}
            nextPack={nextVocabPack}
            learnedSet={learnedVocabSet}
            personalNote={progress.personalNotes[`vocab-${activeVocabPack.id}`]}
            quizScore={progress.quizScores[`vocab-${activeVocabPack.id}`]}
            lang={lang}
            onBack={() => {
              setActiveLevel(activeVocabPack.level);
              setActiveVocabPackId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSwitchLevel={(lvl) => {
              setActiveLevel(lvl);
              setActiveVocabPackId(null);
              setStudySection('VOCABULARY');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPack={(packId) => {
              setActiveVocabPackId(packId);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartExam={(pack) =>
              setExamWorkspace({ topic: getVocabExamTopic(pack), mode: 'EXAM' })
            }
            onOpenSolutions={(pack) =>
              setExamWorkspace({ topic: getVocabExamTopic(pack), mode: 'SOLUTIONS' })
            }
            onOpenEditor={(pack, tab = 'QUESTIONS') =>
              setExamWorkspace({
                topic: getVocabExamTopic(pack),
                mode: 'EDITOR',
                editorTab: tab,
                noteKey: `vocab-${pack.id}`,
                noteLabel: `${pack.level} · ${lang === 'de' ? pack.titleDe : pack.titleEn}`,
              })
            }
            onDownloadExamPdf={(pack) =>
              handleExportExamPdf(getVocabExamTopic(pack), 'EXAM')
            }
            onDownloadAnswersPdf={(pack) =>
              handleExportExamPdf(getVocabExamTopic(pack), 'ANSWERS')
            }
            onOpenPreview={(pack) =>
              setExamWorkspace({ topic: getVocabExamTopic(pack), mode: 'PREVIEW' })
            }
            onToggleLearned={toggleVocabLearned}
            onMarkLearned={markVocabLearned}
            onPlayAudio={playAudio}
            onExportPackPdf={(pack) =>
              handleExportVocabPdf([pack], `${pack.level}.${pack.packNumber}`, `${pack.level}_${pack.packNumber}_${pack.titleEn}`)
            }
          />
        ) : !activeTopic ? (
          <>
            {/* Editorial Overview Hero */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {lang === 'de'
                      ? `CEFR A1 – B1 · ${totalTopics} Grammatikthemen · ${totalVocabWords} Vokabeln · Audio & PDF`
                      : `CEFR A1 – B1 · ${totalTopics} Grammar Topics · ${totalVocabWords} Vocabulary Words · Audio & PDF`}
                  </p>
                  <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white text-balance">
                    German Language Grammar
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {lang === 'de'
                      ? 'Wischen Sie zwischen den Stufen A1, A2 und B1 und wechseln Sie jederzeit zwischen Grammatik und Wortschatz (mit Audio, Lernkarten und druckbaren PDFs).'
                      : 'Swipe between A1, A2, and B1 levels and switch anytime between Grammar notes and thematic Vocabulary packs with audio, flashcards, and printable PDFs.'}
                  </p>
                </div>

                {/* Inline Quick Workspace Controls (EN/DE + Light/Dark) + Mastery Figures */}
                <div className="flex flex-col gap-4 sm:items-end">
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 text-xs font-bold dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => setLanguage('en')}
                        className={`min-h-[34px] rounded-md px-3 py-1 transition whitespace-nowrap ${
                          lang === 'en'
                            ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-950 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        onClick={() => setLanguage('de')}
                        className={`min-h-[34px] rounded-md px-3 py-1 transition whitespace-nowrap ${
                          lang === 'de'
                            ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-950 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        DE
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateSettings({ themeMode: isDark ? 'day' : 'dark' })}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      aria-label={
                        isDark
                          ? lang === 'de'
                            ? 'Helles Design aktivieren'
                            : 'Switch to light mode'
                          : lang === 'de'
                          ? 'Dunkles Design aktivieren'
                          : 'Switch to dark mode'
                      }
                      title={isDark ? 'Light mode' : 'Dark mode'}
                    >
                      {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-5 tabular-nums">
                    {studySection === 'VOCABULARY' ? (
                      <>
                        <div>
                          <p className="text-xl font-bold text-slate-900 dark:text-white">
                            {learnedVocabCount}/{totalVocabWords}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {lang === 'de' ? 'Wörter gelernt' : 'Words learned'}
                          </p>
                        </div>
                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                        <div>
                          <p
                            className="text-xl font-bold"
                            style={{ color: 'var(--accent-text)' }}
                          >
                            {vocabOverallPct}%
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {lang === 'de' ? 'Wortschatz' : 'Vocab mastery'}
                          </p>
                        </div>
                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                        <div>
                          <p className="text-xl font-bold text-slate-900 dark:text-white">
                            {ALL_VOCAB_PACKS.length}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {lang === 'de' ? 'Themenpakete' : 'Vocab packs'}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-xl font-bold text-slate-900 dark:text-white">
                            {studiedCount}/{totalTopics}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {lang === 'de' ? 'Gelernt' : 'Studied'}
                          </p>
                        </div>
                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                        <div>
                          <p
                            className="text-xl font-bold"
                            style={{ color: 'var(--accent-text)' }}
                          >
                            {overallPct}%
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {lang === 'de' ? 'Fortschritt' : 'Mastery'}
                          </p>
                        </div>
                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                        <div>
                          <p className="text-xl font-bold text-slate-900 dark:text-white">
                            {avgQuizScore !== null ? `${avgQuizScore}%` : `${notesCount}`}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {avgQuizScore !== null
                              ? lang === 'de'
                                ? 'Quiz-Schnitt'
                                : 'Quiz avg'
                              : lang === 'de'
                              ? 'Notizen'
                              : 'Notes'}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* SWIPEABLE A1 | A2 | B1 TAB BAR */}
            <section className="mt-5">
              <div className="flex items-center justify-between gap-2 pb-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {lang === 'de'
                    ? 'Stufe wählen oder horizontal wischen'
                    : 'Select a level or swipe left / right'}
                </p>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={activeLevelIdx === 0}
                    onClick={() => setActiveLevel(LEVELS[activeLevelIdx - 1])}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-35 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    aria-label={lang === 'de' ? 'Vorherige Stufe' : 'Previous level'}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={activeLevelIdx === LEVELS.length - 1}
                    onClick={() => setActiveLevel(LEVELS[activeLevelIdx + 1])}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-35 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    aria-label={lang === 'de' ? 'Nächste Stufe' : 'Next level'}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Tab Header Strip with Sliding Animated Indicator */}
              <div
                role="tablist"
                aria-label={lang === 'de' ? 'Grammatikstufen A1, A2, B1' : 'Grammar levels A1, A2, B1'}
                onKeyDown={handleTabKeyDown}
                className="relative grid grid-cols-3 rounded-t-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                {levelStats.map((stat) => {
                  const isActive = activeLevel === stat.level;
                  return (
                    <button
                      key={stat.level}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActiveLevel(stat.level)}
                      className={`relative flex min-h-[58px] flex-col items-center justify-center px-2 py-2.5 text-center transition sm:flex-row sm:gap-2.5 sm:px-4 ${
                        isActive
                          ? 'bg-slate-50/80 dark:bg-slate-800/60'
                          : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <span
                        className={`text-base font-extrabold tracking-tight sm:text-lg ${
                          isActive
                            ? LEVEL_ACCENT_TEXT[stat.level]
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {stat.level}
                      </span>
                      <span
                        className={`text-[11px] font-semibold whitespace-nowrap sm:text-xs ${
                          isActive
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {levelShortTitle(stat.level)}
                      </span>
                      <span className="hidden text-[11px] font-medium text-slate-400 tabular-nums md:inline">
                        ·{' '}
                        {studySection === 'VOCABULARY'
                          ? `${stat.vocabDone}/${stat.vocabTotal}`
                          : `${stat.done}/${stat.topics.length}`}
                      </span>
                    </button>
                  );
                })}

                {/* Sliding bottom indicator bar */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-0 left-0 h-[3px] w-1/3 rounded-full transition-transform duration-300 ease-out ${LEVEL_TAB_LINE[activeLevel]}`}
                  style={{
                    transform: `translateX(${activeLevelIdx * 100}%)`,
                  }}
                />
              </div>

              {/* GRAMMAR | VOCABULARY SECTION SWITCHER */}
              <div className="flex flex-col gap-3 border-x border-b border-slate-200 bg-white px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
                <div
                  role="tablist"
                  aria-label={lang === 'de' ? 'Bereich wählen' : 'Switch section'}
                  className="inline-flex w-full items-center rounded-xl bg-slate-100 p-1 sm:w-auto dark:bg-slate-800"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={studySection === 'GRAMMAR'}
                    onClick={() => setStudySection('GRAMMAR')}
                    className={`flex flex-1 min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition whitespace-nowrap sm:flex-initial ${
                      studySection === 'GRAMMAR'
                        ? 'btn-accent-primary shadow-xs'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span>{lang === 'de' ? 'Grammatik' : 'Grammar'}</span>
                    <span className="text-[11px] font-semibold opacity-80 tabular-nums">
                      ({GRAMMAR_TOPICS_BY_LEVEL[activeLevel].length})
                    </span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={studySection === 'VOCABULARY'}
                    onClick={() => setStudySection('VOCABULARY')}
                    className={`flex flex-1 min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition whitespace-nowrap sm:flex-initial ${
                      studySection === 'VOCABULARY'
                        ? 'btn-accent-primary shadow-xs'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    <Languages className="h-3.5 w-3.5 shrink-0" />
                    <span>{lang === 'de' ? 'Wortschatz' : 'Vocabulary'}</span>
                    <span className="text-[11px] font-semibold opacity-80 tabular-nums">
                      (
                      {VOCAB_PACKS_BY_LEVEL[activeLevel].reduce(
                        (sum, p) => sum + p.entries.length,
                        0
                      )}
                      )
                    </span>
                  </button>
                </div>

                <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                  {studySection === 'VOCABULARY'
                    ? lang === 'de'
                      ? `${activeLevel} Wortschatz: Themenpakete, Audio & Lernkarten`
                      : `${activeLevel} Vocabulary: thematic packs, audio & flashcards`
                    : lang === 'de'
                    ? `${activeLevel} Grammatik: Regeln, Tabellen, Quizze & PDFs`
                    : `${activeLevel} Grammar: rules, tables, quizzes & PDFs`}
                </p>
              </div>

              {/* Search & Status Filter Strip (shared across swipeable tabs) */}
              <div className="flex flex-col gap-3 border-x border-b border-slate-200 bg-slate-50/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/70">
                <div className="inline-flex w-fit items-center rounded-lg bg-slate-200/70 p-0.5 dark:bg-slate-800">
                  {(
                    [
                      {
                        id: 'ALL',
                        en: 'All',
                        de: 'Alle',
                      },
                      {
                        id: 'STUDIED',
                        en: studySection === 'VOCABULARY' ? 'Learned' : 'Studied',
                        de: 'Gelernt',
                      },
                      {
                        id: 'REMAINING',
                        en: 'Remaining',
                        de: 'Offen',
                      },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatusFilter(st.id)}
                      className={`min-h-[32px] whitespace-nowrap rounded-md px-3 py-1 text-xs font-semibold transition ${
                        statusFilter === st.id
                          ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-950 dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {lang === 'de' ? st.de : st.en}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      studySection === 'VOCABULARY'
                        ? lang === 'de'
                          ? `In ${activeLevel} Wortschatz suchen...`
                          : `Search ${activeLevel} German or English words...`
                        : lang === 'de'
                        ? `In ${activeLevel} suchen (Regel, Thema...)`
                        : `Search ${activeLevel} topics or rules...`
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-8 text-xs text-slate-900 focus:border-blue-600 focus:outline-hidden dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      aria-label={lang === 'de' ? 'Suche leeren' : 'Clear search'}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Swipeable Carousel Viewport */}
              <div
                ref={carouselRef}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={finishSwipe}
                onTouchCancel={finishSwipe}
                className="overflow-hidden rounded-b-2xl border-x border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50"
                style={{ touchAction: 'pan-y' }}
              >
                <div
                  className={`flex ${isDragging ? '' : 'transition-transform duration-300 ease-out'}`}
                  style={{
                    transform: `translate3d(calc(-${activeLevelIdx * 100}% + ${dragOffsetPx}px), 0, 0)`,
                  }}
                >
                  {levelStats.map((stat) => {
                    if (studySection === 'VOCABULARY') {
                      return (
                        <VocabLevelPanel
                          key={stat.level}
                          level={stat.level}
                          levelShortTitle={levelShortTitle(stat.level)}
                          goalText={lang === 'de' ? stat.goalDe : stat.goalEn}
                          packs={stat.vocabPacks}
                          learnedSet={learnedVocabSet}
                          quizScores={progress.quizScores}
                          personalNotes={progress.personalNotes}
                          candidate={candidateDetails}
                          onCandidateChange={updateCandidateDetails}
                          statusFilter={statusFilter}
                          searchQuery={searchQuery}
                          lang={lang}
                          onOpenPack={(packId) => {
                            setActiveVocabPackId(packId);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          onStartExam={(pack) =>
                            setExamWorkspace({
                              topic: getVocabExamTopic(pack),
                              mode: 'EXAM',
                            })
                          }
                          onOpenSolutions={(pack) =>
                            setExamWorkspace({
                              topic: getVocabExamTopic(pack),
                              mode: 'SOLUTIONS',
                            })
                          }
                          onOpenEditor={(pack) =>
                            setExamWorkspace({
                              topic: getVocabExamTopic(pack),
                              mode: 'EDITOR',
                              editorTab: 'QUESTIONS',
                              noteKey: `vocab-${pack.id}`,
                              noteLabel: `${pack.level} · ${lang === 'de' ? pack.titleDe : pack.titleEn}`,
                            })
                          }
                          onDownloadExamPdf={(pack) =>
                            handleExportExamPdf(getVocabExamTopic(pack), 'EXAM')
                          }
                          onDownloadAnswersPdf={(pack) =>
                            handleExportExamPdf(getVocabExamTopic(pack), 'ANSWERS')
                          }
                          onOpenPreview={(pack) =>
                            setExamWorkspace({
                              topic: getVocabExamTopic(pack),
                              mode: 'PREVIEW',
                            })
                          }
                          onToggleLearned={toggleVocabLearned}
                          onPlayAudio={playAudio}
                          onExportLevelPdf={(packs, label) =>
                            handleExportVocabPdf(packs, label, label)
                          }
                          onResetFilters={() => {
                            setStatusFilter('ALL');
                            setSearchQuery('');
                          }}
                        />
                      );
                    }

                    const visibleTopics = filterTopics(stat.topics);
                    return (
                      <div
                        key={stat.level}
                        role="tabpanel"
                        aria-label={`${stat.level} ${levelShortTitle(stat.level)}`}
                        className="w-full shrink-0 p-4 sm:p-6"
                      >
                        {/* Level Goal & Progress Row */}
                        <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                          <div className="min-w-0">
                            <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                              <span className={LEVEL_ACCENT_TEXT[stat.level]}>{stat.level}</span>
                              <span>{levelShortTitle(stat.level)}</span>
                              <span className="text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                                · {stat.done}/{stat.topics.length}{' '}
                                {lang === 'de' ? 'Themen gelernt' : 'topics studied'} ({stat.pct}%)
                              </span>
                            </h2>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                              {lang === 'de' ? stat.goalDe : stat.goalEn}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleExportPdf(stat.level)}
                            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap w-fit"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>
                              {lang === 'de' ? `${stat.level} Handbuch PDF` : `${stat.level} Handout PDF`}
                            </span>
                          </button>
                        </div>

                        <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full transition-all duration-300 ${LEVEL_BAR_FILL[stat.level]}`}
                            style={{ width: `${stat.pct}%` }}
                          />
                        </div>

                        {/* Responsive Topic Card Grid */}
                        {visibleTopics.length === 0 ? (
                          <div className="py-12 text-center">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {lang === 'de'
                                ? `Keine ${stat.level}-Themen passen zu Ihrem Filter.`
                                : `No ${stat.level} topics match your current filter.`}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setStatusFilter('ALL');
                                setSearchQuery('');
                              }}
                              className="mt-3 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              {lang === 'de' ? 'Filter zurücksetzen' : 'Reset Filters'}
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {visibleTopics.map((topic) => {
                              const isDone = studiedSet.has(topic.id);
                              const score = progress.quizScores[topic.id];
                              const hasNote = Boolean(progress.personalNotes[topic.id]);

                              return (
                                <article
                                  key={topic.id}
                                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                                >
                                  <button
                                    type="button"
                                    onClick={() => openTopic(topic.id, 'NOTES')}
                                    className="flex flex-1 flex-col text-left"
                                  >
                                    <div className="flex w-full items-center justify-between gap-2 text-[11px] font-medium tabular-nums">
                                      <div className="flex flex-wrap items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                        <span className={`font-bold ${LEVEL_ACCENT_TEXT[topic.level]}`}>
                                          {topic.level}.{topic.topicNumber}
                                        </span>
                                        {topic.cefrSubLevel && (
                                          <>
                                            <span aria-hidden="true">·</span>
                                            <span>{topic.cefrSubLevel}</span>
                                          </>
                                        )}
                                        <span aria-hidden="true">·</span>
                                        <span>
                                          {topic.subtopics.length}{' '}
                                          {lang === 'de' ? 'Punkte' : 'subtopics'}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span>{topic.estimatedMinutes} min</span>
                                      </div>
                                      {isDone ? (
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                      ) : (
                                        <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                                      )}
                                    </div>

                                    <h3 className="mt-2 text-base font-bold leading-snug text-slate-900 dark:text-white">
                                      {lang === 'de' ? topic.titleDe : topic.titleEn}
                                    </h3>
                                    <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                      {lang === 'de' ? topic.titleEn : topic.titleDe}
                                    </p>
                                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                      {lang === 'de' ? topic.summaryDe : topic.summaryEn}
                                    </p>

                                    {(score || hasNote) && (
                                      <div className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold tabular-nums">
                                        {score && (
                                          <span className="text-emerald-700 dark:text-emerald-400">
                                            Quiz {score.percentage}%
                                          </span>
                                        )}
                                        {score && hasNote && (
                                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                                            ·
                                          </span>
                                        )}
                                        {hasNote && (
                                          <span className="text-amber-700 dark:text-amber-400">
                                            {lang === 'de' ? 'Eigene Notiz' : 'Note saved'}
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </button>

                                  {/* 2-Row Action Toolbar on EVERY Topic Card */}
                                  <GrammarActionToolbar
                                    lang={lang}
                                    variant="sidebar"
                                    isStudied={isDone}
                                    hasPersonalNote={hasNote}
                                    onPrimaryAction={() =>
                                      setExamWorkspace({ topic, mode: 'EXAM' })
                                    }
                                    onSecondaryAction={() =>
                                      setExamWorkspace({ topic, mode: 'SOLUTIONS' })
                                    }
                                    onOpenEditor={() =>
                                      setExamWorkspace({
                                        topic,
                                        mode: 'EDITOR',
                                        editorTab: 'QUESTIONS',
                                      })
                                    }
                                    onDownloadNotesPdf={() =>
                                      handleExportExamPdf(topic, 'EXAM')
                                    }
                                    onDownloadQuizPdf={() =>
                                      handleExportExamPdf(topic, 'ANSWERS')
                                    }
                                    onOpenPreview={() =>
                                      setExamWorkspace({ topic, mode: 'PREVIEW' })
                                    }
                                    onOpenBooklet={() => openTopic(topic.id, 'NOTES')}
                                  />
                                </article>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <p className="mt-6 text-center text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'de'
                ? 'Erweitert mit dem German Language Grammar Master Syllabus (A1–B1) und Referenztabellen aus German All-in-One For Dummies.'
                : 'Enhanced with the German Language Grammar Master Syllabus (A1–B1) and reference charts adapted from German All-in-One For Dummies.'}
            </p>
          </>
        ) : (
          /* VIEW 2: FULL-WIDTH TOPIC READER */
          <article className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {/* Back Bar + Quick Level Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setActiveLevel(activeTopic.level);
                  setActiveTopicId(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-slate-700 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>
                  {lang === 'de'
                    ? `Zurück zu ${activeTopic.level}-Themen`
                    : `Back to ${activeTopic.level} Topics`}
                </span>
              </button>

              <div className="flex items-center gap-1 text-xs font-bold">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setActiveLevel(lvl);
                      setActiveTopicId(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`rounded-md px-2.5 py-1 transition ${
                      activeTopic.level === lvl
                        ? `${LEVEL_ACCENT_TEXT[lvl]} bg-slate-100 dark:bg-slate-800`
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Topic Reader Header */}
            <div className="border-b border-slate-200 p-5 sm:p-7 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-bold ${LEVEL_ACCENT_TEXT[activeTopic.level]}`}>
                    {activeTopic.level} · {lang === 'de' ? 'Thema' : 'Topic'}{' '}
                    {activeTopic.topicNumber}
                  </span>
                  {activeTopic.cefrSubLevel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {activeTopic.cefrSubLevel}
                      </span>
                    </>
                  )}
                  {activeTopic.syllabusRef && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{activeTopic.syllabusRef}</span>
                    </>
                  )}
                  {activeTopic.isExtension && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                        {lang === 'de' ? 'Erweiterung' : 'Extension'}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeTopic.subtopics.length} {lang === 'de' ? 'Unterpunkte' : 'Subtopics'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>~{activeTopic.estimatedMinutes} min</span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleTopicStudied(activeTopic.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    studiedSet.has(activeTopic.id)
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {studiedSet.has(activeTopic.id) ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Circle className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {studiedSet.has(activeTopic.id)
                      ? lang === 'de'
                        ? 'Gelernt'
                        : 'Studied'
                      : lang === 'de'
                      ? 'Als gelernt markieren'
                      : 'Mark Studied'}
                  </span>
                </button>
              </div>

              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white text-balance">
                {lang === 'de' ? activeTopic.titleDe : activeTopic.titleEn}
              </h1>
              <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                {lang === 'de' ? activeTopic.titleEn : activeTopic.titleDe}
              </p>
              <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {lang === 'de' ? activeTopic.summaryDe : activeTopic.summaryEn}
              </p>

              {/* 2-Row Action Toolbar */}
              <GrammarActionToolbar
                lang={lang}
                variant="topic"
                isStudied={studiedSet.has(activeTopic.id)}
                hasPersonalNote={Boolean(progress.personalNotes[activeTopic.id])}
                onPrimaryAction={() =>
                  setExamWorkspace({ topic: activeTopic, mode: 'EXAM' })
                }
                onSecondaryAction={() =>
                  setExamWorkspace({ topic: activeTopic, mode: 'SOLUTIONS' })
                }
                onOpenEditor={() =>
                  setExamWorkspace({
                    topic: activeTopic,
                    mode: 'EDITOR',
                    editorTab: 'QUESTIONS',
                  })
                }
                onDownloadNotesPdf={() => handleExportExamPdf(activeTopic, 'EXAM')}
                onDownloadQuizPdf={() => handleExportExamPdf(activeTopic, 'ANSWERS')}
                onOpenPreview={() =>
                  setExamWorkspace({ topic: activeTopic, mode: 'PREVIEW' })
                }
                onOpenBooklet={() => setReaderTab('TABLES_TRAPS')}
              />

              {/* Saved Topic Note Callout */}
              {progress.personalNotes[activeTopic.id] && (
                <div className="mt-4 rounded-xl border border-amber-300/80 bg-amber-50/70 px-4 py-3 text-xs dark:border-amber-800/70 dark:bg-amber-950/30">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300">
                      <FileEdit className="h-3.5 w-3.5" />
                      <span>{lang === 'de' ? 'Meine Themen-Notiz' : 'My Topic Note'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenNoteEditor({
                          key: activeTopic.id,
                          label: `${activeTopic.level}.${activeTopic.topicNumber} ${
                            lang === 'de' ? activeTopic.titleDe : activeTopic.titleEn
                          }`,
                          subtitle: lang === 'de' ? activeTopic.titleEn : activeTopic.titleDe,
                        })
                      }
                      className="font-semibold text-amber-800 hover:underline dark:text-amber-300"
                    >
                      {lang === 'de' ? 'Bearbeiten' : 'Edit'}
                    </button>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
                    {progress.personalNotes[activeTopic.id]}
                  </p>
                </div>
              )}

              {/* Reader Mode Tabs */}
              <div className="mt-5 flex w-fit flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
                {(
                  [
                    {
                      id: 'NOTES',
                      labelEn: 'Study Notes',
                      labelDe: 'Lernnotizen',
                      icon: BookOpen,
                    },
                    {
                      id: 'TABLES_TRAPS',
                      labelEn: `Tables & Traps (${
                        activeTopic.subtopics.reduce(
                          (s, x) => s + (x.tables?.length || 0) + (x.trap ? 1 : 0),
                          0
                        ) + activeTopic.examTraps.length
                      })`,
                      labelDe: `Tabellen & Fallen (${
                        activeTopic.subtopics.reduce(
                          (s, x) => s + (x.tables?.length || 0) + (x.trap ? 1 : 0),
                          0
                        ) + activeTopic.examTraps.length
                      })`,
                      icon: Table2,
                    },
                    {
                      id: 'QUIZ',
                      labelEn: `Exam (${getExamQuestions(activeTopic).length})`,
                      labelDe: `Prüfung (${getExamQuestions(activeTopic).length})`,
                      icon: HelpCircle,
                    },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = readerTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setReaderTab(tab.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-950 dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{lang === 'de' ? tab.labelDe : tab.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reader Content */}
            <div className="p-5 sm:p-7">
              {readerTab === 'NOTES' && (
                <div className="space-y-9">
                  {((lang === 'de'
                    ? activeTopic.learningObjectivesDe
                    : activeTopic.learningObjectivesEn
                  )?.length ||
                    (lang === 'de' ? activeTopic.prerequisitesDe : activeTopic.prerequisitesEn)) && (
                    <div className="grid gap-4 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 sm:p-5 md:grid-cols-3 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                      {(lang === 'de'
                        ? activeTopic.learningObjectivesDe
                        : activeTopic.learningObjectivesEn
                      )?.length ? (
                        <div className="md:col-span-2">
                          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-900 dark:text-emerald-300">
                            <Target className="h-3.5 w-3.5" />
                            <span>{lang === 'de' ? 'Lernziele' : 'Learning Objectives'}</span>
                          </h3>
                          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            {(lang === 'de'
                              ? activeTopic.learningObjectivesDe
                              : activeTopic.learningObjectivesEn
                            )?.map((obj, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400"
                                />
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {(lang === 'de'
                        ? activeTopic.prerequisitesDe
                        : activeTopic.prerequisitesEn) && (
                        <div className="border-t border-emerald-200/70 pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0 dark:border-emerald-900/60">
                          <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-900 dark:text-emerald-300">
                            {lang === 'de' ? 'Voraussetzungen' : 'Prerequisites'}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            {lang === 'de'
                              ? activeTopic.prerequisitesDe
                              : activeTopic.prerequisitesEn}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTopic.subtopics.length > 1 && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-100 pb-4 text-xs dark:border-slate-800">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        {lang === 'de' ? 'In diesem Thema:' : 'Jump to:'}
                      </span>
                      {activeTopic.subtopics.map((s) => (
                        <a
                          key={s.number}
                          href={`#sub-${activeTopic.id}-${s.number}`}
                          className="font-medium hover:underline tabular-nums"
                          style={{ color: 'var(--accent-text)' }}
                        >
                          {s.number} {lang === 'de' ? s.titleDe : s.titleEn}
                        </a>
                      ))}
                    </div>
                  )}

                  {activeTopic.subtopics.map((sub) => {
                    const subKey = `${activeTopic.id}:${sub.number}`;
                    const isSubDone = studiedSubSet.has(subKey);
                    const subNote = progress.personalNotes[subKey];

                    return (
                      <section
                        key={sub.number}
                        id={`sub-${activeTopic.id}-${sub.number}`}
                        className="scroll-mt-24 space-y-4 border-b border-slate-200 pb-9 last:border-b-0 last:pb-0 dark:border-slate-800"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white tabular-nums">
                              {sub.number}. {lang === 'de' ? sub.titleDe : sub.titleEn}
                            </h2>
                            <button
                              type="button"
                              onClick={() => toggleSubtopicStudied(subKey)}
                              className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                                isSubDone
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                              title={
                                isSubDone
                                  ? lang === 'de'
                                    ? 'Als gelernt markiert'
                                    : 'Marked studied'
                                  : lang === 'de'
                                  ? 'Als gelernt markieren'
                                  : 'Mark studied'
                              }
                            >
                              {isSubDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <Circle className="h-3.5 w-3.5" />
                              )}
                              <span className="hidden sm:inline">
                                {isSubDone
                                  ? lang === 'de'
                                    ? 'Gelernt'
                                    : 'Studied'
                                  : lang === 'de'
                                  ? 'Gelernt?'
                                  : 'Mark'}
                              </span>
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {lang === 'de' ? sub.titleEn : sub.titleDe}
                          </p>
                          {sub.syllabusTags && sub.syllabusTags.length > 0 && (
                            <p className="mt-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                              {sub.syllabusTags.join(' · ')}
                            </p>
                          )}
                        </div>

                        {/* 2-Row Action Toolbar on EVERY Subtopic */}
                        <GrammarActionToolbar
                          lang={lang}
                          variant="subtopic"
                          isStudied={isSubDone}
                          hasPersonalNote={Boolean(subNote)}
                          onPrimaryAction={() =>
                            setExamWorkspace({ topic: activeTopic, mode: 'EXAM' })
                          }
                          onSecondaryAction={() =>
                            setExamWorkspace({ topic: activeTopic, mode: 'SOLUTIONS' })
                          }
                          onOpenEditor={() =>
                            setExamWorkspace({
                              topic: activeTopic,
                              mode: 'EDITOR',
                              editorTab: 'NOTES',
                              noteKey: subKey,
                              noteLabel: `${activeTopic.level} ${sub.number} · ${
                                lang === 'de' ? sub.titleDe : sub.titleEn
                              }`,
                            })
                          }
                          onDownloadNotesPdf={() => handleExportExamPdf(activeTopic, 'EXAM')}
                          onDownloadQuizPdf={() => handleExportExamPdf(activeTopic, 'ANSWERS')}
                          onOpenPreview={() =>
                            setPreviewTarget({ topic: activeTopic, subtopic: sub })
                          }
                          onOpenBooklet={() => setReaderTab('TABLES_TRAPS')}
                          className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/50"
                        />

                        {subNote && (
                          <div className="rounded-xl border border-amber-300/80 bg-amber-50/70 px-3.5 py-2.5 text-xs dark:border-amber-800/70 dark:bg-amber-950/30">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-amber-900 dark:text-amber-300">
                                {lang === 'de' ? 'Meine Notiz' : 'My Note'}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenNoteEditor({
                                    key: subKey,
                                    label: `${activeTopic.level} ${sub.number} · ${
                                      lang === 'de' ? sub.titleDe : sub.titleEn
                                    }`,
                                    subtitle: lang === 'de' ? sub.titleEn : sub.titleDe,
                                  })
                                }
                                className="font-semibold text-amber-800 hover:underline dark:text-amber-300"
                              >
                                {lang === 'de' ? 'Bearbeiten' : 'Edit'}
                              </button>
                            </div>
                            <p className="mt-1 whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
                              {subNote}
                            </p>
                          </div>
                        )}

                        <p className="max-w-[72ch] text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                          {lang === 'de' ? sub.explanationDe : sub.explanationEn}
                        </p>

                        {sub.keyPatterns && sub.keyPatterns.length > 0 && (
                          <ul className="space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm text-slate-800 dark:bg-slate-950 dark:text-slate-200">
                            {sub.keyPatterns.map((kp, i) => (
                              <li key={i} className="font-mono text-xs sm:text-[13px]">
                                {kp}
                              </li>
                            ))}
                          </ul>
                        )}

                        {sub.tables &&
                          sub.tables.map((tbl, tIdx) => (
                            <div key={tIdx} className="space-y-2">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {lang === 'de' ? tbl.titleDe : tbl.titleEn}
                              </p>
                              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                                <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
                                  <thead>
                                    <tr className="bg-slate-100/90 dark:bg-slate-800/80">
                                      {tbl.headers.map((h, hIdx) => (
                                        <th
                                          key={hIdx}
                                          className="border-b border-slate-200 px-3.5 py-2.5 font-semibold text-slate-900 dark:border-slate-700 dark:text-white"
                                        >
                                          {h}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                                    {tbl.rows.map((row, rIdx) => (
                                      <tr
                                        key={rIdx}
                                        className="odd:bg-white even:bg-slate-50/50 dark:odd:bg-slate-900 dark:even:bg-slate-950/40"
                                      >
                                        {row.map((cell, cIdx) => (
                                          <td
                                            key={cIdx}
                                            className={`px-3.5 py-2.5 text-slate-700 dark:text-slate-300 ${
                                              cIdx === 0
                                                ? 'font-semibold text-slate-900 dark:text-white'
                                                : ''
                                            }`}
                                          >
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                              {(tbl.captionEn || tbl.captionDe) && (
                                <p className="text-[11px] italic text-slate-500 dark:text-slate-400">
                                  {lang === 'de' ? tbl.captionDe : tbl.captionEn}
                                </p>
                              )}
                            </div>
                          ))}

                        {(lang === 'de'
                          ? sub.rulesAndExceptionsDe
                          : sub.rulesAndExceptionsEn
                        )?.length ? (
                          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                              <Lightbulb className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                              <span>
                                {lang === 'de' ? 'Regeln & Ausnahmen' : 'Rules & Exceptions'}
                              </span>
                            </p>
                            <ul className="mt-2 space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                              {(lang === 'de'
                                ? sub.rulesAndExceptionsDe
                                : sub.rulesAndExceptionsEn
                              )?.map((rule, rIdx) => (
                                <li key={rIdx} className="flex items-start gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"
                                  />
                                  <span>{rule}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {(lang === 'de' ? sub.comparisonNoteDe : sub.comparisonNoteEn) && (
                          <div className="rounded-xl border-l-4 border-blue-500 bg-blue-50/70 px-4 py-3 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:border-blue-400 dark:bg-blue-950/25 dark:text-slate-300">
                            <span className="font-bold text-blue-900 dark:text-blue-300">
                              {lang === 'de' ? 'Vergleich: ' : 'Comparison: '}
                            </span>
                            {lang === 'de' ? sub.comparisonNoteDe : sub.comparisonNoteEn}
                          </div>
                        )}

                        {sub.examples.length > 0 && (
                          <div className="space-y-2.5 pt-1">
                            <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                              {lang === 'de' ? 'Zweisprachige Beispiele' : 'Bilingual Examples'}
                            </p>
                            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/50 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/50">
                              {sub.examples.map((ex, eIdx) => (
                                <div
                                  key={eIdx}
                                  className="flex items-start justify-between gap-3 px-4 py-3"
                                >
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                      {ex.de}
                                    </p>
                                    <p className="mt-0.5 text-xs italic text-slate-600 dark:text-slate-400">
                                      {ex.en}
                                    </p>
                                    {(ex.noteEn || ex.noteDe) && (
                                      <p
                                        className="mt-1 text-xs"
                                        style={{ color: 'var(--accent-text)' }}
                                      >
                                        {lang === 'de' ? ex.noteDe : ex.noteEn}
                                      </p>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      playAudio(
                                        `grammar_${activeTopic.id}_${sub.number}_${eIdx}`,
                                        ex.de
                                      )
                                    }
                                    className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-200/70 hover:text-blue-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                                    title={lang === 'de' ? 'Beispiel anhören' : 'Listen to example'}
                                    aria-label={lang === 'de' ? 'Beispiel anhören' : 'Listen to example'}
                                  >
                                    <Volume2 className="h-4 w-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {sub.trap && (
                          <div className="rounded-xl border border-amber-300/80 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/25">
                            <p className="flex items-center gap-1.5 text-xs font-bold text-amber-950 dark:text-amber-200">
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                              <span>{lang === 'de' ? sub.trap.titleDe : sub.trap.titleEn}</span>
                            </p>
                            <div className="mt-2 space-y-1 font-mono text-xs">
                              <p className="text-rose-700 line-through dark:text-rose-400">
                                {sub.trap.wrong}
                              </p>
                              <p className="font-semibold text-emerald-800 dark:text-emerald-400">
                                {sub.trap.right}
                              </p>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                              {lang === 'de' ? sub.trap.explanationDe : sub.trap.explanationEn}
                            </p>
                          </div>
                        )}
                      </section>
                    );
                  })}

                  {activeTopic.examTraps.length > 0 && (
                    <section className="space-y-3 pt-2">
                      <h3 className="flex items-center gap-2 text-base font-bold text-amber-900 dark:text-amber-300">
                        <AlertTriangle className="h-4 w-4" />
                        <span>
                          {lang === 'de'
                            ? 'Typische Stolpersteine & Fallen'
                            : 'Common Mistakes & Traps'}
                        </span>
                      </h3>
                      <div className="grid gap-3 md:grid-cols-2">
                        {activeTopic.examTraps.map((trap, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-amber-300/80 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/25"
                          >
                            <p className="text-sm font-bold text-amber-950 dark:text-amber-200">
                              {lang === 'de' ? trap.titleDe : trap.titleEn}
                            </p>
                            <div className="mt-2 space-y-1 font-mono text-xs">
                              <p className="text-rose-700 line-through dark:text-rose-400">
                                {trap.wrong}
                              </p>
                              <p className="font-semibold text-emerald-800 dark:text-emerald-400">
                                {trap.right}
                              </p>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                              {lang === 'de' ? trap.explanationDe : trap.explanationEn}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                  {(lang === 'de' ? activeTopic.comparisonDe : activeTopic.comparisonEn) && (
                    <section className="space-y-2 rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 sm:p-5 dark:border-blue-900/60 dark:bg-blue-950/20">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-blue-950 dark:text-blue-300">
                        <Compass className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span>
                          {lang === 'de'
                            ? 'Vergleich mit verwandter Grammatik'
                            : 'Comparison with Related Grammar'}
                        </span>
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {lang === 'de' ? activeTopic.comparisonDe : activeTopic.comparisonEn}
                      </p>
                    </section>
                  )}

                  {((lang === 'de'
                    ? activeTopic.practicalApplicationDe
                    : activeTopic.practicalApplicationEn
                  )?.length ||
                    (lang === 'de'
                      ? activeTopic.revisionChecklistDe
                      : activeTopic.revisionChecklistEn
                    )?.length) ? (
                    <section className="grid gap-4 md:grid-cols-2">
                      {(lang === 'de'
                        ? activeTopic.practicalApplicationDe
                        : activeTopic.practicalApplicationEn
                      )?.length ? (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/50">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                            <BookOpen className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            <span>
                              {lang === 'de' ? 'Praktische Anwendung' : 'Practical Application'}
                            </span>
                          </h3>
                          <ul className="mt-2.5 space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                            {(lang === 'de'
                              ? activeTopic.practicalApplicationDe
                              : activeTopic.practicalApplicationEn
                            )?.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {(lang === 'de'
                        ? activeTopic.revisionChecklistDe
                        : activeTopic.revisionChecklistEn
                      )?.length ? (
                        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 sm:p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-950 dark:text-emerald-300">
                            <CheckSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            <span>
                              {lang === 'de' ? 'Wiederholungs-Checkliste' : 'Revision Checklist'}
                            </span>
                          </h3>
                          <ul className="mt-2.5 space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                            {(lang === 'de'
                              ? activeTopic.revisionChecklistDe
                              : activeTopic.revisionChecklistEn
                            )?.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="mt-0.5 inline-block h-3.5 w-3.5 shrink-0 rounded border border-emerald-500/70"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </section>
                  ) : null}
                </div>
              )}

              {readerTab === 'TABLES_TRAPS' && (
                <div className="space-y-6">
                  {activeTopic.subtopics.map(
                    (sub) =>
                      sub.tables &&
                      sub.tables.map((tbl, tIdx) => (
                        <div key={`${sub.number}-${tIdx}`} className="space-y-2">
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {sub.number}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {lang === 'de' ? tbl.titleDe : tbl.titleEn}
                            </span>
                          </div>
                          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                            <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
                              <thead>
                                <tr className="bg-slate-100/90 dark:bg-slate-800/80">
                                  {tbl.headers.map((h, hIdx) => (
                                    <th
                                      key={hIdx}
                                      className="border-b border-slate-200 px-3.5 py-2.5 font-semibold text-slate-900 dark:border-slate-700 dark:text-white"
                                    >
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                                {tbl.rows.map((row, rIdx) => (
                                  <tr
                                    key={rIdx}
                                    className="odd:bg-white even:bg-slate-50/50 dark:odd:bg-slate-900 dark:even:bg-slate-950/40"
                                  >
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className={`px-3.5 py-2.5 text-slate-700 dark:text-slate-300 ${
                                          cIdx === 0
                                            ? 'font-semibold text-slate-900 dark:text-white'
                                            : ''
                                        }`}
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {(tbl.captionEn || tbl.captionDe) && (
                            <p className="text-[11px] italic text-slate-500 dark:text-slate-400">
                              {lang === 'de' ? tbl.captionDe : tbl.captionEn}
                            </p>
                          )}
                        </div>
                      ))
                  )}

                  {(activeTopic.examTraps.length > 0 ||
                    activeTopic.subtopics.some((s) => Boolean(s.trap))) && (
                    <div className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
                      <h3 className="flex items-center gap-2 text-base font-bold text-amber-900 dark:text-amber-300">
                        <AlertTriangle className="h-4 w-4" />
                        <span>
                          {lang === 'de' ? 'Typische Fallen' : 'Common Traps'}
                        </span>
                      </h3>
                      <div className="grid gap-3 md:grid-cols-2">
                        {activeTopic.subtopics
                          .filter((s) => Boolean(s.trap))
                          .map((s) => {
                            const trap = s.trap!;
                            return (
                              <div
                                key={`sub-trap-${s.number}`}
                                className="rounded-xl border border-amber-300/80 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/25"
                              >
                                <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-400">
                                  {s.number} · {lang === 'de' ? s.titleDe : s.titleEn}
                                </p>
                                <p className="mt-0.5 text-sm font-bold text-amber-950 dark:text-amber-200">
                                  {lang === 'de' ? trap.titleDe : trap.titleEn}
                                </p>
                                <div className="mt-2 space-y-1 font-mono text-xs">
                                  <p className="text-rose-700 line-through dark:text-rose-400">
                                    {trap.wrong}
                                  </p>
                                  <p className="font-semibold text-emerald-800 dark:text-emerald-400">
                                    {trap.right}
                                  </p>
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                                  {lang === 'de' ? trap.explanationDe : trap.explanationEn}
                                </p>
                              </div>
                            );
                          })}
                        {activeTopic.examTraps.map((trap, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-amber-300/80 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/25"
                          >
                            <p className="text-sm font-bold text-amber-950 dark:text-amber-200">
                              {lang === 'de' ? trap.titleDe : trap.titleEn}
                            </p>
                            <div className="mt-2 space-y-1 font-mono text-xs">
                              <p className="text-rose-700 line-through dark:text-rose-400">
                                {trap.wrong}
                              </p>
                              <p className="font-semibold text-emerald-800 dark:text-emerald-400">
                                {trap.right}
                              </p>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                              {lang === 'de' ? trap.explanationDe : trap.explanationEn}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {readerTab === 'QUIZ' && (() => {
                const examQs = getExamQuestions(activeTopic);
                const latestSub = examSubmissions[activeTopic.id];
                const bestScore = progress.quizScores[activeTopic.id];
                return (
                  <div className="space-y-5">
                    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/60">
                      <div>
                        <p className={`text-xs font-bold ${LEVEL_ACCENT_TEXT[activeTopic.level]}`}>
                          {activeTopic.level}.{activeTopic.topicNumber} ·{' '}
                          {lang === 'de'
                            ? `${examQs.length} Multiple-Choice-Fragen`
                            : `${examQs.length} Multiple-Choice Questions`}
                        </p>
                        <h3 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                          {lang === 'de' ? 'Grammatikprüfung' : 'Grammar Topic Exam'}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {lang === 'de'
                            ? 'Tragen Sie unten Ihre Kandidatendaten ein. Sie werden im Prüfungsbogen, in den Lösungen und auf den A4-PDFs übernommen.'
                            : 'Enter your candidate details below to include them on the exam header, results, solutions, and printed A4 PDFs.'}
                        </p>
                      </div>
                      {(bestScore || latestSub) && (
                        <div className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-right dark:border-emerald-800 dark:bg-emerald-950/40 tabular-nums">
                          <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                            {lang === 'de' ? 'Bestes Ergebnis' : 'Best Score'}
                          </p>
                          <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                            {bestScore ? `${bestScore.percentage}%` : `${latestSub.percentage}%`}
                          </p>
                          <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                            {bestScore
                              ? `${bestScore.correct}/${bestScore.total}`
                              : `${latestSub.correct}/${latestSub.total}`}
                          </p>
                        </div>
                      )}
                    </div>

                    <CandidateDetailsForm
                      candidate={candidateDetails}
                      onChange={updateCandidateDetails}
                      lang={lang}
                      level={activeTopic.level}
                      topicCode={`${activeTopic.level}.${activeTopic.topicNumber}`}
                      topicTitle={lang === 'de' ? activeTopic.titleDe : activeTopic.titleEn}
                      compact
                      defaultCollapsed={false}
                    />

                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <GrammarActionToolbar
                        lang={lang}
                        variant="topic"
                        isStudied={studiedSet.has(activeTopic.id)}
                        hasPersonalNote={Boolean(progress.personalNotes[activeTopic.id])}
                        onPrimaryAction={() =>
                          setExamWorkspace({ topic: activeTopic, mode: 'EXAM' })
                        }
                        onSecondaryAction={() =>
                          setExamWorkspace({ topic: activeTopic, mode: 'SOLUTIONS' })
                        }
                        onOpenEditor={() =>
                          setExamWorkspace({
                            topic: activeTopic,
                            mode: 'EDITOR',
                            editorTab: 'QUESTIONS',
                          })
                        }
                        onDownloadNotesPdf={() => handleExportExamPdf(activeTopic, 'EXAM')}
                        onDownloadQuizPdf={() => handleExportExamPdf(activeTopic, 'ANSWERS')}
                        onOpenPreview={() =>
                          setExamWorkspace({ topic: activeTopic, mode: 'PREVIEW' })
                        }
                        onOpenBooklet={() => setReaderTab('TABLES_TRAPS')}
                      />
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Footer Prev / Next Topic Navigation */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:px-7 dark:border-slate-800">
              {prevTopic ? (
                <button
                  type="button"
                  onClick={() => openTopic(prevTopic.id, 'NOTES')}
                  className="inline-flex min-h-[42px] min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {prevTopic.level}.{prevTopic.topicNumber}{' '}
                    {lang === 'de' ? prevTopic.titleDe : prevTopic.titleEn}
                  </span>
                </button>
              ) : (
                <div />
              )}

              {nextTopic ? (
                <button
                  type="button"
                  onClick={() => openTopic(nextTopic.id, 'NOTES')}
                  className="btn-accent-primary inline-flex min-h-[42px] min-w-0 items-center gap-2 rounded-xl px-4 py-2 text-right text-xs font-bold shadow-xs transition"
                >
                  <span className="truncate">
                    {nextTopic.level}.{nextTopic.topicNumber}{' '}
                    {lang === 'de' ? nextTopic.titleDe : nextTopic.titleEn}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              ) : (
                <div />
              )}
            </div>
          </article>
        )}
      </main>

      {/* Personal Notes Editor Modal */}
      {editorTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
          onClick={() => setEditorTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <FileEdit className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'de' ? 'Persönliche Lernnotiz' : 'Personal Study Notes Editor'}
                  </span>
                </p>
                <h3 className="mt-1 truncate text-base font-bold text-slate-900 dark:text-white">
                  {editorTarget.label}
                </h3>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {editorTarget.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorTarget(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label={lang === 'de' ? 'Schließen' : 'Close'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <textarea
              value={editorDraft}
              onChange={(e) => setEditorDraft(e.target.value)}
              rows={7}
              placeholder={
                lang === 'de'
                  ? 'Eigene Merkhilfen, Beispielsätze oder häufige Fehler hier speichern...'
                  : 'Write your own memory hooks, extra examples, or mistakes to review...'
              }
              className="mt-4 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />

            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'de'
                ? 'Notizen werden lokal gespeichert und automatisch in Ihre exportierten Notizen-PDFs eingefügt.'
                : 'Notes are saved locally and automatically included inside your exported Notes PDF handouts.'}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              {progress.personalNotes[editorTarget.key] ? (
                <button
                  type="button"
                  onClick={handleDeleteNote}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{lang === 'de' ? 'Löschen' : 'Clear'}</span>
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorTarget(null)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {lang === 'de' ? 'Abbrechen' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="btn-accent-primary rounded-xl px-4 py-2 text-xs font-bold shadow-xs"
                >
                  {lang === 'de' ? 'Speichern' : 'Save Note'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* A4-Style Printable Preview Modal */}
      {previewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-[2px] sm:p-6"
          onClick={() => setPreviewTarget(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-slate-100 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="min-w-0">
                <p className="text-xs font-bold text-purple-800 dark:text-purple-300">
                  {lang === 'de' ? 'A4-Handout-Vorschau' : 'Printable A4 Handout Preview'}
                </p>
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {previewTarget.subtopic
                    ? `${previewTarget.topic.level} ${previewTarget.subtopic.number} · ${
                        lang === 'de'
                          ? previewTarget.subtopic.titleDe
                          : previewTarget.subtopic.titleEn
                      }`
                    : `${previewTarget.topic.level}.${previewTarget.topic.topicNumber} · ${
                        lang === 'de' ? previewTarget.topic.titleDe : previewTarget.topic.titleEn
                      }`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    handleExportPdf(
                      previewTarget.subtopic ? 'SUBTOPIC' : 'TOPIC',
                      previewTarget.topic,
                      previewTarget.subtopic
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{lang === 'de' ? 'Notizen PDF' : 'Notes PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleExportPdf(
                      previewTarget.subtopic ? 'SUBTOPIC_QUIZ' : 'TOPIC_QUIZ',
                      previewTarget.topic,
                      previewTarget.subtopic
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{lang === 'de' ? 'Lösung PDF' : 'Answers PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTarget(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  aria-label={lang === 'de' ? 'Schließen' : 'Close'}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-4 sm:p-6">
              <div className="mx-auto max-w-[680px] rounded-md border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
                <div className="mb-4 flex h-1.5 w-full">
                  <div className="w-1/3 bg-slate-900" />
                  <div className="w-1/3 bg-red-600" />
                  <div className="w-1/3 bg-amber-500" />
                </div>

                <div className="border-b border-slate-300 pb-3">
                  <p className="text-[11px] font-bold tracking-wider text-slate-500">
                    German Language Grammar · {previewTarget.topic.level}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    {previewTarget.subtopic
                      ? `${previewTarget.subtopic.number} ${
                          lang === 'de'
                            ? previewTarget.subtopic.titleDe
                            : previewTarget.subtopic.titleEn
                        }`
                      : `${previewTarget.topic.topicNumber}. ${
                          lang === 'de'
                            ? previewTarget.topic.titleDe
                            : previewTarget.topic.titleEn
                        }`}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {previewTarget.subtopic
                      ? lang === 'de'
                        ? previewTarget.subtopic.titleEn
                        : previewTarget.subtopic.titleDe
                      : lang === 'de'
                      ? previewTarget.topic.summaryDe
                      : previewTarget.topic.summaryEn}
                  </p>
                </div>

                <div className="mt-5 space-y-5 text-xs sm:text-[13px]">
                  {(previewTarget.subtopic
                    ? [previewTarget.subtopic]
                    : previewTarget.topic.subtopics
                  ).map((sub) => {
                    const note = progress.personalNotes[`${previewTarget.topic.id}:${sub.number}`];
                    return (
                      <div key={sub.number} className="space-y-2.5">
                        {!previewTarget.subtopic && (
                          <h4 className="border-b border-slate-200 pb-1 text-sm font-bold text-slate-900">
                            {sub.number} {lang === 'de' ? sub.titleDe : sub.titleEn}
                          </h4>
                        )}
                        <p className="leading-relaxed text-slate-700">
                          {lang === 'de' ? sub.explanationDe : sub.explanationEn}
                        </p>
                        {sub.tables &&
                          sub.tables.map((tbl, idx) => (
                            <div key={idx} className="space-y-1">
                              <p className="text-[11px] font-bold text-slate-800">
                                {lang === 'de' ? tbl.titleDe : tbl.titleEn}
                              </p>
                              <div className="overflow-x-auto">
                                <table className="w-full border-collapse border border-slate-200 text-left text-[11px]">
                                  <thead>
                                    <tr className="bg-slate-100">
                                      {tbl.headers.map((h, hi) => (
                                        <th
                                          key={hi}
                                          className="border border-slate-200 px-2 py-1 font-semibold"
                                        >
                                          {h}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {tbl.rows.map((r, ri) => (
                                      <tr key={ri} className="odd:bg-white even:bg-slate-50">
                                        {r.map((c, ci) => (
                                          <td
                                            key={ci}
                                            className={`border border-slate-200 px-2 py-1 ${
                                              ci === 0 ? 'font-semibold' : ''
                                            }`}
                                          >
                                            {c}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ))}
                        {(lang === 'de'
                          ? sub.rulesAndExceptionsDe
                          : sub.rulesAndExceptionsEn
                        )?.length ? (
                          <div className="rounded border border-slate-200 bg-slate-50 p-2.5 text-[11px]">
                            <p className="font-bold text-slate-800">
                              {lang === 'de' ? 'Regeln & Ausnahmen' : 'Rules & Exceptions'}
                            </p>
                            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                              {(lang === 'de'
                                ? sub.rulesAndExceptionsDe
                                : sub.rulesAndExceptionsEn
                              )?.map((r, ri) => (
                                <li key={ri}>{r}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {(lang === 'de' ? sub.comparisonNoteDe : sub.comparisonNoteEn) && (
                          <p className="rounded border-l-2 border-blue-500 bg-blue-50 px-2.5 py-1.5 text-[11px] text-slate-700">
                            <span className="font-bold text-blue-900">
                              {lang === 'de' ? 'Vergleich: ' : 'Comparison: '}
                            </span>
                            {lang === 'de' ? sub.comparisonNoteDe : sub.comparisonNoteEn}
                          </p>
                        )}
                        {sub.examples.length > 0 && (
                          <ul className="space-y-1 rounded bg-slate-50 p-2.5 text-[11px]">
                            {sub.examples.map((ex, ei) => (
                              <li key={ei}>
                                <span className="font-semibold text-slate-900">{ex.de}</span>
                                {' — '}
                                <span className="italic text-slate-600">{ex.en}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {sub.trap && (
                          <div className="rounded border border-amber-200 bg-amber-50/70 p-2.5 text-[11px]">
                            <p className="font-bold text-amber-950">
                              {lang === 'de' ? sub.trap.titleDe : sub.trap.titleEn}
                            </p>
                            <p className="font-mono text-rose-700 line-through">{sub.trap.wrong}</p>
                            <p className="font-mono font-semibold text-emerald-800">{sub.trap.right}</p>
                          </div>
                        )}
                        {note && (
                          <div className="rounded border border-amber-300 bg-amber-50 p-2.5 text-[11px]">
                            <p className="font-bold text-amber-900">
                              {lang === 'de' ? 'Meine Notiz:' : 'My Note:'}
                            </p>
                            <p className="mt-0.5 whitespace-pre-wrap text-slate-700">{note}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {previewTarget.topic.examTraps.length > 0 && (
                    <div className="space-y-2 border-t border-slate-200 pt-3">
                      <p className="text-xs font-bold text-amber-900">
                        {lang === 'de' ? 'Typische Fallen' : 'Common Traps'}
                      </p>
                      {previewTarget.topic.examTraps.map((trap, i) => (
                        <div
                          key={i}
                          className="rounded border border-amber-200 bg-amber-50/70 p-2.5 text-[11px]"
                        >
                          <p className="font-bold text-amber-950">
                            {lang === 'de' ? trap.titleDe : trap.titleEn}
                          </p>
                          <p className="font-mono text-rose-700 line-through">{trap.wrong}</p>
                          <p className="font-mono font-semibold text-emerald-800">{trap.right}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {(lang === 'de'
                    ? previewTarget.topic.revisionChecklistDe
                    : previewTarget.topic.revisionChecklistEn
                  )?.length ? (
                    <div className="space-y-1.5 border-t border-slate-200 pt-3 text-[11px]">
                      <p className="text-xs font-bold text-emerald-900">
                        {lang === 'de' ? 'Wiederholungs-Checkliste' : 'Revision Checklist'}
                      </p>
                      <ul className="space-y-1 text-slate-700">
                        {(lang === 'de'
                          ? previewTarget.topic.revisionChecklistDe
                          : previewTarget.topic.revisionChecklistEn
                        )?.map((item, idx) => (
                          <li key={idx}>☐ {item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {examWorkspace && (
        <GrammarExamWorkspace
          topic={examWorkspace.topic}
          initialMode={examWorkspace.mode}
          initialEditorTab={examWorkspace.editorTab}
          initialNoteKey={examWorkspace.noteKey}
          initialNoteLabel={examWorkspace.noteLabel}
          onClose={() => setExamWorkspace(null)}
        />
      )}
    </div>
  );
};
