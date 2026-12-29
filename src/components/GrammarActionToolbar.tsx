import React from 'react';
import {
  Play,
  CheckCircle2,
  FileEdit,
  Printer,
  Eye,
  BookOpen,
} from 'lucide-react';
import { AppLanguage } from '../types/exam';

export type GrammarToolbarVariant = 'sidebar' | 'topic' | 'subtopic';

interface GrammarActionToolbarProps {
  lang: AppLanguage;
  variant?: GrammarToolbarVariant;
  isStudied?: boolean;
  hasPersonalNote?: boolean;
  primaryLabel?: string;
  secondaryLabel?: string;
  editorLabel?: string;
  notesPdfLabel?: string;
  quizPdfLabel?: string;
  previewLabel?: string;
  bookletTitle?: string;
  onPrimaryAction: () => void;
  onSecondaryAction: () => void;
  onOpenEditor: () => void;
  onDownloadNotesPdf: () => void;
  onDownloadQuizPdf: () => void;
  onOpenPreview: () => void;
  onOpenBooklet: () => void;
  className?: string;
}

export const GrammarActionToolbar: React.FC<GrammarActionToolbarProps> = ({
  lang,
  variant = 'topic',
  isStudied = false,
  hasPersonalNote = false,
  primaryLabel,
  secondaryLabel,
  editorLabel,
  notesPdfLabel,
  quizPdfLabel,
  previewLabel,
  bookletTitle,
  onPrimaryAction,
  onSecondaryAction,
  onOpenEditor,
  onDownloadNotesPdf,
  onDownloadQuizPdf,
  onOpenPreview,
  onOpenBooklet,
  className = '',
}) => {
  const isDe = lang === 'de';
  const compact = variant === 'sidebar' || variant === 'subtopic';

  const startExamLabel = primaryLabel || (isDe ? 'Prüfung starten' : 'Start Exam');
  const solutionsLabel = secondaryLabel || (isDe ? 'Lösungen' : 'Solutions');
  const editLabel = editorLabel || 'Editor';
  const examPdfLabel = notesPdfLabel || (isDe ? 'Prüfung PDF' : 'Exam PDF');
  const answersPdfLabel = quizPdfLabel || (isDe ? 'Lösung PDF' : 'Answers PDF');
  const eyeAriaLabel = previewLabel || (isDe ? 'Vorschau' : 'Preview');
  const bookletAriaLabel =
    bookletTitle || (isDe ? 'Lernnotizen & Tabellen' : 'Study Notes & Tables');

  const row1BtnHeight = compact ? 'h-8 px-2.5 text-[11px]' : 'h-10 px-4 text-sm';
  const row2BtnHeight = compact ? 'h-8 px-2 text-[11px]' : 'h-10 px-3 text-sm';
  const squareBtnSize = compact ? 'h-8 w-8' : 'h-10 w-10';
  const iconSize = compact ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const gapCls = compact ? 'gap-1.5' : 'gap-2';

  return (
    <div
      className={`flex flex-col ${compact ? 'gap-1.5' : 'gap-2'} ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Row 1: Primary Navy Start Exam | Outlined Solutions | Soft Amber Editor */}
      <div className={`flex items-center ${gapCls} min-w-0`}>
        <button
          type="button"
          onClick={onPrimaryAction}
          title={startExamLabel}
          className={`flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 ${row1BtnHeight} rounded-full bg-blue-900 hover:bg-blue-800 active:bg-blue-950 text-white font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap`}
        >
          <Play className={`${iconSize} fill-white text-white shrink-0`} />
          <span className="truncate">{startExamLabel}</span>
        </button>

        <button
          type="button"
          onClick={onSecondaryAction}
          title={solutionsLabel}
          className={`shrink-0 inline-flex items-center justify-center gap-1.5 ${row1BtnHeight} rounded-full border transition-colors font-medium cursor-pointer whitespace-nowrap ${
            isStudied
              ? 'border-emerald-300 bg-emerald-50/60 text-emerald-900 hover:bg-emerald-100/70 dark:border-emerald-700/70 dark:bg-emerald-950/40 dark:text-emerald-200 dark:hover:bg-emerald-900/50'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <CheckCircle2
            className={`${iconSize} text-emerald-600 dark:text-emerald-400 shrink-0`}
          />
          <span>{solutionsLabel}</span>
        </button>

        <button
          type="button"
          onClick={onOpenEditor}
          title={editLabel}
          className={`shrink-0 relative inline-flex items-center justify-center gap-1.5 ${row1BtnHeight} rounded-full border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold transition-colors cursor-pointer whitespace-nowrap dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-900/50`}
        >
          <FileEdit
            className={`${iconSize} text-amber-600 dark:text-amber-400 shrink-0`}
          />
          <span>{editLabel}</span>
          {hasPersonalNote && (
            <span
              className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {/* Row 2: Exam PDF | Answers PDF | Purple Eye (icon-only) | Amber BookOpen (icon-only) */}
      <div className={`flex items-center ${gapCls} min-w-0`}>
        <button
          type="button"
          onClick={onDownloadNotesPdf}
          title={examPdfLabel}
          className={`flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 ${row2BtnHeight} rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-100/80 text-red-700 font-semibold transition-colors cursor-pointer whitespace-nowrap dark:border-red-800/70 dark:bg-red-950/35 dark:text-red-300 dark:hover:bg-red-900/45`}
        >
          <Printer className={`${iconSize} shrink-0`} />
          <span className="truncate">{examPdfLabel}</span>
        </button>

        <button
          type="button"
          onClick={onDownloadQuizPdf}
          title={answersPdfLabel}
          className={`flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 ${row2BtnHeight} rounded-xl border border-emerald-300 bg-emerald-50/80 hover:bg-emerald-100/80 text-emerald-800 font-semibold transition-colors cursor-pointer whitespace-nowrap dark:border-emerald-700/70 dark:bg-emerald-950/35 dark:text-emerald-300 dark:hover:bg-emerald-900/45`}
        >
          <CheckCircle2
            className={`${iconSize} text-emerald-600 dark:text-emerald-400 shrink-0`}
          />
          <span className="truncate">{answersPdfLabel}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPreview}
          title={eyeAriaLabel}
          aria-label={eyeAriaLabel}
          className={`shrink-0 ${squareBtnSize} inline-flex items-center justify-center rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 transition-colors cursor-pointer dark:border-purple-800/70 dark:bg-purple-950/40 dark:text-purple-300 dark:hover:bg-purple-900/50`}
        >
          <Eye className={iconSize} />
        </button>

        <button
          type="button"
          onClick={onOpenBooklet}
          title={bookletAriaLabel}
          aria-label={bookletAriaLabel}
          className={`shrink-0 ${squareBtnSize} inline-flex items-center justify-center rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors cursor-pointer dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50`}
        >
          <BookOpen className={iconSize} />
        </button>
      </div>
    </div>
  );
};
