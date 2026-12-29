import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Target,
  TrendingUp,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { CandidateDetailsForm } from '../components/CandidateDetailsForm';
import { GrammarActionToolbar } from '../components/GrammarActionToolbar';
import {
  ExamWorkspaceMode,
  GrammarExamWorkspace,
} from '../components/GrammarExamWorkspace';
import { useGrammar } from '../context/GrammarContext';
import {
  ALL_GRAMMAR_TOPICS,
  GRAMMAR_TOPICS_BY_LEVEL,
  getGrammarLevelMeta,
} from '../data/grammar';
import {
  exportGrammarExamPdf,
  GrammarPdfResult,
} from '../services/grammarPdfGenerator';
import { GrammarLevel, GrammarTopic } from '../types/grammar';

const LEVELS: GrammarLevel[] = ['A1', 'A2', 'B1'];

const LEVEL_ACCENT_TEXT: Record<GrammarLevel, string> = {
  A1: 'text-emerald-700 dark:text-emerald-400',
  A2: 'text-amber-700 dark:text-amber-400',
  B1: 'text-rose-700 dark:text-rose-400',
};

const LEVEL_INDICATOR_BG: Record<GrammarLevel, string> = {
  A1: 'bg-emerald-600 dark:bg-emerald-400',
  A2: 'bg-amber-500 dark:bg-amber-400',
  B1: 'bg-rose-600 dark:bg-rose-400',
};

const LEVEL_BAR_FILL: Record<GrammarLevel, string> = {
  A1: 'bg-emerald-600 dark:bg-emerald-500',
  A2: 'bg-amber-500 dark:bg-amber-400',
  B1: 'bg-rose-600 dark:bg-rose-500',
};

export const QuizHubScreen: React.FC = () => {
  const {
    activeLevel,
    setActiveLevel,
    openTopic,
    settings,
    progress,
    candidateDetails,
    updateCandidateDetails,
    examSubmissions,
    getExamQuestions,
  } = useGrammar();

  const lang = settings.appLanguage;
  const [workspace, setWorkspace] = useState<{
    topic: GrammarTopic;
    mode: ExamWorkspaceMode;
    editorTab?: 'QUESTIONS' | 'NOTES';
  } | null>(null);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const levelIdx = LEVELS.indexOf(activeLevel);

  const showToast = (kind: 'success' | 'error', message: string) => {
    setToast({ kind, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const handlePdfExported = (res: GrammarPdfResult) => {
    showToast(
      'success',
      lang === 'de'
        ? `Exportiert: ${res.fileName} (${res.pageCount} S., ${res.fileSizeFormatted})`
        : `Exported: ${res.fileName} (${res.pageCount} p., ${res.fileSizeFormatted})`
    );
  };

  const stats = useMemo(() => {
    const totalTopics = ALL_GRAMMAR_TOPICS.length;
    const totalQuestions = ALL_GRAMMAR_TOPICS.reduce(
      (sum, t) => sum + getExamQuestions(t).length,
      0
    );
    const attemptedEntries = Object.entries(progress.quizScores).filter(([id]) =>
      ALL_GRAMMAR_TOPICS.some((t) => t.id === id)
    );
    const attemptedCount = attemptedEntries.length;
    const avgScore =
      attemptedCount > 0
        ? Math.round(
            attemptedEntries.reduce((sum, [, s]) => sum + s.percentage, 0) / attemptedCount
          )
        : 0;
    const masteredQuestions = attemptedEntries.reduce((sum, [, s]) => sum + s.correct, 0);
    return { totalTopics, totalQuestions, attemptedCount, avgScore, masteredQuestions };
  }, [progress.quizScores, getExamQuestions]);

  const topicsForLevel = GRAMMAR_TOPICS_BY_LEVEL[activeLevel];
  const levelMeta = getGrammarLevelMeta(activeLevel);

  const levelAttempted = topicsForLevel.filter(
    (t) => !!progress.quizScores[t.id] || !!examSubmissions[t.id]
  ).length;
  const levelProgressPct =
    topicsForLevel.length > 0 ? Math.round((levelAttempted / topicsForLevel.length) * 100) : 0;

  const shiftLevel = (delta: number) => {
    const nextIdx = Math.max(0, Math.min(LEVELS.length - 1, levelIdx + delta));
    setActiveLevel(LEVELS[nextIdx]);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) shiftLevel(1);
      else shiftLevel(-1);
    }
  };

  const handleExportExam = (topic: GrammarTopic, mode: 'EXAM' | 'ANSWERS') => {
    try {
      const qs = getExamQuestions(topic);
      const res = exportGrammarExamPdf(
        topic,
        qs,
        lang,
        mode,
        candidateDetails,
        examSubmissions[topic.id]
      );
      handlePdfExported(res);
    } catch {
      showToast(
        'error',
        lang === 'de' ? 'Prüfungs-PDF konnte nicht erstellt werden.' : 'Failed to export exam PDF.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-24 md:pb-14">
      <AppHeader
        onPdfExported={handlePdfExported}
        onPdfError={(msg) => showToast('error', msg)}
      />

      {toast && (
        <div className="fixed right-4 top-20 z-50 max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-900 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-white">
          <span
            className={
              toast.kind === 'error'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }
          >
            {toast.message}
          </span>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 space-y-6">
        {/* Header & Summary Stats */}
        <section className="flex flex-col gap-5 border-b border-slate-200 pb-6 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {lang === 'de' ? 'Grammatik-Prüfungen (30 MCQ)' : 'Grammar Exams (30 MCQs Each)'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {lang === 'de'
                ? '22 Themenprüfungen von A1 bis B1 mit je 30 Multiple-Choice-Fragen, Kandidatendaten, Antwortbogen-PDF, Editor und Lösungsschlüssel.'
                : '22 grammar exams across A1–B1 with 30 multiple choice questions each, candidate details, printable exam & answer PDFs, editor, and solutions.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Target className="h-3.5 w-3.5" />
                <span>{lang === 'de' ? 'Bearbeitet' : 'Attempted'}</span>
              </div>
              <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums dark:text-white">
                {stats.attemptedCount}/{stats.totalTopics}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>{lang === 'de' ? 'Schnitt' : 'Avg Score'}</span>
              </div>
              <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums dark:text-white">
                {stats.attemptedCount > 0 ? `${stats.avgScore}%` : '—'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Award className="h-3.5 w-3.5" />
                <span>{lang === 'de' ? 'Gemeistert' : 'Mastered'}</span>
              </div>
              <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums dark:text-white">
                {stats.masteredQuestions}/{stats.totalQuestions}
              </p>
            </div>
          </div>
        </section>

        {/* Candidate Details Section */}
        <CandidateDetailsForm
          candidate={candidateDetails}
          onChange={updateCandidateDetails}
          lang={lang}
          level={activeLevel}
          compact
          defaultCollapsed
        />

        {/* Level Tabs (A1 / A2 / B1) with Prev/Next */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftLevel(-1)}
            disabled={levelIdx === 0}
            aria-label="Previous level"
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            role="tablist"
            aria-label="CEFR Quiz Levels"
            className="relative grid flex-1 grid-cols-3 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
          >
            <div
              className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-slate-100 transition-transform duration-300 ease-out dark:bg-slate-800"
              style={{ transform: `translateX(${levelIdx * 100}%)` }}
            />
            {LEVELS.map((lvl) => {
              const isActive = lvl === activeLevel;
              const lvlTopics = GRAMMAR_TOPICS_BY_LEVEL[lvl];
              const done = lvlTopics.filter(
                (t) => !!progress.quizScores[t.id] || !!examSubmissions[t.id]
              ).length;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveLevel(lvl)}
                  className="relative z-10 flex min-h-[42px] flex-col items-center justify-center rounded-lg px-2 py-1.5 text-center transition"
                >
                  <span
                    className={`text-sm font-extrabold ${
                      isActive
                        ? LEVEL_ACCENT_TEXT[lvl]
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {lvl}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
                    {done}/{lvlTopics.length} {lang === 'de' ? 'erledigt' : 'done'}
                  </span>
                  {isActive && (
                    <span
                      className={`mt-1 h-[2px] w-8 rounded-full ${LEVEL_INDICATOR_BG[lvl]}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => shiftLevel(1)}
            disabled={levelIdx === LEVELS.length - 1}
            aria-label="Next level"
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Active Level Exam Cards */}
        <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'de' ? levelMeta.titleDe : levelMeta.titleEn}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {lang === 'de' ? levelMeta.goalDe : levelMeta.goalEn}
              </p>
            </div>
            <div className="w-full sm:w-48">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 tabular-nums dark:text-slate-400">
                <span>{lang === 'de' ? 'Stufen-Fortschritt' : 'Level progress'}</span>
                <span>{levelProgressPct}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${LEVEL_BAR_FILL[activeLevel]}`}
                  style={{ width: `${levelProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {topicsForLevel.map((topic) => {
              const examCount = getExamQuestions(topic).length;
              const score = progress.quizScores[topic.id];
              const sub = examSubmissions[topic.id];
              const isStudied = progress.studiedTopicIds.includes(topic.id);
              const passed = (sub && sub.percentage >= 60) || (score && score.percentage >= 60);
              const hasNote = Boolean(progress.personalNotes[topic.id]);

              return (
                <article
                  key={topic.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-bold tabular-nums ${LEVEL_ACCENT_TEXT[topic.level]}`}>
                        {topic.level}.{topic.topicNumber}
                      </span>
                      <span className="text-slate-500 tabular-nums dark:text-slate-400">
                        {examCount} {lang === 'de' ? 'MCQ-Fragen' : 'MCQs'}
                        {score ? ` · Best ${score.percentage}%` : ''}
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-extrabold leading-snug text-slate-900 dark:text-white">
                      {lang === 'de' ? topic.titleDe : topic.titleEn}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'de' ? topic.titleEn : topic.titleDe}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
                      {passed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>
                            {lang === 'de'
                              ? `Bestanden (${(sub || score)?.correct}/${(sub || score)?.total})`
                              : `Passed (${(sub || score)?.correct}/${(sub || score)?.total})`}
                          </span>
                        </span>
                      ) : score || sub ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                          <HelpCircle className="h-3.5 w-3.5" />
                          <span>
                            {lang === 'de'
                              ? `Ergebnis: ${(sub || score)?.correct}/${(sub || score)?.total}`
                              : `Score: ${(sub || score)?.correct}/${(sub || score)?.total}`}
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">
                          {lang === 'de' ? 'Noch nicht gestartet' : 'Not attempted yet'}
                        </span>
                      )}
                      {isStudied && (
                        <span className="text-slate-400 dark:text-slate-500">
                          · {lang === 'de' ? 'Gelernt' : 'Studied'}
                        </span>
                      )}
                    </div>
                  </div>

                  <GrammarActionToolbar
                    lang={lang}
                    variant="sidebar"
                    isStudied={isStudied}
                    hasPersonalNote={hasNote}
                    className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800"
                    onPrimaryAction={() => setWorkspace({ topic, mode: 'EXAM' })}
                    onSecondaryAction={() => setWorkspace({ topic, mode: 'SOLUTIONS' })}
                    onOpenEditor={() =>
                      setWorkspace({ topic, mode: 'EDITOR', editorTab: 'QUESTIONS' })
                    }
                    onDownloadNotesPdf={() => handleExportExam(topic, 'EXAM')}
                    onDownloadQuizPdf={() => handleExportExam(topic, 'ANSWERS')}
                    onOpenPreview={() => setWorkspace({ topic, mode: 'PREVIEW' })}
                    onOpenBooklet={() => openTopic(topic.id, 'NOTES')}
                  />
                </article>
              );
            })}
          </div>
        </div>
      </main>

      {workspace && (
        <GrammarExamWorkspace
          topic={workspace.topic}
          initialMode={workspace.mode}
          initialEditorTab={workspace.editorTab}
          onClose={() => setWorkspace(null)}
        />
      )}
    </div>
  );
};
