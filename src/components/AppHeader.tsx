import React from 'react';
import { FileDown } from 'lucide-react';
import { useGrammar } from '../context/GrammarContext';
import { AppStrings } from '../data/appStrings';
import { exportGrammarPdf, GrammarPdfResult } from '../services/grammarPdfGenerator';

interface AppHeaderProps {
  onPdfExported?: (result: GrammarPdfResult) => void;
  onPdfError?: (message: string) => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onPdfExported, onPdfError }) => {
  const {
    currentScreen,
    navigateTo,
    setActiveTopicId,
    setActiveVocabPackId,
    settings,
    progress,
  } = useGrammar();
  const lang = settings.appLanguage;

  const navLinks = [
    { id: 'GRAMMAR' as const, label: AppStrings.navGrammar(lang) },
    { id: 'QUIZ_HUB' as const, label: AppStrings.navQuizzes(lang) },
    { id: 'SAVED_NOTES' as const, label: AppStrings.navNotes(lang) },
    { id: 'EXPORT' as const, label: AppStrings.navExport(lang) },
    { id: 'SETTINGS' as const, label: AppStrings.navSettings(lang) },
  ];

  const handleFullPdf = () => {
    try {
      const result = exportGrammarPdf('ALL', lang, undefined, undefined, progress.personalNotes);
      onPdfExported?.(result);
    } catch (err) {
      console.error('Full PDF export failed', err);
      onPdfError?.(
        lang === 'de'
          ? 'PDF-Export fehlgeschlagen. Bitte versuchen Sie es erneut.'
          : 'Failed to export the grammar PDF. Please try again.'
      );
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex h-[2px] w-full">
        <div className="w-1/3 bg-slate-900 dark:bg-slate-600" />
        <div className="w-1/3 bg-red-600" />
        <div className="w-1/3 bg-amber-500" />
      </div>

      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setActiveTopicId(null);
            setActiveVocabPackId(null);
            navigateTo('GRAMMAR');
          }}
          className="shrink-0 whitespace-nowrap text-left text-base font-extrabold tracking-tight text-slate-900 transition hover:opacity-80 dark:text-white sm:text-lg"
        >
          German Language Grammar
        </button>

        {/* Zone 2: Clean single-line text navigation links (desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {navLinks.map((link) => {
            const isActive = currentScreen === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => navigateTo(link.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm transition ${
                  isActive
                    ? 'font-bold text-slate-950 dark:text-white'
                    : 'font-medium text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={handleFullPdf}
            className="btn-accent-primary inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold shadow-xs transition"
          >
            <FileDown className="h-3.5 w-3.5 shrink-0" />
            <span>{AppStrings.fullPdfBtn(lang)}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
