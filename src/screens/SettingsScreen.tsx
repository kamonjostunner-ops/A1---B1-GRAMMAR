import React, { useState } from 'react';
import {
  Check,
  Globe,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  Type,
  Volume2,
  AlertTriangle,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import {
  GrammarColorPalette,
  GrammarThemeMode,
  useGrammar,
} from '../context/GrammarContext';
import { GrammarPdfResult } from '../services/grammarPdfGenerator';

const COLOR_PALETTES: Array<{
  id: GrammarColorPalette;
  nameEn: string;
  nameDe: string;
  swatch: string;
  accent: string;
}> = [
  {
    id: 'goethe_classic',
    nameEn: 'Classic Cobalt',
    nameDe: 'Klassisch Kobalt',
    swatch: '#1d4ed8',
    accent: '#0f172a',
  },
  {
    id: 'emerald_forest',
    nameEn: 'Emerald Forest',
    nameDe: 'Smaragdgrün',
    swatch: '#059669',
    accent: '#064e3b',
  },
  {
    id: 'burgundy_velvet',
    nameEn: 'Burgundy Velvet',
    nameDe: 'Burgundrot',
    swatch: '#be123c',
    accent: '#4c0519',
  },
  {
    id: 'nordic_teal',
    nameEn: 'Nordic Teal',
    nameDe: 'Nordisch Petrol',
    swatch: '#0f766e',
    accent: '#134e4a',
  },
  {
    id: 'royal_amethyst',
    nameEn: 'Royal Amethyst',
    nameDe: 'Amethyst',
    swatch: '#6d28d9',
    accent: '#2e1065',
  },
];

const FONT_SCALES = [
  { value: 0.85, label: 'S' },
  { value: 1.0, label: 'M' },
  { value: 1.15, label: 'L' },
  { value: 1.3, label: 'XL' },
];

const TTS_SPEEDS = [0.7, 0.85, 1.0, 1.15, 1.25];

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, setLanguage, progress, resetAllProgress, playAudio } =
    useGrammar();
  const lang = settings.appLanguage;

  const [showResetModal, setShowResetModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const handlePdfExported = (res: GrammarPdfResult) => {
    notify(
      lang === 'de'
        ? `Exportiert: ${res.fileName}`
        : `Exported: ${res.fileName}`
    );
  };

  const notesCount = Object.keys(progress.personalNotes).length;
  const studiedCount = progress.studiedTopicIds.length;
  const quizzesCount = Object.keys(progress.quizScores).length;

  const handleConfirmReset = () => {
    resetAllProgress();
    setShowResetModal(false);
    notify(
      lang === 'de'
        ? 'Fortschritt und persönliche Notizen wurden zurückgesetzt.'
        : 'All grammar progress and personal notes have been reset.'
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-24 md:pb-14">
      <AppHeader
        onPdfExported={handlePdfExported}
        onPdfError={(msg) => notify(msg)}
      />

      {toast && (
        <div className="fixed right-4 top-20 z-50 max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-900 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-white">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-4xl px-4 pt-6 sm:px-6 sm:pt-8 space-y-6">
        <section className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {lang === 'de' ? 'Einstellungen' : 'Settings'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {lang === 'de'
              ? 'Passen Sie Sprache, Design, Schriftgröße und Sprachausgabe für German Language Grammar an.'
              : 'Personalize language, theme, color scheme, reading typography, and German audio playback speed.'}
          </p>
        </section>

        {/* Language */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Globe className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {lang === 'de' ? 'Oberflächensprache' : 'Interface Language'}
            </h2>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 max-w-sm">
            {[
              { code: 'en' as const, label: 'English' },
              { code: 'de' as const, label: 'Deutsch' },
            ].map((item) => {
              const active = settings.appLanguage === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'btn-accent-primary border-transparent'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Appearance & Color Palette */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2.5">
              <Sun className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {lang === 'de' ? 'Erscheinungsbild' : 'Appearance Mode'}
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 max-w-md">
              {(
                [
                  { id: 'day', label: lang === 'de' ? 'Hell' : 'Day', Icon: Sun },
                  { id: 'dark', label: lang === 'de' ? 'Dunkel' : 'Dark', Icon: Moon },
                  { id: 'system', label: lang === 'de' ? 'System' : 'System', Icon: Monitor },
                ] as Array<{ id: GrammarThemeMode; label: string; Icon: React.FC<{ className?: string }> }>
              ).map(({ id, label, Icon }) => {
                const active = settings.themeMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updateSettings({ themeMode: id })}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      active
                        ? 'btn-accent-primary border-transparent'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <Palette className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {lang === 'de' ? 'Farbschema' : 'Academic Color Scheme'}
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
              {COLOR_PALETTES.map((p) => {
                const active = settings.colorPalette === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => updateSettings({ colorPalette: p.id })}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition ${
                      active
                        ? 'border-slate-900 bg-slate-100 text-slate-950 dark:border-slate-100 dark:bg-slate-800 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-5 w-5 rounded-full border border-black/10"
                        style={{
                          background: `linear-gradient(135deg, ${p.swatch} 50%, ${p.accent} 50%)`,
                        }}
                      />
                      <span>{lang === 'de' ? p.nameDe : p.nameEn}</span>
                    </span>
                    {active && <Check className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Reading Typography */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Type className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {lang === 'de' ? 'Lesbarkeit & Schrift' : 'Reading Typography'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {lang === 'de' ? 'Schriftgröße' : 'Text Size'}
              </p>
              <div className="mt-2.5 grid grid-cols-4 gap-2">
                {FONT_SCALES.map((s) => {
                  const active = settings.fontSizeScale === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => updateSettings({ fontSizeScale: s.value })}
                      className={`min-h-[40px] rounded-lg border text-xs font-bold transition ${
                        active
                          ? 'btn-accent-primary border-transparent'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {lang === 'de' ? 'Schriftart' : 'Font Family'}
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'sans', label: 'Sans' },
                    { id: 'serif', label: 'Serif' },
                    { id: 'mono', label: 'Mono' },
                  ] as const
                ).map((f) => {
                  const active = settings.fontFamily === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateSettings({ fontFamily: f.id })}
                      className={`min-h-[40px] rounded-lg border text-xs font-bold transition ${
                        active
                          ? 'btn-accent-primary border-transparent'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* German Audio Playback */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {lang === 'de' ? 'Audio-Geschwindigkeit' : 'German Audio Speed'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() =>
                playAudio(
                  'settings_test',
                  'Willkommen bei German Language Grammar! Heute lernen wir etwas Neues.'
                )
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{lang === 'de' ? 'Test abspielen' : 'Test German Audio'}</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2 max-w-md">
            {TTS_SPEEDS.map((speed) => {
              const active = settings.ttsSpeed === speed;
              return (
                <button
                  key={speed}
                  type="button"
                  onClick={() => updateSettings({ ttsSpeed: speed })}
                  className={`min-h-[40px] rounded-lg border text-xs font-bold tabular-nums transition ${
                    active
                      ? 'btn-accent-primary border-transparent'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {speed}×
                </button>
              );
            })}
          </div>
        </section>

        {/* Data & Reset */}
        <section className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 sm:p-6 dark:border-rose-900/50 dark:bg-rose-950/20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {lang === 'de' ? 'Lernfortschritt zurücksetzen' : 'Reset Study Progress'}
              </h2>
              <p className="mt-1 text-xs text-slate-600 tabular-nums dark:text-slate-400">
                {lang === 'de'
                  ? `Aktuell gespeichert: ${studiedCount} gelernte Themen, ${quizzesCount} Quiz-Ergebnisse, ${notesCount} Notizen.`
                  : `Currently saved locally: ${studiedCount} studied topics, ${quizzesCount} quiz scores, ${notesCount} personal notes.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/60"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{lang === 'de' ? 'Alles zurücksetzen' : 'Reset All Progress'}</span>
            </button>
          </div>
        </section>
      </main>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setShowResetModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {lang === 'de'
                    ? 'Gesamten Fortschritt löschen?'
                    : 'Reset all grammar progress?'}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {lang === 'de'
                    ? 'Dadurch werden alle markierten Themen, Quiz-Bestwerte und persönlichen Notizen unwiderruflich entfernt.'
                    : 'This will permanently clear your studied topics, quiz best scores, and all personal notes.'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {lang === 'de' ? 'Abbrechen' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex min-h-[38px] items-center rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700"
              >
                {lang === 'de' ? 'Ja, zurücksetzen' : 'Yes, Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
