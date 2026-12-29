import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  FileEdit,
  Play,
  Printer,
} from 'lucide-react';

export interface GrammarActionToolbarProps {
  lang: 'en' | 'de';
  variant?: 'topic' | 'sidebar' | 'subtopic';
  isStudied?: boolean;
  hasPersonalNote?: boolean;
  primaryLabel?: string;
  secondaryLabel?: string;
  editorLabel?: string;
  notesPdfLabel?: string;
  quizPdfLabel?: string;
  previewLabel?: string;
  bookletTitle?: string;
  onPrimaryAction: (e: React.MouseEvent) => void;
  onSecondaryAction: (e: React.MouseEvent) => void;
  onOpenEditor: (e: React.MouseEvent) => void;
  onDownloadNotesPdf: (e: React.MouseEvent) => void;
  onDownloadQuizPdf: (e: React.MouseEvent) => void;
  onOpenPreview: (e: React.MouseEvent) => void;
  onOpenBooklet: (e: React.MouseEvent) => void;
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
  className,
}) => {
  const isCompact = variant === 'sidebar' || variant === 'subtopic';
  const containerClass =
    className ??
    (isCompact
      ? 'mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5'
      : 'mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5');

  const row1BtnPad = isCompact ? 'px-2 py-1.5 text-[11px]' : 'px-3 py-2 text-xs';
  const row1SidePad = isCompact ? 'px-2 py-1.5 text-[11px]' : 'px-2.5 py-2 text-xs';
  const row2Pad = isCompact ? 'px-1.5 py-1 text-[11px]' : 'px-2 py-1.5 text-xs';

  const resolvedPrimary =
    primaryLabel ||
    (variant === 'subtopic'
      ? lang === 'de'
        ? 'Anhören'
        : 'Listen'
      : variant === 'sidebar'
      ? lang === 'de'
        ? 'Öffnen'
        : 'Study'
      : lang === 'de'
      ? 'Lernnotizen'
      : 'Start Study');

  const resolvedSecondary =
    secondaryLabel ||
    (variant === 'subtopic'
      ? isStudied
        ? lang === 'de'
          ? 'Gelernt'
          : 'Done'
        : lang === 'de'
        ? 'Erledigt'
        : 'Mark Done'
      : variant === 'sidebar'
      ? isStudied
        ? lang === 'de'
          ? 'Gelernt'
          : 'Studied'
        : lang === 'de'
        ? 'Quiz'
        : 'Quiz'
      : isStudied
      ? lang === 'de'
        ? 'Gelernt'
        : 'Studied'
      : lang === 'de'
      ? 'Quiz'
      : 'Quiz');

  const resolvedEditor =
    editorLabel ||
    (hasPersonalNote
      ? lang === 'de'
        ? 'Notiz *'
        : 'Editor *'
      : 'Editor');

  const resolvedNotesPdf =
    notesPdfLabel ||
    (variant === 'sidebar'
      ? lang === 'de'
        ? 'PDF'
        : 'Notes PDF'
      : lang === 'de'
      ? 'Notizen PDF'
      : 'Notes PDF');

  const resolvedQuizPdf =
    quizPdfLabel ||
    (variant === 'sidebar'
      ? lang === 'de'
        ? 'Quiz PDF'
        : 'Quiz PDF'
      : lang === 'de'
      ? 'Lösung PDF'
      : 'Answers PDF');

  const resolvedPreview = previewLabel || (lang === 'de' ? 'Vorschau' : 'Preview');

  return (
    <div className={containerClass} onClick={(e) => e.stopPropagation()}>
      {/* Row 1: Primary Grammar Study Actions */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onPrimaryAction}
          className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-900 font-bold text-white shadow-xs transition hover:bg-blue-800 whitespace-nowrap ${row1BtnPad}`}
          title={resolvedPrimary}
        >
          <Play className="h-3.5 w-3.5 fill-current shrink-0" />
          <span>{resolvedPrimary}</span>
        </button>

        <button
          type="button"
          onClick={onSecondaryAction}
          className={`flex items-center gap-1 rounded-xl border font-semibold transition whitespace-nowrap ${row1SidePad} ${
            isStudied
              ? 'border-emerald-400 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
          title={resolvedSecondary}
        >
          <CheckCircle2
            className={`h-3.5 w-3.5 shrink-0 ${
              isStudied ? 'text-emerald-600 dark:text-emerald-400' : 'text-emerald-600'
            }`}
          />
          <span>{resolvedSecondary}</span>
        </button>

        <button
          type="button"
          onClick={onOpenEditor}
          className={`flex items-center gap-1 rounded-xl border font-bold transition whitespace-nowrap ${row1SidePad} ${
            hasPersonalNote
              ? 'border-amber-500 bg-amber-100/90 text-amber-950 hover:bg-amber-200 dark:border-amber-600 dark:bg-amber-900/50 dark:text-amber-200'
              : 'border-amber-300/80 bg-amber-50/70 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
          }`}
          title={
            lang === 'de'
              ? 'Persönliche Lernnotizen öffnen & bearbeiten'
              : 'Open personal notes editor'
          }
        >
          <FileEdit className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
          <span>{resolvedEditor}</span>
        </button>
      </div>

      {/* Row 2: Notes PDF, Quiz/Answers PDF, Preview & Reference Tables/Booklet */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onDownloadNotesPdf}
          className={`flex-1 flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50/70 font-bold text-red-700 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300 whitespace-nowrap ${row2Pad}`}
          title={
            lang === 'de'
              ? 'Lernnotizen als A4-PDF herunterladen'
              : 'Download printable Notes PDF handout'
          }
        >
          <Printer className="h-3.5 w-3.5 text-red-600 shrink-0" />
          <span>{resolvedNotesPdf}</span>
        </button>

        <button
          type="button"
          onClick={onDownloadQuizPdf}
          className={`flex-1 flex items-center justify-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50/80 font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300 whitespace-nowrap ${row2Pad}`}
          title={
            lang === 'de'
              ? 'Quiz & Lösungen als separates A4-PDF herunterladen'
              : 'Download separate Quiz & Answers PDF'
          }
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          <span>{resolvedQuizPdf}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPreview}
          className={`flex items-center justify-center gap-1 rounded-lg border border-purple-300 bg-purple-50 font-bold text-purple-800 transition hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300 whitespace-nowrap ${row2Pad}`}
          title={
            lang === 'de'
              ? 'A4-Vorschau öffnen'
              : 'Open printable A4 preview'
          }
          aria-label={resolvedPreview}
        >
          <Eye className="h-3.5 w-3.5 text-purple-700 dark:text-purple-400 shrink-0" />
          {!isCompact && <span className="hidden sm:inline">{resolvedPreview}</span>}
        </button>

        <button
          type="button"
          onClick={onOpenBooklet}
          className={`flex items-center justify-center gap-1 rounded-lg bg-amber-500/15 border border-amber-400/50 font-bold text-amber-900 hover:bg-amber-500/25 dark:bg-amber-950/50 dark:text-amber-300 whitespace-nowrap ${row2Pad}`}
          title={
            bookletTitle ||
            (lang === 'de'
              ? 'Tabellen, Fallen & Kurzreferenz öffnen'
              : 'Open tables, traps & quick reference')
          }
          aria-label={lang === 'de' ? 'Tabellen & Referenz' : 'Tables & Reference'}
        >
          <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          {!isCompact && <span className="hidden xl:inline">{lang === 'de' ? 'Tabellen' : 'Ref'}</span>}
        </button>
      </div>
    </div>
  );
};
