import React from 'react';
import {
  BookOpen,
  Download,
  FileText,
  HelpCircle,
  Settings,
} from 'lucide-react';
import { useGrammar } from '../context/GrammarContext';
import { AppStrings } from '../data/appStrings';

export const BottomNavBar: React.FC = () => {
  const { currentScreen, navigateTo, settings } = useGrammar();
  const lang = settings.appLanguage;

  const navItems = [
    {
      id: 'GRAMMAR' as const,
      label: AppStrings.navGrammar(lang),
      icon: BookOpen,
    },
    {
      id: 'QUIZ_HUB' as const,
      label: AppStrings.navQuizzes(lang),
      icon: HelpCircle,
    },
    {
      id: 'SAVED_NOTES' as const,
      label: AppStrings.navNotes(lang),
      icon: FileText,
    },
    {
      id: 'EXPORT' as const,
      label: AppStrings.navExport(lang),
      icon: Download,
    },
    {
      id: 'SETTINGS' as const,
      label: AppStrings.navSettings(lang),
      icon: Settings,
    },
  ];

  return (
    <nav
      aria-label={lang === 'de' ? 'Untere Navigation' : 'Bottom navigation'}
      className="fixed bottom-0 left-0 right-0 z-40 select-none border-t border-slate-200 bg-white/95 backdrop-blur-md shadow-lg dark:border-slate-800 dark:bg-slate-950/95 md:hidden"
    >
      <div className="flex h-[2px] w-full">
        <div className="w-1/3 bg-slate-900 dark:bg-slate-600" />
        <div className="w-1/3 bg-red-600" />
        <div className="w-1/3 bg-amber-500" />
      </div>

      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1 py-1">
        {navItems.map((item) => {
          const isActive = currentScreen === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`relative flex min-h-[48px] min-w-0 flex-col items-center justify-center rounded-xl px-1 py-1 transition ${
                isActive
                  ? 'font-bold text-slate-950 dark:text-white'
                  : 'font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
              style={isActive ? { color: 'var(--accent-text)' } : undefined}
            >
              <Icon
                className={`h-5 w-5 transition-transform duration-150 ${
                  isActive ? 'scale-105 stroke-[2.3]' : 'stroke-[1.8]'
                }`}
              />
              <span className="mt-0.5 max-w-full truncate text-[10px] tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
