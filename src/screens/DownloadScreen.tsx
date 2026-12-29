import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Printer,
  StickyNote,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { CandidateDetailsForm } from '../components/CandidateDetailsForm';
import { useGrammar } from '../context/GrammarContext';
import {
  ALL_GRAMMAR_TOPICS,
  GRAMMAR_LEVELS,
  GRAMMAR_TOPICS_BY_LEVEL,
} from '../data/grammar';
import { VOCAB_PACKS_BY_LEVEL } from '../data/vocabulary';
import { getVocabExamTopic } from '../data/vocabulary/vocabExams';
import {
  exportGrammarExamPdf,
  exportGrammarPdf,
  exportPersonalNotesPdf,
  exportVocabularyPdf,
  GrammarPdfResult,
} from '../services/grammarPdfGenerator';
import { GrammarLevel, GrammarTopic } from '../types/grammar';
import { VocabPack } from '../types/vocabulary';

type LevelFilter = 'ALL' | GrammarLevel;

const LEVEL_ACCENT_TEXT: Record<GrammarLevel, string> = {
  A1: 'text-emerald-700 dark:text-emerald-400',
  A2: 'text-amber-700 dark:text-amber-400',
  B1: 'text-rose-700 dark:text-rose-400',
};

export const DownloadScreen: React.FC = () => {
  const {
    settings,
    progress,
    candidateDetails,
    updateCandidateDetails,
    examSubmissions,
    getExamQuestions,
  } = useGrammar();
  const lang = settings.appLanguage;

  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [vocabFilter, setVocabFilter] = useState<LevelFilter>('A1');
  const [lastExport, setLastExport] = useState<GrammarPdfResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const personalNotesEntries = useMemo(() => {
    const list: Array<{ label: string; subtitle: string; level: GrammarLevel; text: string }> = [];
    Object.entries(progress.personalNotes).forEach(([key, text]) => {
      const trimmed = (text || '').trim();
      if (!trimmed) return;
      const [topicId, subNumber] = key.split(':');
      const topic = ALL_GRAMMAR_TOPICS.find((t) => t.id === topicId);
      if (!topic) return;
      if (subNumber) {
        const sub = topic.subtopics.find((s) => s.number === subNumber);
        if (sub) {
          list.push({
            label: `${topic.level} ${sub.number} — ${lang === 'de' ? sub.titleDe : sub.titleEn}`,
            subtitle: `${topic.level}.${topic.topicNumber} ${lang === 'de' ? topic.titleDe : topic.titleEn}`,
            level: topic.level,
            text: trimmed,
          });
          return;
        }
      }
      list.push({
        label: `${topic.level}.${topic.topicNumber} — ${lang === 'de' ? topic.titleDe : topic.titleEn}`,
        subtitle: lang === 'de' ? topic.titleEn : topic.titleDe,
        level: topic.level,
        text: trimmed,
      });
    });
    return list;
  }, [progress.personalNotes, lang]);

  const totalSubtopics = useMemo(
    () => ALL_GRAMMAR_TOPICS.reduce((sum, t) => sum + t.subtopics.length, 0),
    []
  );

  const visibleTopics = useMemo(
    () =>
      levelFilter === 'ALL' ? ALL_GRAMMAR_TOPICS : GRAMMAR_TOPICS_BY_LEVEL[levelFilter],
    [levelFilter]
  );

  const visibleVocabPacks = useMemo(() => {
    if (vocabFilter === 'ALL') {
      return [...VOCAB_PACKS_BY_LEVEL.A1, ...VOCAB_PACKS_BY_LEVEL.A2, ...VOCAB_PACKS_BY_LEVEL.B1];
    }
    return VOCAB_PACKS_BY_LEVEL[vocabFilter];
  }, [vocabFilter]);

  const runExport = (fn: () => GrammarPdfResult) => {
    setErrorMsg(null);
    try {
      const result = fn();
      setLastExport(result);
    } catch (err) {
      console.error('PDF export failed', err);
      setErrorMsg(
        lang === 'de'
          ? 'PDF konnte nicht erstellt werden. Bitte versuchen Sie es erneut.'
          : 'Could not generate the PDF. Please try again.'
      );
    }
  };

  const handleTopicNotes = (topic: GrammarTopic) => {
    runExport(() => exportGrammarPdf('TOPIC', lang, topic, undefined, progress.personalNotes));
  };

  const handleTopicExam = (topic: GrammarTopic, mode: 'EXAM' | 'ANSWERS') => {
    runExport(() =>
      exportGrammarExamPdf(
        topic,
        getExamQuestions(topic),
        lang,
        mode,
        candidateDetails,
        examSubmissions[topic.id]
      )
    );
  };

  const handleVocabExam = (pack: VocabPack, mode: 'EXAM' | 'ANSWERS') => {
    const adapter = getVocabExamTopic(pack);
    runExport(() =>
      exportGrammarExamPdf(
        adapter,
        getExamQuestions(adapter),
        lang,
        mode,
        candidateDetails,
        examSubmissions[adapter.id]
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-24 md:pb-14">
      <AppHeader
        onPdfExported={(res) => {
          setErrorMsg(null);
          setLastExport(res);
        }}
        onPdfError={(msg) => setErrorMsg(msg)}
      />

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 space-y-6">
        <section className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {lang === 'de' ? 'PDF-Export-Zentrum' : 'PDF Export Center'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {lang === 'de'
              ? 'Erstellen Sie druckfertige A4-Handouts, 30-MCQ-Prüfungsbögen mit Antwortbogen & Kandidatendaten sowie Vokabel-Prüfungs-PDFs.'
              : 'Generate printable A4 study handouts, 30-MCQ exam papers with candidate details & answer sheets (Antwortbogen), and vocabulary exam PDFs.'}
          </p>
        </section>

        {/* Candidate Details for Exam PDFs */}
        <CandidateDetailsForm
          candidate={candidateDetails}
          onChange={updateCandidateDetails}
          lang={lang}
          compact
          defaultCollapsed
        />

        {lastExport && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {lang === 'de' ? 'Download gestartet:' : 'Downloaded:'}{' '}
                <span className="font-mono">{lastExport.fileName}</span>
              </span>
            </div>
            <span className="tabular-nums opacity-85">
              {lastExport.pageCount} {lang === 'de' ? 'Seiten' : 'pages'} ·{' '}
              {lastExport.fileSizeFormatted}
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            {errorMsg}
          </div>
        )}

        {/* Featured Full Compendium Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {lang === 'de' ? 'GESAMTAUSGABE · A4 PDF' : 'COMPLETE COMPENDIUM · A4 PDF'}
                </p>
                <h2 className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">
                  {lang === 'de'
                    ? 'German Language Grammar (A1–B1 Komplett)'
                    : 'German Language Grammar (Complete A1–B1)'}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                  {ALL_GRAMMAR_TOPICS.length} {lang === 'de' ? 'Themen' : 'topics'} ·{' '}
                  {totalSubtopics} {lang === 'de' ? 'Unterpunkte' : 'subtopics'} ·{' '}
                  {lang === 'de'
                    ? 'inkl. Tabellen, Prüfungsfallen & eigener Notizen'
                    : 'includes reference tables, exam traps & your saved notes'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                runExport(() =>
                  exportGrammarPdf('ALL', lang, undefined, undefined, progress.personalNotes)
                )
              }
              className="btn-accent-primary inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition"
            >
              <Download className="h-4 w-4" />
              <span>{lang === 'de' ? 'Gesamt-PDF laden' : 'Download Full PDF'}</span>
            </button>
          </div>
        </section>

        {/* Level Handouts + Personal Notes */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {GRAMMAR_LEVELS.map((meta) => {
            const topics = GRAMMAR_TOPICS_BY_LEVEL[meta.level];
            const subCount = topics.reduce((s, t) => s + t.subtopics.length, 0);
            return (
              <div
                key={meta.level}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <p className={`text-xs font-extrabold ${LEVEL_ACCENT_TEXT[meta.level]}`}>
                    {meta.level}
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    {lang === 'de' ? meta.titleDe : meta.titleEn}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {topics.length} {lang === 'de' ? 'Themen' : 'topics'} · {subCount}{' '}
                    {lang === 'de' ? 'Unterpunkte' : 'subtopics'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    runExport(() =>
                      exportGrammarPdf(meta.level, lang, undefined, undefined, progress.personalNotes)
                    )
                  }
                  className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{lang === 'de' ? `${meta.level}-Handout` : `${meta.level} Handout PDF`}</span>
                </button>
              </div>
            );
          })}

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 dark:text-amber-400">
                <StickyNote className="h-3.5 w-3.5" />
                <span>{lang === 'de' ? 'NOTIZEN' : 'NOTES'}</span>
              </p>
              <h3 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                {lang === 'de' ? 'Meine Notizen PDF' : 'Personal Notes PDF'}
              </h3>
              <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {personalNotesEntries.length}{' '}
                {lang === 'de' ? 'gespeicherte Einträge' : 'saved entries'}
              </p>
            </div>

            <button
              type="button"
              disabled={personalNotesEntries.length === 0}
              onClick={() => runExport(() => exportPersonalNotesPdf(personalNotesEntries, lang))}
              className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{lang === 'de' ? 'Notizen exportieren' : 'Export Notes PDF'}</span>
            </button>
          </div>
        </section>

        {/* Per-Topic Grammar Exam & Notes PDFs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {lang === 'de'
                  ? 'Grammatik-Themen: Prüfungsbögen (30 MCQ) & Notizen'
                  : 'Grammar Topics: Exam Papers (30 MCQs) & Notes PDFs'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {lang === 'de'
                  ? 'Laden Sie gezielt Prüfungsbögen mit Kandidatendaten, Lösungsschlüssel oder Lernnotizen herunter.'
                  : 'Download printable exam papers with candidate details & answer grids, answer keys, or study notes.'}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
              {(['ALL', 'A1', 'A2', 'B1'] as LevelFilter[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    levelFilter === lvl
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {lvl === 'ALL' ? (lang === 'de' ? 'Alle' : 'All') : lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {visibleTopics.map((topic) => {
              const examCount = getExamQuestions(topic).length;
              return (
                <div
                  key={topic.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-extrabold tabular-nums ${LEVEL_ACCENT_TEXT[topic.level]}`}>
                        {topic.level}.{topic.topicNumber}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {lang === 'de' ? topic.titleDe : topic.titleEn}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {topic.subtopics.length} {lang === 'de' ? 'Unterpunkte' : 'subtopics'} ·{' '}
                      {examCount} {lang === 'de' ? 'MCQ-Fragen' : 'exam MCQs'}
                    </p>
                  </div>

                  <div className="flex flex-wrap shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTopicExam(topic, 'EXAM')}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/50"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>{lang === 'de' ? 'Prüfung PDF' : 'Exam PDF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTopicExam(topic, 'ANSWERS')}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{lang === 'de' ? 'Lösung PDF' : 'Answers PDF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTopicNotes(topic)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{lang === 'de' ? 'Notizen' : 'Notes'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Vocabulary PDF Sheets & Per-Pack Exam PDFs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {lang === 'de' ? 'Wortschatz-PDFs & Vokabelprüfungen (A1–B1)' : 'Vocabulary Sheets & Exam PDFs (A1–B1)'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {lang === 'de'
                ? 'Druckfertige A4-Vokabellisten sowie 30-MCQ-Wortschatzprüfungen mit Lösungsschlüssel.'
                : 'Printable A4 vocabulary word lists plus 30-MCQ vocabulary exam papers and answer keys.'}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {GRAMMAR_LEVELS.map((meta) => {
              const packs = VOCAB_PACKS_BY_LEVEL[meta.level];
              const wordCount = packs.reduce((sum, p) => sum + p.entries.length, 0);
              return (
                <div
                  key={`vocab-${meta.level}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                >
                  <div>
                    <p className={`text-xs font-extrabold ${LEVEL_ACCENT_TEXT[meta.level]}`}>
                      {meta.level} {lang === 'de' ? 'Wortschatz' : 'Vocabulary'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {packs.length} {lang === 'de' ? 'Pakete' : 'packs'} · {wordCount}{' '}
                      {lang === 'de' ? 'Wörter' : 'words'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runExport(() =>
                        exportVocabularyPdf(packs, meta.level, lang, meta.level)
                      )
                    }
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {lang === 'de' ? 'Einzelne Wortschatz-Prüfungen' : 'Per-Pack Vocabulary Exam & Answer PDFs'}
            </p>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
              {(['A1', 'A2', 'B1', 'ALL'] as LevelFilter[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setVocabFilter(lvl)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    vocabFilter === lvl
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {lvl === 'ALL' ? (lang === 'de' ? 'Alle' : 'All') : lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
            {visibleVocabPacks.map((pack) => (
              <div
                key={pack.id}
                className="flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`font-extrabold tabular-nums ${LEVEL_ACCENT_TEXT[pack.level]}`}>
                      {pack.level}.{pack.packNumber}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {lang === 'de' ? pack.titleDe : pack.titleEn}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    {pack.entries.length} {lang === 'de' ? 'Wörter' : 'words'} · 30{' '}
                    {lang === 'de' ? 'MCQ-Fragen' : 'exam MCQs'}
                  </p>
                </div>
                <div className="flex flex-wrap shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleVocabExam(pack, 'EXAM')}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>{lang === 'de' ? 'Prüfung PDF' : 'Exam PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVocabExam(pack, 'ANSWERS')}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{lang === 'de' ? 'Lösung PDF' : 'Answers PDF'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
