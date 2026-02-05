// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * LanguageBee Main Container
 *
 * Orchestrates all LanguageBee games
 * Manages routing between home, games, and results
 * Handles session state and progress tracking
 *
 * Phase 1: Standalone with local storage
 * Phase 2: Will integrate with QuestionPriorityService and database
 *
 * @see doc/languagebee/README.md
 */

import { useState, useCallback, useMemo } from 'react';
import { LanguageBeeHome } from './LanguageBeeHome';
import { FlashcardGame } from './FlashcardGame';
import { SentenceToWordGame } from './SentenceToWordGame';
import { PronunciationGame } from './PronunciationGame';
import { EmotionMatchingGame } from './EmotionMatchingGame';
import { MeaningToWordGame } from './MeaningToWordGame';
import { LanguageBeeResults } from './LanguageBeeResults';
import { BrowserLocalStorageAdapter } from '@/components/game/infra/storage/browserLocalStorageAdapter';
import {
  loadLanguageBeeUnlockState,
  recordSessionResultAndMaybeUnlock,
  getHighestUnlockedBand,
} from './domain/languageBeeUnlockRepository';
import {
  loadProgressState,
  recordGameSession,
  getBestAccuracyByGameType,
  type LanguageBeeProgressState,
} from './domain/languageBeeProgressRepository';
import { UnifiedSessionService, createLanguageBeeSession, getCurrentProfileId } from '@/services/game/UnifiedSessionService';

import type { AgeBand, LanguageGameType, LanguageGameResults } from '@/types/languagebee';

type Screen = 'home' | 'game' | 'results';

interface LanguageBeeProps {
  profileId: string;
  childName: string;
  ageBand: AgeBand;
  onExit: () => void;
}

export function LanguageBee({
  profileId,
  childName,
  ageBand,
  onExit,
}: LanguageBeeProps) {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedGame, setSelectedGame] = useState<LanguageGameType | null>(null);
  const [gameResults, setGameResults] = useState<LanguageGameResults | null>(null);

  // Memoize storage to prevent recreation on every render
  const storage = useMemo(() => new BrowserLocalStorageAdapter(), []);

  // Load progress data from local storage
  const [progressData, setProgressData] = useState<LanguageBeeProgressState>(() =>
    loadProgressState(storage, profileId)
  );

  // Load best accuracy by game type for unlock tracking display
  const [bestAccuracyByGame, setBestAccuracyByGame] = useState(() =>
    getBestAccuracyByGameType(storage, profileId)
  );

  const [unlockState, setUnlockState] = useState(() => loadLanguageBeeUnlockState(storage, profileId));
  const highestUnlockedAgeBand = getHighestUnlockedBand(unlockState);

  const handleSelectGame = (gameType: LanguageGameType) => {
    setSelectedGame(gameType);
    setCurrentScreen('game');
  };

  const handleGameComplete = useCallback((results: LanguageGameResults) => {
    setGameResults(results);
    setCurrentScreen('results');

    // Save progress to local storage and update state
    const newProgress = recordGameSession(storage, profileId, results);
    setProgressData(newProgress);

    // Refresh best accuracy for UI display
    setBestAccuracyByGame(getBestAccuracyByGameType(storage, profileId));

    // Update unlock tracking (Self-comparison only)
    // Unlocks next age-band modes when child reaches >=80% in required practice modes.
    setUnlockState((prev) =>
      recordSessionResultAndMaybeUnlock(storage, prev, {
        playedBand: ageBand,
        gameType: results.gameType,
        accuracyPercent: results.accuracyPercent,
      })
    );

    // Save to unified session storage for parent dashboard
    try {
      const gameName = getGameName(results.gameType);
      // Use consistent profile ID for unified session storage
      const unifiedProfileId = getCurrentProfileId(profileId);
      console.log('[LanguageBee] Saving session with profileId:', unifiedProfileId);

      const sessionInput = createLanguageBeeSession(unifiedProfileId, {
        gameType: results.gameType,
        gameName,
        totalQuestions: results.totalQuestions,
        correctAnswers: results.correctAnswers,
        accuracyPercent: results.accuracyPercent,
        totalTimeSpent: results.totalTimeSpent,
      });
      UnifiedSessionService.saveSession(sessionInput);
      console.log('[LanguageBee] Session saved for parent dashboard');
    } catch (err) {
      console.warn('[LanguageBee] Failed to save unified session:', err);
    }

    // Log for debugging
    console.log('Game completed:', results);
    console.log('Progress updated:', newProgress);
  }, [storage, profileId, ageBand]);

  const handlePlayAgain = () => {
    setCurrentScreen('game');
    setGameResults(null);
  };

  const handleChooseGame = () => {
    setCurrentScreen('home');
    setSelectedGame(null);
    setGameResults(null);
  };

  const handleExitToHome = () => {
    setCurrentScreen('home');
    setSelectedGame(null);
    setGameResults(null);
  };

  const getGameName = (gameType: LanguageGameType): string => {
    const names: Record<LanguageGameType, string> = {
      'flashcard': 'Word Match',
      'meaning-to-word': 'Word Recall',
      'sentence-to-word': 'Fill the Blank',
      'pronunciation': 'Speak & Learn',
      'emotion-matching': 'Emotion Match',
      'mixed-practice': 'Word Challenge',
      'timed-practice': 'Timed Practice',
      'rewrite-tone': 'Rewrite & Tone',
      'argument-debate': 'Argument & Debate',
      'sentence-builder': 'Sentence Builder',
    };
    return names[gameType] || 'Language Game';
  };

  // Render appropriate screen
  if (currentScreen === 'home') {
    return (
      <LanguageBeeHome
        profileId={profileId}
        childName={childName}
        ageBand={ageBand}
        onSelectGame={handleSelectGame}
        onExit={onExit}
        wordsMastered={progressData.wordsMastered}
        totalSessions={progressData.totalSessions}
        streakDays={progressData.streakDays}
        unlockedThroughAgeBand={highestUnlockedAgeBand}
        bestAccuracyByGame={bestAccuracyByGame}
      />
    );
  }

  if (currentScreen === 'game' && selectedGame) {
    // Route to appropriate game component
    switch (selectedGame) {
      case 'flashcard':
        return (
          <FlashcardGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );

      case 'meaning-to-word':
        return (
          <MeaningToWordGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );

      case 'sentence-to-word':
        return (
          <SentenceToWordGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );

      case 'pronunciation':
        return (
          <PronunciationGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );

      case 'emotion-matching':
        return (
          <EmotionMatchingGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );

      // Phase 1: Other games coming soon
      case 'mixed-practice':
      default:
        return (
          <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-50 to-blue-50">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-700 mb-2">Coming Soon! 🚀</h2>
              <p className="text-gray-600 mb-4">
                This game is being built and will be available soon.
              </p>
              <button
                onClick={handleExitToHome}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Back to Games
              </button>
            </div>
          </div>
        );
    }
  }

  if (currentScreen === 'results' && gameResults && selectedGame) {
    return (
      <LanguageBeeResults
        results={gameResults}
        gameName={getGameName(selectedGame)}
        onPlayAgain={handlePlayAgain}
        onChooseGame={handleChooseGame}
        onExit={onExit}
      />
    );
  }

  // Fallback
  return null;
}
