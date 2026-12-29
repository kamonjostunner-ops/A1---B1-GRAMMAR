import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { audioPlayer } from '../services/audioPlayer';
import { ALL_GRAMMAR_TOPICS } from '../data/grammar';
import { GrammarLevel, GrammarProgressState } from '../types/grammar';

export type GrammarAppScreen = 'GRAMMAR' | 'QUIZ_HUB' | 'SAVED_NOTES' | 'EXPORT' | 'SETTINGS';
export type GrammarThemeMode = 'day' | 'dark' | 'system';
export type GrammarColorPalette =
  | 'goethe_classic'
  | 'emerald_forest'
  | 'burgundy_velvet'
  | 'nordic_teal'
  | 'royal_amethyst';

export interface GrammarAppSettings {
  appLanguage: 'en' | 'de';
  themeMode: GrammarThemeMode;
  colorPalette: GrammarColorPalette;
  fontSizeScale: number;
  fontFamily: 'sans' | 'serif' | 'mono';
  ttsSpeed: number;
}

const PROGRESS_STORAGE_KEY = 'german_grammar_progress_v1';
const SETTINGS_STORAGE_KEY = 'german_language_grammar_settings_v1';

const DEFAULT_PROGRESS: GrammarProgressState = {
  studiedTopicIds: [],
  studiedSubtopicIds: [],
  learnedVocabIds: [],
  quizScores: {},
  personalNotes: {},
  lastOpenedTopicId: 'a1-01',
};

const DEFAULT_SETTINGS: GrammarAppSettings = {
  appLanguage: 'en',
  themeMode: 'day',
  colorPalette: 'goethe_classic',
  fontSizeScale: 1.0,
  fontFamily: 'sans',
  ttsSpeed: 1.0,
};

function loadProgress(): GrammarProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GrammarProgressState>;
    return {
      studiedTopicIds: Array.isArray(parsed.studiedTopicIds) ? parsed.studiedTopicIds : [],
      studiedSubtopicIds: Array.isArray(parsed.studiedSubtopicIds) ? parsed.studiedSubtopicIds : [],
      learnedVocabIds: Array.isArray(parsed.learnedVocabIds) ? parsed.learnedVocabIds : [],
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
      personalNotes:
        parsed.personalNotes && typeof parsed.personalNotes === 'object'
          ? parsed.personalNotes
          : {},
      lastOpenedTopicId:
        typeof parsed.lastOpenedTopicId === 'string' ? parsed.lastOpenedTopicId : 'a1-01',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function loadSettings(): GrammarAppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<GrammarAppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export type GrammarReaderTab = 'NOTES' | 'TABLES_TRAPS' | 'QUIZ';
export type StudySection = 'GRAMMAR' | 'VOCABULARY';

interface GrammarContextValue {
  currentScreen: GrammarAppScreen;
  navigateTo: (screen: GrammarAppScreen) => void;
  activeLevel: GrammarLevel;
  setActiveLevel: (level: GrammarLevel) => void;
  studySection: StudySection;
  setStudySection: (section: StudySection) => void;
  activeTopicId: string | null;
  setActiveTopicId: (id: string | null) => void;
  activeVocabPackId: string | null;
  setActiveVocabPackId: (id: string | null) => void;
  readerTab: GrammarReaderTab;
  setReaderTab: (tab: GrammarReaderTab) => void;
  openTopic: (topicId: string, tab?: GrammarReaderTab) => void;

  settings: GrammarAppSettings;
  updateSettings: (partial: Partial<GrammarAppSettings>) => void;
  setLanguage: (lang: 'en' | 'de') => void;

  progress: GrammarProgressState;
  toggleTopicStudied: (topicId: string) => void;
  markTopicStudied: (topicId: string) => void;
  toggleSubtopicStudied: (subKey: string) => void;
  toggleVocabLearned: (vocabId: string) => void;
  markVocabLearned: (vocabId: string) => void;
  recordQuizScore: (topicId: string, correct: number, total: number) => void;
  savePersonalNote: (key: string, text: string) => void;
  deletePersonalNote: (key: string) => void;
  resetAllProgress: () => void;

  playAudio: (id: string, text: string) => void;
  stopAudio: () => void;
}

const GrammarContext = createContext<GrammarContextValue | undefined>(undefined);

export const GrammarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<GrammarAppScreen>('GRAMMAR');
  const [activeLevel, setActiveLevel] = useState<GrammarLevel>('A1');
  const [studySection, setStudySectionState] = useState<StudySection>('GRAMMAR');
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [activeVocabPackId, setActiveVocabPackId] = useState<string | null>(null);
  const [readerTab, setReaderTab] = useState<GrammarReaderTab>('NOTES');
  const [settings, setSettings] = useState<GrammarAppSettings>(loadSettings);
  const [progress, setProgress] = useState<GrammarProgressState>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  // Sync theme, palette, font scale, and font family to document
  useEffect(() => {
    const root = document.documentElement;
    const isDark =
      settings.themeMode === 'dark' ||
      (settings.themeMode === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);

    root.classList.toggle('dark', isDark);
    root.setAttribute('data-palette', settings.colorPalette);
    root.style.fontSize = `${settings.fontSizeScale * 100}%`;
    root.lang = settings.appLanguage;

    if (settings.fontFamily === 'serif') {
      document.body.style.fontFamily = "'Georgia', 'Times New Roman', serif";
    } else if (settings.fontFamily === 'mono') {
      document.body.style.fontFamily = "'JetBrains Mono', ui-monospace, monospace";
    } else {
      document.body.style.fontFamily =
        "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    }

    audioPlayer.setSpeed(settings.ttsSpeed);
  }, [settings]);

  const navigateTo = (screen: GrammarAppScreen) => {
    setCurrentScreen(screen);
    if (screen !== 'GRAMMAR') {
      // Keep activeTopicId so returning keeps reading position
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setStudySection = (section: StudySection) => {
    setStudySectionState(section);
    if (section === 'GRAMMAR') {
      setActiveVocabPackId(null);
    } else {
      setActiveTopicId(null);
    }
  };

  const openTopic = (topicId: string, tab: GrammarReaderTab = 'NOTES') => {
    const topic = ALL_GRAMMAR_TOPICS.find((t) => t.id === topicId);
    if (topic) {
      setActiveLevel(topic.level);
    }
    setStudySectionState('GRAMMAR');
    setActiveVocabPackId(null);
    setActiveTopicId(topicId);
    setReaderTab(tab);
    setCurrentScreen('GRAMMAR');
    setProgress((prev) => ({ ...prev, lastOpenedTopicId: topicId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateSettings = (partial: Partial<GrammarAppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const setLanguage = (lang: 'en' | 'de') => {
    setSettings((prev) => ({ ...prev, appLanguage: lang }));
  };

  const toggleTopicStudied = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.studiedTopicIds.includes(topicId);
      const next = exists
        ? prev.studiedTopicIds.filter((id) => id !== topicId)
        : [...prev.studiedTopicIds, topicId];
      return { ...prev, studiedTopicIds: next };
    });
  };

  const markTopicStudied = (topicId: string) => {
    setProgress((prev) => {
      if (prev.studiedTopicIds.includes(topicId)) return prev;
      return { ...prev, studiedTopicIds: [...prev.studiedTopicIds, topicId] };
    });
  };

  const toggleSubtopicStudied = (subKey: string) => {
    setProgress((prev) => {
      const exists = prev.studiedSubtopicIds.includes(subKey);
      const next = exists
        ? prev.studiedSubtopicIds.filter((id) => id !== subKey)
        : [...prev.studiedSubtopicIds, subKey];
      return { ...prev, studiedSubtopicIds: next };
    });
  };

  const toggleVocabLearned = (vocabId: string) => {
    setProgress((prev) => {
      const current = prev.learnedVocabIds || [];
      const exists = current.includes(vocabId);
      const next = exists ? current.filter((id) => id !== vocabId) : [...current, vocabId];
      return { ...prev, learnedVocabIds: next };
    });
  };

  const markVocabLearned = (vocabId: string) => {
    setProgress((prev) => {
      const current = prev.learnedVocabIds || [];
      if (current.includes(vocabId)) return prev;
      return { ...prev, learnedVocabIds: [...current, vocabId] };
    });
  };

  const recordQuizScore = (topicId: string, correct: number, total: number) => {
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    setProgress((prev) => {
      const existing = prev.quizScores[topicId];
      if (existing && existing.percentage >= percentage) {
        return prev;
      }
      return {
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [topicId]: { correct, total, percentage, completedAt: Date.now() },
        },
      };
    });
  };

  const savePersonalNote = (key: string, text: string) => {
    const trimmed = text.trim();
    setProgress((prev) => {
      const nextNotes = { ...prev.personalNotes };
      if (trimmed) {
        nextNotes[key] = trimmed;
      } else {
        delete nextNotes[key];
      }
      return { ...prev, personalNotes: nextNotes };
    });
  };

  const deletePersonalNote = (key: string) => {
    setProgress((prev) => {
      const nextNotes = { ...prev.personalNotes };
      delete nextNotes[key];
      return { ...prev, personalNotes: nextNotes };
    });
  };

  const resetAllProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const playAudio = (id: string, text: string) => {
    void audioPlayer.playAudio(id, text, settings.ttsSpeed, 'instant');
  };

  const stopAudio = () => {
    audioPlayer.stopAudio();
  };

  const value = useMemo<GrammarContextValue>(
    () => ({
      currentScreen,
      navigateTo,
      activeLevel,
      setActiveLevel,
      studySection,
      setStudySection,
      activeTopicId,
      setActiveTopicId,
      activeVocabPackId,
      setActiveVocabPackId,
      readerTab,
      setReaderTab,
      openTopic,
      settings,
      updateSettings,
      setLanguage,
      progress,
      toggleTopicStudied,
      markTopicStudied,
      toggleSubtopicStudied,
      toggleVocabLearned,
      markVocabLearned,
      recordQuizScore,
      savePersonalNote,
      deletePersonalNote,
      resetAllProgress,
      playAudio,
      stopAudio,
    }),
    [currentScreen, activeLevel, studySection, activeTopicId, activeVocabPackId, readerTab, settings, progress]
  );

  return <GrammarContext.Provider value={value}>{children}</GrammarContext.Provider>;
};

export const useGrammar = (): GrammarContextValue => {
  const ctx = useContext(GrammarContext);
  if (!ctx) {
    throw new Error('useGrammar must be used within a GrammarProvider');
  }
  return ctx;
};
