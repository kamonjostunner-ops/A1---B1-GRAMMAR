import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Download,
  FileEdit,
  Search,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { useGrammar } from '../context/GrammarContext';
import { ALL_GRAMMAR_TOPICS } from '../data/grammar';
import { exportPersonalNotesPdf, GrammarPdfResult } from '../services/grammarPdfGenerator';
import { GrammarLevel } from '../types/grammar';

type LevelFilter = 'ALL' | GrammarLevel;

interface ResolvedNoteEntry {
  key: string;
  topicId: string;
  level: GrammarLevel;
  label: string;
  subtitle: string;
  text: string;
}

const LEVEL_ACCENT_TEXT: Record<GrammarLevel, string> = {
  A1: 'text-emerald-700 dark:text-emerald-400',
  A2: 'text-amber-700 dark:text-amber-400',
  B1: 'text-rose-700 dark:text-rose-400',
};

export const SavedNotesScreen: React.FC = () => {
  const {
    settings,
    progress,
    openTopic,
    navigateTo,
    savePersonalNote,
    deletePersonalNote,
  } = useGrammar();

  const lang = settings.appLanguage;
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [editingEntry, setEditingEntry] = useState<ResolvedNoteEntry | null>(null);
  const [draftText, setDraftText] = useState('');
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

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

  const allEntries = useMemo<ResolvedNoteEntry[]>(() => {
    const entries: ResolvedNoteEntry[] = [];
    Object.entries(progress.personalNotes).forEach(([key, text]) => {
      const trimmed = (text || '').trim();
      if (!trimmed) return;

      const [topicId, subNumber] = key.split(':');
      const topic = ALL_GRAMMAR_TOPICS.find((t) => t.id === topicId);
      if (!topic) return;

      if (subNumber) {
        const sub = topic.subtopics.find((s) => s.number === subNumber);
        if (sub) {
          entries.push({
            key,
            topicId: topic.id,
            level: topic.level,
            label: `${topic.level} ${sub.number} — ${lang === 'de' ? sub.titleDe : sub.titleEn}`,
            subtitle: `${topic.level}.${topic.topicNumber} ${lang === 'de' ? topic.titleDe : topic.titleEn}`,
            text: trimmed,
          });
          return;
        }
      }

      entries.push({
        key,
        topicId: topic.id,
        level: topic.level,
        label: `${topic.level}.${topic.topicNumber} — ${lang === 'de' ? topic.titleDe : topic.titleEn}`,
        subtitle: lang === 'de' ? topic.titleEn : topic.titleDe,
        text: trimmed,
      });
    });

    const levelOrder: Record<GrammarLevel, number> = { A1: 0, A2: 1, B1: 2 };
    return entries.sort((a, b) => {
      if (levelOrder[a.level] !== levelOrder[b.level]) {
        return levelOrder[a.level] - levelOrder[b.level];
      }
      return a.label.localeCompare(b.label);
    });
  }, [progress.personalNotes, lang]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (levelFilter !== 'ALL' && entry.level !== levelFilter) return false;
      if (!q) return true;
      return (
        entry.label.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.text.toLowerCase().includes(q)
      );
    });
  }, [allEntries, levelFilter, searchQuery]);

  const handleOpenEdit = (entry: ResolvedNoteEntry) => {
    setEditingEntry(entry);
    setDraftText(entry.text);
  };

  const handleSaveEdit = () => {
    if (!editingEntry) return;
    savePersonalNote(editingEntry.key, draftText);
    setEditingEntry(null);
    showToast(
      'success',
      lang === 'de' ? 'Notiz aktualisiert.' : 'Note updated.'
    );
  };

  const handleDeleteNote = (key: string) => {
    deletePersonalNote(key);
    if (editingEntry?.key === key) {
      setEditingEntry(null);
    }
    showToast('success', lang === 'de' ? 'Notiz gelöscht.' : 'Note deleted.');
  };

  const handleExportNotes = () => {
    const target = filteredEntries.length > 0 ? filteredEntries : allEntries;
    if (target.length === 0) return;
    try {
      const res = exportPersonalNotesPdf(
        target.map((e) => ({
          label: e.label,
          subtitle: e.subtitle,
          level: e.level,
          text: e.text,
        })),
        lang
      );
      handlePdfExported(res);
    } catch {
      showToast(
        'error',
        lang === 'de'
          ? 'Notizen-PDF konnte nicht erstellt werden.'
          : 'Failed to export personal notes PDF.'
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
        <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {lang === 'de' ? 'Meine Notizen' : 'Personal Study Notes'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {lang === 'de'
                ? 'Alle Ihre eigenen Notizen zu A1-, A2- und B1-Themen an einem Ort. Bearbeiten, filtern oder als PDF exportieren.'
                : 'All personal annotations you wrote across A1, A2, and B1 topics in one place. Search, edit, or export them as an A4 PDF.'}
            </p>
          </div>

          <button
            type="button"
            disabled={allEntries.length === 0}
            onClick={handleExportNotes}
            className="btn-accent-primary inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            <span>
              {lang === 'de'
                ? `Notizen-PDF (${filteredEntries.length})`
                : `Export Notes PDF (${filteredEntries.length})`}
            </span>
          </button>
        </section>

        {allEntries.length > 0 && (
          <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'de'
                    ? 'Notizen oder Themen durchsuchen...'
                    : 'Search your notes or topics...'
                }
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              {(['ALL', 'A1', 'A2', 'B1'] as LevelFilter[]).map((lvl) => {
                const active = levelFilter === lvl;
                const count =
                  lvl === 'ALL'
                    ? allEntries.length
                    : allEntries.filter((e) => e.level === lvl).length;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums transition ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {lvl === 'ALL' ? (lang === 'de' ? 'Alle' : 'All') : lvl} ({count})
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {allEntries.length === 0 ? (
          <section className="mx-auto max-w-lg rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
              <StickyNote className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
              {lang === 'de' ? 'Noch keine eigenen Notizen' : 'No saved notes yet'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {lang === 'de'
                ? 'Öffnen Sie ein Grammatik-Thema und tippen Sie auf „Notizen“, um Eselsbrücken und Beispiele festzuhalten.'
                : 'Open any grammar topic or subtopic and click "Edit" to save your own memory hooks, rules, and examples.'}
            </p>
            <button
              type="button"
              onClick={() => navigateTo('GRAMMAR')}
              className="btn-accent-primary mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition"
            >
              <BookOpen className="h-4 w-4" />
              <span>{lang === 'de' ? 'Grammatik öffnen' : 'Browse Grammar Topics'}</span>
            </button>
          </section>
        ) : filteredEntries.length === 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            {lang === 'de'
              ? 'Keine Notizen entsprechen Ihrem Filter.'
              : 'No notes match your search or level filter.'}
          </section>
        ) : (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredEntries.map((entry) => (
              <article
                key={entry.key}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className={`text-xs font-bold ${LEVEL_ACCENT_TEXT[entry.level]}`}>
                        {entry.level}
                      </p>
                      <h2 className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {entry.label}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {entry.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-100">
                    {entry.text}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => openTopic(entry.topicId, 'NOTES')}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
                  >
                    <span>{lang === 'de' ? 'Zum Thema' : 'Open Topic'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(entry)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <FileEdit className="h-3.5 w-3.5" />
                      <span>{lang === 'de' ? 'Bearbeiten' : 'Edit'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(entry.key)}
                      aria-label={lang === 'de' ? 'Notiz löschen' : 'Delete note'}
                      className="inline-flex min-h-[34px] items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {/* Edit Note Modal */}
      {editingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setEditingEntry(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {lang === 'de' ? 'Notiz bearbeiten' : 'Edit Personal Note'}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {editingEntry.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={6}
              className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-950"
            />

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleDeleteNote(editingEntry.key)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{lang === 'de' ? 'Löschen' : 'Delete'}</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingEntry(null)}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {lang === 'de' ? 'Abbrechen' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="btn-accent-primary inline-flex min-h-[38px] items-center rounded-lg px-4 py-1.5 text-xs font-bold transition"
                >
                  {lang === 'de' ? 'Speichern' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
