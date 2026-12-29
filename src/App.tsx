import React from 'react';
import { BottomNavBar } from './components/BottomNavBar';
import { GrammarProvider, useGrammar } from './context/GrammarContext';
import { DownloadScreen } from './screens/DownloadScreen';
import { GrammarNotesScreen } from './screens/GrammarNotesScreen';
import { QuizHubScreen } from './screens/QuizHubScreen';
import { SavedNotesScreen } from './screens/SavedNotesScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const AppRouter: React.FC = () => {
  const { currentScreen } = useGrammar();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {currentScreen === 'GRAMMAR' && <GrammarNotesScreen />}
      {currentScreen === 'QUIZ_HUB' && <QuizHubScreen />}
      {currentScreen === 'SAVED_NOTES' && <SavedNotesScreen />}
      {currentScreen === 'EXPORT' && <DownloadScreen />}
      {currentScreen === 'SETTINGS' && <SettingsScreen />}
      <BottomNavBar />
    </div>
  );
};

export default function App() {
  return (
    <GrammarProvider>
      <AppRouter />
    </GrammarProvider>
  );
}
