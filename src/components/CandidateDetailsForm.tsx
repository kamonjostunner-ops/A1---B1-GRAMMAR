import React, { useState } from 'react';
import {
  User,
  IdCard,
  Calendar,
  MapPin,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Edit3,
} from 'lucide-react';
import { AppLanguage, CandidateDetails } from '../types/exam';
import { GrammarLevel } from '../types/grammar';

interface CandidateDetailsFormProps {
  candidate: CandidateDetails;
  onChange: (partial: Partial<CandidateDetails>) => void;
  lang: AppLanguage;
  level?: GrammarLevel;
  topicCode?: string;
  topicTitle?: string;
  compact?: boolean;
  defaultCollapsed?: boolean;
  className?: string;
}

export const CandidateDetailsForm: React.FC<CandidateDetailsFormProps> = ({
  candidate,
  onChange,
  lang,
  level,
  topicCode,
  topicTitle,
  compact = false,
  defaultCollapsed = false,
  className = '',
}) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const fullName = [candidate.firstName, candidate.lastName]
    .map((v) => v.trim())
    .filter(Boolean)
    .join(' ');
  const isComplete = Boolean(
    candidate.lastName.trim() &&
      candidate.firstName.trim() &&
      candidate.candidateId.trim()
  );

  const labels = {
    heading:
      lang === 'de'
        ? 'Angaben zur Person / Kandidatendaten'
        : 'Candidate Details (Angaben zur Person)',
    subtitle:
      lang === 'de'
        ? 'Wird auf dem Prüfungsbogen, in den Lösungen und im PDF angezeigt'
        : 'Shown on exam header, solutions, and printed on Exam & Answers PDFs',
    lastName: lang === 'de' ? 'Nachname (Last Name)' : 'Last Name (Nachname)',
    firstName: lang === 'de' ? 'Vorname (First Name)' : 'First Name (Vorname)',
    candidateId:
      lang === 'de'
        ? 'Teilnehmer-Nr. (Candidate ID)'
        : 'Candidate ID (Teilnehmer-Nr.)',
    birthDate:
      lang === 'de'
        ? 'Geburtsdatum (Date of Birth)'
        : 'Date of Birth (Geburtsdatum)',
    examCenter:
      lang === 'de'
        ? 'Prüfungszentrum (Exam Center)'
        : 'Exam Center (Prüfungszentrum)',
    examDate: lang === 'de' ? 'Prüfungsdatum (Exam Date)' : 'Exam Date (Datum)',
    saved: lang === 'de' ? 'Gespeichert' : 'Auto-saved',
    incomplete:
      lang === 'de' ? 'Optional – bitte ausfüllen' : 'Fill before printing PDF',
    edit: lang === 'de' ? 'Bearbeiten' : 'Edit',
    hide: lang === 'de' ? 'Einklappen' : 'Hide',
  };

  const inputClass =
    'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition';

  const labelClass =
    'flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1';

  return (
    <div
      className={`rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-900/60 overflow-hidden ${className}`}
    >
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-3 text-left transition hover:bg-slate-100/70 dark:hover:bg-slate-800/50 ${
          compact ? 'px-3.5 py-2.5' : 'px-4 py-3'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-blue-900 text-white flex items-center justify-center shrink-0">
            <IdCard className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {labels.heading}
              </span>
              {level && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 dark:bg-blue-900/50 dark:text-blue-200">
                  {level}
                  {topicCode ? ` · ${topicCode}` : ''}
                </span>
              )}
              {isComplete ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  {labels.saved}
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full">
                  {labels.incomplete}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {collapsed && fullName
                ? `${fullName}${candidate.candidateId ? ` · ID: ${candidate.candidateId}` : ''}${
                    candidate.examCenter ? ` · ${candidate.examCenter}` : ''
                  }${candidate.examDate ? ` · ${candidate.examDate}` : ''}`
                : topicTitle
                  ? `${topicTitle} — ${labels.subtitle}`
                  : labels.subtitle}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs font-semibold text-blue-900 dark:text-blue-300 shrink-0">
          {collapsed ? (
            <>
              <Edit3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{labels.edit}</span>
              <ChevronDown className="w-4 h-4" />
            </>
          ) : (
            <>
              <span className="hidden sm:inline">{labels.hide}</span>
              <ChevronUp className="w-4 h-4" />
            </>
          )}
        </div>
      </button>

      {!collapsed && (
        <div
          className={`border-t border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-950/30 ${
            compact ? 'p-3.5' : 'p-4'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>
                <User className="w-3 h-3" />
                {labels.lastName}
              </label>
              <input
                type="text"
                value={candidate.lastName}
                onChange={(e) => onChange({ lastName: e.target.value })}
                placeholder="z. B. Müller"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                <User className="w-3 h-3" />
                {labels.firstName}
              </label>
              <input
                type="text"
                value={candidate.firstName}
                onChange={(e) => onChange({ firstName: e.target.value })}
                placeholder="z. B. Anna"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                <IdCard className="w-3 h-3" />
                {labels.candidateId}
              </label>
              <input
                type="text"
                value={candidate.candidateId}
                onChange={(e) => onChange({ candidateId: e.target.value })}
                placeholder="z. B. DE-2026-0412"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                <Calendar className="w-3 h-3" />
                {labels.birthDate}
              </label>
              <input
                type="date"
                value={candidate.birthDate}
                onChange={(e) => onChange({ birthDate: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                <MapPin className="w-3 h-3" />
                {labels.examCenter}
              </label>
              <input
                type="text"
                value={candidate.examCenter}
                onChange={(e) => onChange({ examCenter: e.target.value })}
                placeholder="z. B. Goethe-Institut München"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                <Calendar className="w-3 h-3" />
                {labels.examDate}
              </label>
              <input
                type="date"
                value={candidate.examDate}
                onChange={(e) => onChange({ examDate: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
