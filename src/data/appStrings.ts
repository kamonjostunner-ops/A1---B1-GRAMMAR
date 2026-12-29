import { AppLanguage } from '../types/exam';

export const AppStrings = {
  appTitle: (_lang: AppLanguage) => 'German Language Grammar',
  appSubtitle: (lang: AppLanguage) =>
    lang === 'en' ? 'A1, A2 & B1 Study Studio' : 'A1, A2 & B1 Lernstudio',
  heroTitle: (_lang: AppLanguage) => 'German Language Grammar',
  heroDescription: (lang: AppLanguage) =>
    lang === 'en'
      ? 'Master German grammar from A1 to B1 with swipeable level tabs, bilingual study notes, reference tables, audio examples, interactive quizzes, personal notes, and printable A4 PDF handouts.'
      : 'Meistern Sie deutsche Grammatik von A1 bis B1 mit wischbaren Stufen-Tabs, zweisprachigen Notizen, Referenztabellen, Hörbeispielen, interaktiven Quizzen, eigenen Notizen und druckfertigen A4-PDFs.',
  navGrammar: (lang: AppLanguage) => (lang === 'en' ? 'Grammar' : 'Grammatik'),
  navQuizzes: (lang: AppLanguage) => (lang === 'en' ? 'Quizzes' : 'Quizze'),
  navNotes: (lang: AppLanguage) => (lang === 'en' ? 'Notes' : 'Notizen'),
  navExport: (lang: AppLanguage) => (lang === 'en' ? 'Export' : 'Export'),
  navSettings: (lang: AppLanguage) => (lang === 'en' ? 'Settings' : 'Einstell.'),
  fullPdfBtn: (lang: AppLanguage) => (lang === 'en' ? 'Full PDF' : 'Gesamt-PDF'),
  searchPlaceholder: (lang: AppLanguage) =>
    lang === 'en'
      ? 'Search grammar topics, rules, or e.g. B1 2.2...'
      : 'Thema, Regel oder z. B. B1 2.2 suchen...',
  cancel: (lang: AppLanguage) => (lang === 'en' ? 'Cancel' : 'Abbrechen'),
  close: (lang: AppLanguage) => (lang === 'en' ? 'Close' : 'Schließen'),
  save: (lang: AppLanguage) => (lang === 'en' ? 'Save' : 'Speichern'),
  delete: (lang: AppLanguage) => (lang === 'en' ? 'Delete' : 'Löschen'),
};
