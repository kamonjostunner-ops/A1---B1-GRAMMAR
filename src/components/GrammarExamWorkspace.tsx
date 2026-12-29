import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  FileText,
  Flag,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useGrammar } from '../context/GrammarContext';
import { exportGrammarExamPdf } from '../services/grammarPdfGenerator';
import {
  GrammarExamSubmission,
  GrammarQuizQuestion,
  GrammarTopic,
} from '../types/grammar';
import { CandidateDetailsForm } from './CandidateDetailsForm';

export type ExamWorkspaceMode = 'EXAM' | 'SOLUTIONS' | 'EDITOR' | 'PREVIEW';

interface GrammarExamWorkspaceProps {
  topic: GrammarTopic;
  initialMode: ExamWorkspaceMode;
  initialEditorTab?: 'QUESTIONS' | 'NOTES';
  initialNoteKey?: string;
  initialNoteLabel?: string;
  onClose: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const LEVEL_BADGE_CLASS: Record<string, string> = {
  A1: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  A2: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  B1: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800',
};

function cloneQuestions(qs: GrammarQuizQuestion[]): GrammarQuizQuestion[] {
  return qs.map((q) => ({ ...q, options: [...q.options] }));
}

export const GrammarExamWorkspace: React.FC<GrammarExamWorkspaceProps> = ({
  topic,
  initialMode,
  initialEditorTab = 'QUESTIONS',
  initialNoteKey,
  initialNoteLabel,
  onClose,
}) => {
  const {
    settings,
    progress,
    candidateDetails,
    updateCandidateDetails,
    customExamQuestions,
    getExamQuestions,
    saveCustomExamQuestions,
    resetCustomExamQuestions,
    examSubmissions,
    saveExamSubmission,
    recordQuizScore,
    markTopicStudied,
    savePersonalNote,
    deletePersonalNote,
    playAudio,
  } = useGrammar();

  const lang = settings.appLanguage;
  const isDe = lang === 'de';

  const questions = useMemo(
    () => getExamQuestions(topic),
    [getExamQuestions, topic]
  );
  const existingSubmission = examSubmissions[topic.id];
  const hasCustomQuestions = Boolean(customExamQuestions[topic.id]?.length);

  const [mode, setMode] = useState<ExamWorkspaceMode>(initialMode);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // EXAM state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [showUnansweredWarning, setShowUnansweredWarning] = useState(false);
  const [justSubmitted, setJustSubmitted] =
    useState<GrammarExamSubmission | null>(null);

  // EDITOR state
  const [editorTab, setEditorTab] = useState<'QUESTIONS' | 'NOTES'>(
    initialEditorTab
  );
  const [draftQuestions, setDraftQuestions] = useState<GrammarQuizQuestion[]>(
    () => cloneQuestions(questions)
  );
  const [editingQuestionIdx, setEditingQuestionIdx] = useState<number>(0);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const noteKey = initialNoteKey || topic.id;
  const noteLabel =
    initialNoteLabel ||
    `${topic.level} · ${topic.topicNumber}. ${isDe ? topic.titleDe : topic.titleEn}`;
  const [noteDraft, setNoteDraft] = useState(
    () => progress.personalNotes[noteKey] || ''
  );

  // PREVIEW state
  const [previewDoc, setPreviewDoc] = useState<'EXAM' | 'ANSWERS'>('EXAM');

  const activeQuestion = questions[currentIndex] || questions[0];
  const answeredCount = questions.reduce(
    (sum, q) => (answers[q.id] !== undefined ? sum + 1 : sum),
    0
  );
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = questions.reduce(
    (sum, q) => (flaggedIds[q.id] ? sum + 1 : sum),
    0
  );

  const notify = (
    text: string,
    type: 'success' | 'error' | 'info' = 'success'
  ) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    setShowUnansweredWarning(false);
  };

  const handleToggleFlag = (questionId: string) => {
    setFlaggedIds((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const finalizeSubmission = () => {
    const total = questions.length;
    const correct = questions.reduce(
      (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
      0
    );
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    const submission: GrammarExamSubmission = {
      topicId: topic.id,
      answers: { ...answers },
      candidate: { ...candidateDetails },
      correct,
      total,
      percentage,
      submittedAt: Date.now(),
    };
    saveExamSubmission(submission);
    recordQuizScore(topic.id, correct, total);
    if (percentage >= 60 && !topic.id.startsWith('vocab-')) {
      markTopicStudied(topic.id);
    }
    setJustSubmitted(submission);
    setShowUnansweredWarning(false);
    notify(
      isDe
        ? `Prüfung abgegeben: ${correct}/${total} (${percentage}%)`
        : `Exam submitted: ${correct}/${total} (${percentage}%)`,
      percentage >= 60 ? 'success' : 'info'
    );
  };

  const handleSubmitClick = () => {
    if (unansweredCount > 0 && !showUnansweredWarning) {
      setShowUnansweredWarning(true);
      return;
    }
    finalizeSubmission();
  };

  const handleRetake = () => {
    setAnswers({});
    setFlaggedIds({});
    setCurrentIndex(0);
    setShowUnansweredWarning(false);
    setJustSubmitted(null);
    setMode('EXAM');
  };

  const handleDownloadPdf = (pdfMode: 'EXAM' | 'ANSWERS') => {
    try {
      const result = exportGrammarExamPdf(
        topic,
        questions,
        lang,
        pdfMode,
        candidateDetails,
        justSubmitted || existingSubmission
      );
      notify(
        isDe
          ? `PDF erstellt: ${result.fileName}`
          : `PDF exported: ${result.fileName}`,
        'success'
      );
    } catch {
      notify(
        isDe
          ? 'PDF konnte nicht erstellt werden.'
          : 'Could not export PDF.',
        'error'
      );
    }
  };

  // Editor handlers
  const switchToEditor = (tab?: 'QUESTIONS' | 'NOTES') => {
    setDraftQuestions(cloneQuestions(questions));
    setEditingQuestionIdx(0);
    setConfirmResetOpen(false);
    if (tab) setEditorTab(tab);
    setMode('EDITOR');
  };

  const updateDraftField = (
    idx: number,
    updater: (q: GrammarQuizQuestion) => GrammarQuizQuestion
  ) => {
    setDraftQuestions((prev) =>
      prev.map((q, i) => (i === idx ? updater(q) : q))
    );
  };

  const handleAddQuestion = () => {
    const newQ: GrammarQuizQuestion = {
      id: `${topic.id}-custom-${Date.now()}`,
      promptEn: 'Choose the correct option.',
      promptDe: 'Wählen Sie die richtige Option.',
      sentence: '',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
      explanationEn: '',
      explanationDe: '',
    };
    setDraftQuestions((prev) => {
      const next = [...prev, newQ];
      setEditingQuestionIdx(next.length - 1);
      return next;
    });
  };

  const handleDeleteQuestion = (idx: number) => {
    if (draftQuestions.length <= 1) return;
    setDraftQuestions((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      setEditingQuestionIdx((cur) => Math.max(0, Math.min(cur, next.length - 1)));
      return next;
    });
  };

  const handleSaveQuestions = () => {
    const cleaned = draftQuestions.map((q) => ({
      ...q,
      promptEn: q.promptEn.trim() || q.promptDe.trim() || 'Question',
      promptDe: q.promptDe.trim() || q.promptEn.trim() || 'Frage',
      options: q.options.map((o) => o.trim() || '—'),
      correctIndex: Math.max(0, Math.min(q.correctIndex, q.options.length - 1)),
    }));
    saveCustomExamQuestions(topic.id, cleaned);
    setCurrentIndex(0);
    notify(
      isDe
        ? `${cleaned.length} Prüfungsfragen gespeichert.`
        : `Saved ${cleaned.length} exam questions.`,
      'success'
    );
  };

  const handleResetQuestionsConfirm = () => {
    resetCustomExamQuestions(topic.id);
    setConfirmResetOpen(false);
    setMode('SOLUTIONS');
    notify(
      isDe
        ? 'Standardfragen (30 MCQs) wiederhergestellt.'
        : 'Restored default 30 exam questions.',
      'info'
    );
  };

  const handleSaveNote = () => {
    if (noteDraft.trim()) {
      savePersonalNote(noteKey, noteDraft.trim());
      notify(isDe ? 'Notiz gespeichert.' : 'Note saved.', 'success');
    } else {
      deletePersonalNote(noteKey);
      notify(isDe ? 'Notiz gelöscht.' : 'Note cleared.', 'info');
    }
  };

  const activeDraftQ = draftQuestions[editingQuestionIdx] || draftQuestions[0];
  const submissionToShow = justSubmitted || existingSubmission;
  const candidateFullName = [candidateDetails.firstName, candidateDetails.lastName]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-0 sm:p-4">
      <div className="flex flex-col w-full h-full sm:h-[92vh] sm:max-w-5xl bg-slate-50 dark:bg-slate-950 sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Top Header */}
        <header className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                    LEVEL_BADGE_CLASS[topic.level] || LEVEL_BADGE_CLASS.A1
                  }`}
                >
                  {topic.level} · {String(topic.topicNumber).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {questions.length} {isDe ? 'MCQ-Fragen' : 'MCQ Questions'}
                </span>
                {hasCustomQuestions && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    {isDe ? 'Bearbeitet' : 'Custom'}
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 truncate mt-1">
                {isDe ? topic.titleDe : topic.titleEn}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={isDe ? 'Schließen' : 'Close'}
              className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mode Tabs + PDF Quick Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  {
                    id: 'EXAM' as const,
                    label: isDe ? 'Prüfung' : 'Start Exam',
                    icon: Play,
                  },
                  {
                    id: 'SOLUTIONS' as const,
                    label: isDe ? 'Lösungen' : 'Solutions',
                    icon: CheckCircle2,
                  },
                  {
                    id: 'EDITOR' as const,
                    label: 'Editor',
                    icon: Edit3,
                  },
                  {
                    id: 'PREVIEW' as const,
                    label: isDe ? 'Vorschau' : 'Preview',
                    icon: Eye,
                  },
                ]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === 'EDITOR') {
                        switchToEditor();
                      } else {
                        setMode(tab.id);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border ${
                      active
                        ? 'bg-[#1B3370] text-white border-[#1B3370]'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleDownloadPdf('EXAM')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#FFF5F5] hover:bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA] dark:bg-rose-950/40 dark:hover:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800/60 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                {isDe ? 'Prüfung PDF' : 'Exam PDF'}
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPdf('ANSWERS')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] border border-[#A7F3D0] dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800/60 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isDe ? 'Lösung PDF' : 'Answers PDF'}
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`mt-2.5 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800'
                  : statusMessage.type === 'error'
                  ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800'
                  : 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
          )}
        </header>

        {/* Scrollable Body */}
        <main className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {/* ===================== EXAM MODE ===================== */}
          {mode === 'EXAM' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <CandidateDetailsForm
                candidate={candidateDetails}
                onChange={updateCandidateDetails}
                lang={lang}
                level={topic.level}
                compact
                defaultCollapsed={Boolean(candidateFullName)}
              />

              {justSubmitted ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          justSubmitted.percentage >= 60
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {justSubmitted.percentage >= 60 ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {justSubmitted.percentage >= 60
                          ? isDe
                            ? 'Bestanden (≥ 60%)'
                            : 'Passed (≥ 60%)'
                          : isDe
                          ? 'Nicht bestanden (< 60%)'
                          : 'Needs Review (< 60%)'}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 mt-2">
                        {justSubmitted.correct} / {justSubmitted.total}{' '}
                        <span className="text-lg font-bold text-slate-500 dark:text-slate-400">
                          ({justSubmitted.percentage}%)
                        </span>
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {candidateFullName
                          ? `${isDe ? 'Teilnehmer/in' : 'Candidate'}: ${candidateFullName}`
                          : isDe
                          ? 'Kein Teilnehmername angegeben'
                          : 'No candidate name entered'}
                        {candidateDetails.candidateId
                          ? ` · ID: ${candidateDetails.candidateId}`
                          : ''}
                        {candidateDetails.examCenter
                          ? ` · ${candidateDetails.examCenter}`
                          : ''}
                        {candidateDetails.examDate
                          ? ` · ${candidateDetails.examDate}`
                          : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setMode('SOLUTIONS')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#1B3370] text-white hover:bg-[#15285a] transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {isDe ? 'Lösungen ansehen' : 'View Solutions'}
                      </button>
                      <button
                        type="button"
                        onClick={handleRetake}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        {isDe ? 'Wiederholen' : 'Retake Exam'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf('EXAM')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#FFF5F5] text-[#991B1B] border border-[#FECACA] dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-800/60"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        {isDe ? 'Prüfung PDF' : 'Exam PDF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf('ANSWERS')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800/60"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isDe ? 'Lösung PDF' : 'Answers PDF'}
                      </button>
                    </div>
                  </div>

                  {/* Quick Result Grid */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      {isDe ? 'Übersicht pro Frage' : 'Question Breakdown'}
                    </p>
                    <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
                      {questions.map((q, idx) => {
                        const userAns = justSubmitted.answers[q.id];
                        const isRight = userAns === q.correctIndex;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setMode('SOLUTIONS')}
                            className={`h-9 rounded-lg text-xs font-bold border transition-colors ${
                              isRight
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                                : 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Progress & Question Navigator */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span>
                          {isDe ? 'Beantwortet' : 'Answered'}:{' '}
                          <strong className="text-slate-900 dark:text-slate-100">
                            {answeredCount}/{questions.length}
                          </strong>
                        </span>
                        <span>
                          {isDe ? 'Markiert' : 'Flagged'}:{' '}
                          <strong className="text-amber-600 dark:text-amber-400">
                            {flaggedCount}
                          </strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleSubmitClick}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isDe ? 'Prüfung abgeben' : 'Submit Exam'}
                      </button>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-3">
                      <div
                        className="h-full bg-[#1B3370] dark:bg-sky-500 transition-all duration-300"
                        style={{
                          width: `${
                            questions.length > 0
                              ? (answeredCount / questions.length) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
                      {questions.map((q, idx) => {
                        const isActive = idx === currentIndex;
                        const isAnswered = answers[q.id] !== undefined;
                        const isFlagged = Boolean(flaggedIds[q.id]);
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setCurrentIndex(idx)}
                            className={`relative h-8 rounded-lg text-[11px] font-bold border transition-all ${
                              isActive
                                ? 'bg-[#1B3370] text-white border-[#1B3370] ring-2 ring-[#1B3370]/25'
                                : isFlagged
                                ? 'bg-amber-100 text-amber-900 border-amber-400 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700'
                                : isAnswered
                                ? 'bg-sky-50 text-sky-900 border-sky-300 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800'
                                : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 hover:border-slate-400'
                            }`}
                          >
                            {idx + 1}
                            {isFlagged && (
                              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {showUnansweredWarning && unansweredCount > 0 && (
                    <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <div>
                          <p className="font-bold">
                            {isDe
                              ? `${unansweredCount} Frage(n) noch nicht beantwortet.`
                              : `${unansweredCount} question(s) are still unanswered.`}
                          </p>
                          <p className="opacity-90 mt-0.5">
                            {isDe
                              ? 'Unbeantwortete Fragen werden als falsch gewertet. Trotzdem abgeben?'
                              : 'Unanswered questions count as incorrect. Submit anyway?'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowUnansweredWarning(false)}
                          className="px-3 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200"
                        >
                          {isDe ? 'Zurück' : 'Keep Working'}
                        </button>
                        <button
                          type="button"
                          onClick={finalizeSubmission}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white"
                        >
                          {isDe ? 'Trotzdem abgeben' : 'Submit Anyway'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Active Question Card */}
                  {activeQuestion && (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {isDe ? 'Frage' : 'Question'} {currentIndex + 1} /{' '}
                          {questions.length}
                        </span>
                        <div className="flex items-center gap-2">
                          {activeQuestion.sentence && (
                            <button
                              type="button"
                              onClick={() =>
                                playAudio(
                                  `exam-q-${activeQuestion.id}`,
                                  activeQuestion.sentence || ''
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 hover:bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 border border-sky-200 dark:border-sky-800 transition-colors"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              {isDe ? 'Vorlesen' : 'Listen'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleFlag(activeQuestion.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                              flaggedIds[activeQuestion.id]
                                ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700'
                                : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <Flag className="w-3.5 h-3.5" />
                            {flaggedIds[activeQuestion.id]
                              ? isDe
                                ? 'Markiert'
                                : 'Flagged'
                              : isDe
                              ? 'Markieren'
                              : 'Flag'}
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                        {isDe ? activeQuestion.promptDe : activeQuestion.promptEn}
                      </h3>

                      {activeQuestion.sentence && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">
                          {activeQuestion.sentence}
                        </div>
                      )}

                      <div className="space-y-2.5 pt-1">
                        {activeQuestion.options.map((opt, optIdx) => {
                          const selected = answers[activeQuestion.id] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                handleSelectOption(activeQuestion.id, optIdx)
                              }
                              className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                                selected
                                  ? 'border-[#1B3370] bg-[#1B3370]/5 dark:border-sky-400 dark:bg-sky-950/40'
                                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                              }`}
                            >
                              <span
                                className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold border ${
                                  selected
                                    ? 'bg-[#1B3370] text-white border-[#1B3370] dark:bg-sky-500 dark:border-sky-500'
                                    : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {OPTION_LETTERS[optIdx] || optIdx + 1}
                              </span>
                              <span className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">
                                {opt}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          disabled={currentIndex === 0}
                          onClick={() =>
                            setCurrentIndex((i) => Math.max(0, i - 1))
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          {isDe ? 'Zurück' : 'Previous'}
                        </button>

                        {currentIndex < questions.length - 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setCurrentIndex((i) =>
                                Math.min(questions.length - 1, i + 1)
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#1B3370] hover:bg-[#15285a] text-white transition-colors"
                          >
                            {isDe ? 'Weiter' : 'Next'}
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSubmitClick}
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {isDe ? 'Abgeben' : 'Submit Exam'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ===================== SOLUTIONS MODE ===================== */}
          {mode === 'SOLUTIONS' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              {/* Candidate + Summary Banner */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    {isDe
                      ? `Lösungsschlüssel (${questions.length} Fragen)`
                      : `Answer Key & Explanations (${questions.length} Questions)`}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {candidateFullName
                      ? `${isDe ? 'Teilnehmer/in' : 'Candidate'}: ${candidateFullName}`
                      : isDe
                      ? 'Teilnehmerdaten können im Prüfungsbereich eingegeben werden.'
                      : 'Add candidate details in the Exam tab to personalize PDFs.'}
                    {candidateDetails.candidateId
                      ? ` · ID: ${candidateDetails.candidateId}`
                      : ''}
                  </p>
                </div>
                {submissionToShow && (
                  <div className="shrink-0 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isDe ? 'Letztes Ergebnis' : 'Latest Attempt'}
                    </p>
                    <p className="text-base font-black text-slate-900 dark:text-slate-100">
                      {submissionToShow.correct}/{submissionToShow.total} (
                      {submissionToShow.percentage}%)
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {questions.map((q, idx) => {
                  const userAns = submissionToShow?.answers[q.id];
                  const hasUserAns = userAns !== undefined;
                  const userRight = hasUserAns && userAns === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="shrink-0 w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-extrabold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              {isDe ? q.promptDe : q.promptEn}
                            </p>
                            {q.sentence && (
                              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 font-medium">
                                {q.sentence}
                              </p>
                            )}
                          </div>
                        </div>
                        {hasUserAns && (
                          <span
                            className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              userRight
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            }`}
                          >
                            {userRight ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3" />
                            )}
                            {userRight
                              ? isDe
                                ? 'Richtig'
                                : 'Correct'
                              : isDe
                              ? 'Falsch'
                              : 'Wrong'}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                        {q.options.map((opt, optIdx) => {
                          const isCorrect = optIdx === q.correctIndex;
                          const isUserChoice = hasUserAns && optIdx === userAns;
                          return (
                            <div
                              key={optIdx}
                              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border ${
                                isCorrect
                                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700'
                                  : isUserChoice
                                  ? 'bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-700'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-700'
                              }`}
                            >
                              <span className="font-extrabold">
                                {OPTION_LETTERS[optIdx]}.
                              </span>
                              <span className="flex-1">{opt}</span>
                              {isCorrect && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              )}
                              {isUserChoice && !isCorrect && (
                                <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {(q.explanationDe || q.explanationEn) && (
                        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
                          <span className="font-bold text-amber-800 dark:text-amber-300 mr-1.5">
                            {isDe ? 'Erklärung:' : 'Explanation:'}
                          </span>
                          {isDe
                            ? q.explanationDe || q.explanationEn
                            : q.explanationEn || q.explanationDe}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===================== EDITOR MODE ===================== */}
          {mode === 'EDITOR' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorTab('QUESTIONS')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    editorTab === 'QUESTIONS'
                      ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  {isDe
                    ? `Prüfungsfragen (${draftQuestions.length})`
                    : `Exam Questions (${draftQuestions.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab('NOTES')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    editorTab === 'NOTES'
                      ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {isDe ? 'Persönliche Notizen' : 'Personal Notes'}
                </button>
              </div>

              {editorTab === 'QUESTIONS' ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAddQuestion}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {isDe ? 'Frage hinzufügen' : 'Add Question'}
                      </button>
                      {hasCustomQuestions && !confirmResetOpen && (
                        <button
                          type="button"
                          onClick={() => setConfirmResetOpen(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          {isDe ? 'Zurücksetzen' : 'Reset Default'}
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveQuestions}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {isDe ? 'Änderungen speichern' : 'Save Changes'}
                    </button>
                  </div>

                  {confirmResetOpen && (
                    <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-rose-900 dark:text-rose-200">
                        {isDe
                          ? 'Alle eigenen Änderungen verwerfen und Standard-30-Fragen laden?'
                          : 'Discard custom edits and restore the default 30 questions?'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmResetOpen(false)}
                          className="px-3 py-1 rounded-full font-bold bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200"
                        >
                          {isDe ? 'Abbrechen' : 'Cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={handleResetQuestionsConfirm}
                          className="px-3 py-1 rounded-full font-bold bg-rose-600 text-white"
                        >
                          {isDe ? 'Zurücksetzen' : 'Confirm Reset'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Question selector strip */}
                  <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                    {draftQuestions.map((q, idx) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setEditingQuestionIdx(idx)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold border transition-colors ${
                          idx === editingQuestionIdx
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>

                  {activeDraftQ && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {isDe ? 'Frage bearbeiten' : 'Editing Question'} #
                          {editingQuestionIdx + 1}
                        </span>
                        <button
                          type="button"
                          disabled={draftQuestions.length <= 1}
                          onClick={() => handleDeleteQuestion(editingQuestionIdx)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {isDe ? 'Löschen' : 'Delete'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            Prompt (English)
                          </span>
                          <input
                            type="text"
                            value={activeDraftQ.promptEn}
                            onChange={(e) =>
                              updateDraftField(editingQuestionIdx, (q) => ({
                                ...q,
                                promptEn: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            Aufgabenstellung (Deutsch)
                          </span>
                          <input
                            type="text"
                            value={activeDraftQ.promptDe}
                            onChange={(e) =>
                              updateDraftField(editingQuestionIdx, (q) => ({
                                ...q,
                                promptDe: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                          {isDe ? 'Beispielsatz (optional)' : 'Sentence (optional)'}
                        </span>
                        <input
                          type="text"
                          value={activeDraftQ.sentence || ''}
                          onChange={(e) =>
                            updateDraftField(editingQuestionIdx, (q) => ({
                              ...q,
                              sentence: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                        />
                      </label>

                      <div className="space-y-2">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                          {isDe
                            ? 'Antwortoptionen (richtige Antwort markieren)'
                            : 'Options (select the correct answer)'}
                        </span>
                        {activeDraftQ.options.map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateDraftField(editingQuestionIdx, (q) => ({
                                  ...q,
                                  correctIndex: optIdx,
                                }))
                              }
                              className={`shrink-0 w-8 h-8 rounded-full text-xs font-extrabold border transition-colors ${
                                activeDraftQ.correctIndex === optIdx
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                              }`}
                              title={
                                isDe ? 'Als richtig markieren' : 'Mark correct'
                              }
                            >
                              {OPTION_LETTERS[optIdx]}
                            </button>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                updateDraftField(editingQuestionIdx, (q) => {
                                  const nextOpts = [...q.options];
                                  nextOpts[optIdx] = e.target.value;
                                  return { ...q, options: nextOpts };
                                })
                              }
                              className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            Explanation (English)
                          </span>
                          <textarea
                            rows={2}
                            value={activeDraftQ.explanationEn}
                            onChange={(e) =>
                              updateDraftField(editingQuestionIdx, (q) => ({
                                ...q,
                                explanationEn: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            Erklärung (Deutsch)
                          </span>
                          <textarea
                            rows={2}
                            value={activeDraftQ.explanationDe}
                            onChange={(e) =>
                              updateDraftField(editingQuestionIdx, (q) => ({
                                ...q,
                                explanationDe: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {isDe ? 'Persönliche Lernnotiz' : 'Personal Study Note'}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {noteLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {noteDraft && (
                        <button
                          type="button"
                          onClick={() => {
                            setNoteDraft('');
                            deletePersonalNote(noteKey);
                            notify(
                              isDe ? 'Notiz gelöscht.' : 'Note cleared.',
                              'info'
                            );
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {isDe ? 'Löschen' : 'Clear'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleSaveNote}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {isDe ? 'Speichern' : 'Save Note'}
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={8}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={
                      isDe
                        ? 'Schreibe hier eigene Eselsbrücken, Beispiele oder Prüfungsfallen...'
                        : 'Write your own memory aids, examples, or exam reminders here...'
                    }
                    className="w-full px-3.5 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
                  />
                </div>
              )}
            </div>
          )}

          {/* ===================== PREVIEW MODE (A4) ===================== */}
          {mode === 'PREVIEW' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc('EXAM')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      previewDoc === 'EXAM'
                        ? 'bg-[#991B1B] text-white border-[#991B1B]'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isDe ? 'Prüfungsbogen (A4)' : 'Exam Paper (A4)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc('ANSWERS')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      previewDoc === 'ANSWERS'
                        ? 'bg-[#065F46] text-white border-[#065F46]'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isDe ? 'Lösungsschlüssel (A4)' : 'Answer Key (A4)'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownloadPdf(previewDoc)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-[#1B3370] hover:bg-[#15285a] text-white transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  {previewDoc === 'EXAM'
                    ? isDe
                      ? 'Prüfung PDF herunterladen'
                      : 'Download Exam PDF'
                    : isDe
                    ? 'Lösung PDF herunterladen'
                    : 'Download Answers PDF'}
                </button>
              </div>

              {/* A4 Sheet */}
              <div className="bg-white text-slate-900 rounded-xl shadow-lg border border-slate-300 p-6 sm:p-10 space-y-6">
                {/* Tricolor bar */}
                <div className="h-1.5 w-full flex rounded-full overflow-hidden">
                  <div className="flex-1 bg-slate-900" />
                  <div className="flex-1 bg-rose-600" />
                  <div className="flex-1 bg-amber-400" />
                </div>

                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500">
                      German Language Grammar · {topic.level}{' '}
                      {previewDoc === 'EXAM'
                        ? isDe
                          ? 'Prüfungsbogen'
                          : 'Exam Paper'
                        : isDe
                        ? 'Lösungsschlüssel'
                        : 'Answer Key'}
                    </p>
                    <h3 className="text-xl font-black text-slate-900 mt-1">
                      {topic.topicNumber}. {isDe ? topic.titleDe : topic.titleEn}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {isDe ? topic.titleEn : topic.titleDe} · {questions.length}{' '}
                      {isDe ? 'Multiple-Choice-Fragen' : 'Multiple-Choice Questions'}
                    </p>
                  </div>
                  <div className="text-right text-xs font-bold text-slate-700 bg-slate-100 px-3 py-2 rounded-lg">
                    {questions.length} {isDe ? 'Punkte' : 'Points'} · 60%{' '}
                    {isDe ? 'Bestehensgrenze' : 'Pass'}
                  </div>
                </div>

                {/* Candidate Details Box */}
                <div className="border border-slate-400 rounded-lg overflow-hidden">
                  <div className="bg-slate-100 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-700 border-b border-slate-400">
                    {isDe
                      ? 'Teilnehmerdaten / Candidate Details'
                      : 'Candidate Details / Teilnehmerdaten'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-300 text-xs">
                    {[
                      [isDe ? 'Nachname' : 'Last Name', candidateDetails.lastName],
                      [isDe ? 'Vorname' : 'First Name', candidateDetails.firstName],
                      [
                        isDe ? 'Teilnehmer-Nr.' : 'Candidate ID',
                        candidateDetails.candidateId,
                      ],
                    ].map(([label, val], i) => (
                      <div key={i} className="p-2.5">
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          {label}
                        </span>
                        <span className="block mt-1 font-semibold text-slate-900 border-b border-dotted border-slate-400 min-h-[18px]">
                          {val || ' '}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-slate-300 divide-y sm:divide-y-0 sm:divide-x divide-slate-300 text-xs">
                    {[
                      [
                        isDe ? 'Geburtsdatum' : 'Date of Birth',
                        candidateDetails.birthDate,
                      ],
                      [
                        isDe ? 'Prüfungszentrum' : 'Exam Center',
                        candidateDetails.examCenter,
                      ],
                      [
                        isDe ? 'Prüfungsdatum' : 'Exam Date',
                        candidateDetails.examDate,
                      ],
                    ].map(([label, val], i) => (
                      <div key={i} className="p-2.5">
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          {label}
                        </span>
                        <span className="block mt-1 font-semibold text-slate-900 border-b border-dotted border-slate-400 min-h-[18px]">
                          {val || ' '}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {previewDoc === 'EXAM' ? (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-700">
                    <strong>{isDe ? 'Anweisung:' : 'Instructions:'}</strong>{' '}
                    {isDe
                      ? 'Lesen Sie jede Aufgabe sorgfältig und kreuzen Sie genau eine richtige Antwort (A, B, C oder D) an. Übertragen Sie Ihre Antworten abschließend auf den Antwortbogen.'
                      : 'Read each question carefully and mark exactly one correct option (A, B, C, or D). Transfer your final answers to the answer grid below.'}
                  </div>
                ) : (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-900">
                      <span>
                        {isDe
                          ? 'Kurzübersicht Lösungsschlüssel'
                          : 'Quick Answer Key'}
                      </span>
                      {submissionToShow && (
                        <span>
                          {isDe ? 'Ergebnis' : 'Score'}:{' '}
                          {submissionToShow.correct}/{submissionToShow.total} (
                          {submissionToShow.percentage}%)
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 text-[11px]">
                      {questions.map((q, idx) => (
                        <div
                          key={q.id}
                          className="bg-white border border-emerald-300 rounded px-1.5 py-0.5 text-center font-bold text-emerald-900"
                        >
                          {idx + 1}: {OPTION_LETTERS[q.correctIndex]}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Questions List */}
                <div className="space-y-4">
                  {questions.map((q, idx) => {
                    const userAns = submissionToShow?.answers[q.id];
                    return (
                      <div
                        key={q.id}
                        className="pb-3 border-b border-slate-200 last:border-b-0 space-y-1.5"
                      >
                        <p className="text-xs font-bold text-slate-900">
                          {idx + 1}. {isDe ? q.promptDe : q.promptEn}
                        </p>
                        {q.sentence && (
                          <p className="text-xs text-slate-700 italic">
                            {q.sentence}
                          </p>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                          {q.options.map((opt, optIdx) => {
                            const isCorrect =
                              previewDoc === 'ANSWERS' &&
                              optIdx === q.correctIndex;
                            const isWrongPick =
                              previewDoc === 'ANSWERS' &&
                              userAns !== undefined &&
                              userAns === optIdx &&
                              optIdx !== q.correctIndex;
                            return (
                              <div
                                key={optIdx}
                                className={`flex items-center gap-2 text-xs px-2 py-1 rounded ${
                                  isCorrect
                                    ? 'bg-emerald-100 text-emerald-900 font-bold'
                                    : isWrongPick
                                    ? 'bg-rose-100 text-rose-900 line-through'
                                    : 'text-slate-800'
                                }`}
                              >
                                <span
                                  className={`inline-block w-3.5 h-3.5 rounded-xs border shrink-0 ${
                                    isCorrect
                                      ? 'bg-emerald-600 border-emerald-700'
                                      : 'border-slate-500 bg-white'
                                  }`}
                                />
                                <span>
                                  <strong>{OPTION_LETTERS[optIdx]})</strong>{' '}
                                  {opt}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        {previewDoc === 'ANSWERS' &&
                          (q.explanationDe || q.explanationEn) && (
                            <p className="text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200 mt-1">
                              <strong>
                                {isDe ? 'Erklärung:' : 'Explanation:'}
                              </strong>{' '}
                              {isDe
                                ? q.explanationDe || q.explanationEn
                                : q.explanationEn || q.explanationDe}
                            </p>
                          )}
                      </div>
                    );
                  })}
                </div>

                {/* Antwortbogen Grid for Exam Paper */}
                {previewDoc === 'EXAM' && (
                  <div className="border border-slate-400 rounded-lg p-3 space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                      Antwortbogen / Answer Sheet
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-1.5 text-[11px]">
                      {questions.map((q, idx) => (
                        <div
                          key={q.id}
                          className="flex items-center justify-between border-b border-slate-200 pb-0.5"
                        >
                          <span className="font-bold w-6">{idx + 1}.</span>
                          <div className="flex items-center gap-2">
                            {OPTION_LETTERS.slice(0, q.options.length).map(
                              (letter) => (
                                <span
                                  key={letter}
                                  className="inline-flex items-center gap-0.5 text-[10px]"
                                >
                                  <span className="inline-block w-3 h-3 border border-slate-500 rounded-xs" />
                                  {letter}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
