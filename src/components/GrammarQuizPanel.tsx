import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { AppLanguage } from '../types/exam';
import { GrammarQuizQuestion, GrammarQuizScore } from '../types/grammar';

interface GrammarQuizPanelProps {
  topicId: string;
  questions: GrammarQuizQuestion[];
  lang: AppLanguage;
  bestScore?: GrammarQuizScore;
  isStudied: boolean;
  onComplete: (correct: number, total: number) => void;
  onMarkStudied: () => void;
  onPlayAudio: (id: string, text: string) => void;
}

export const GrammarQuizPanel: React.FC<GrammarQuizPanelProps> = ({
  topicId,
  questions,
  lang,
  bestScore,
  isStudied,
  onComplete,
  onMarkStudied,
  onPlayAudio,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Reset quiz state when switching topics
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
  }, [topicId]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const percentage =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSelect = (qId: string, optionIdx: number) => {
    if (answers[qId] !== undefined) return; // Lock immediately for instant recall feedback
    const next = { ...answers, [qId]: optionIdx };
    setAnswers(next);

    if (Object.keys(next).length === questions.length) {
      const totalRight = questions.reduce(
        (sum, q) => sum + (next[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      setSubmitted(true);
      onComplete(totalRight, questions.length);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      {/* Compact Header & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {lang === 'de' ? 'Interaktives Mini-Quiz' : 'Interactive Mini Practice Quiz'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            {lang === 'de'
              ? 'Wählen Sie eine Antwort pro Frage für sofortiges Feedback und Regel-Erklärung.'
              : 'Select an option on each question for instant feedback and grammar explanations.'}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          <span>
            {answeredCount} / {questions.length}{' '}
            {lang === 'de' ? 'beantwortet' : 'answered'}
          </span>
          {bestScore && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {lang === 'de' ? 'Bestwert:' : 'Best:'} {bestScore.percentage}%
              </span>
            </>
          )}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const chosen = answers[q.id];
          const isAnswered = chosen !== undefined;
          const isCorrect = chosen === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {lang === 'de' ? `Frage ${qIdx + 1}` : `Question ${qIdx + 1}`}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    {lang === 'de' ? q.promptDe : q.promptEn}
                  </p>
                </div>

                {isAnswered && (
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 text-xs font-bold ${
                      isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{lang === 'de' ? 'Richtig' : 'Correct'}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" />
                        <span>{lang === 'de' ? 'Falsch' : 'Incorrect'}</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {q.sentence && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
                  <p className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
                    {q.sentence}
                  </p>
                  {isAnswered && (
                    <button
                      type="button"
                      onClick={() =>
                        onPlayAudio(
                          `quiz_${q.id}`,
                          q.sentence!.replace('___', q.options[q.correctIndex])
                        )
                      }
                      className="shrink-0 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-blue-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      title={lang === 'de' ? 'Lösung anhören' : 'Listen to complete sentence'}
                      aria-label={lang === 'de' ? 'Lösung anhören' : 'Listen to complete sentence'}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}

              <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => {
                  const isThisChosen = chosen === oIdx;
                  const isThisCorrect = q.correctIndex === oIdx;

                  let btnStyle =
                    'border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-blue-950/30';

                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-200';
                    } else if (isThisChosen && !isThisCorrect) {
                      btnStyle =
                        'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200';
                    } else {
                      btnStyle =
                        'border-slate-200/70 bg-slate-50/60 text-slate-400 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(q.id, oIdx)}
                      className={`flex min-h-[42px] items-center gap-2.5 rounded-lg border px-3.5 py-2 text-left text-xs transition ${btnStyle} ${
                        !isAnswered ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-bold opacity-70">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      <span className="min-w-0 flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {lang === 'de' ? 'Erklärung: ' : 'Rule: '}
                  </span>
                  {lang === 'de' ? q.explanationDe : q.explanationEn}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Completion Summary */}
      {submitted && (
        <div
          className={`flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between ${
            percentage >= 70
              ? 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/30'
              : 'border-amber-300 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/30'
          }`}
        >
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
              {lang === 'de'
                ? `Ergebnis: ${correctCount} von ${questions.length} richtig (${percentage}%)`
                : `Result: ${correctCount} of ${questions.length} correct (${percentage}%)`}
            </p>
            <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
              {percentage >= 70
                ? lang === 'de'
                  ? 'Starkes Ergebnis! Sie beherrschen dieses Thema sicher.'
                  : 'Strong result! You have a solid grasp of this topic.'
                : lang === 'de'
                ? 'Sehen Sie sich die Tabellen & Prüfungsfallen noch einmal an und versuchen Sie es erneut.'
                : 'Review the reference tables and exam traps above, then try again.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {percentage >= 70 && !isStudied && (
              <button
                type="button"
                onClick={onMarkStudied}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{lang === 'de' ? 'Als gelernt markieren' : 'Mark as Studied'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{lang === 'de' ? 'Nochmal üben' : 'Retry Quiz'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
