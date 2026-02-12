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
import ReflectionGate, { type ReflectionResponse } from '@/components/game/ReflectionGate';
import { persistThenReflect } from '@/components/game/reflection/reflectAfterPersist';

import type { AgeBand, LanguageGameType, LanguageGameResults } from '@pequemente/shared/types/languagebee';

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
  const [showReflectionGate, setShowReflectionGate] = useState(false);
  const [pendingReflectionContext, setPendingReflectionContext] = useState<{ sessionId?: string; gameId: string } | null>(null);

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

  const getGameName = useCallback((gameType: LanguageGameType): string => {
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
  }, []);

  const handleReflectionContinue = useCallback((_resp: ReflectionResponse) => {
    setShowReflectionGate(false);
    setPendingReflectionContext(null);
  }, []);

  const handleGameComplete = useCallback((results: LanguageGameResults) => {
    setGameResults(results);
    setCurrentScreen('results');

    // Save progress to local storage and update state
    const newProgress = recordGameSession(storage, profileId, results);
    setProgressData(newProgress);

    // Refresh best accuracy for UI display
    setBestAccuracyByGame(getBestAccuracyByGameType(storage, profileId));

    // Update unlock tracking (Self-comparison only)
    setUnlockState((prev) =>
      recordSessionResultAndMaybeUnlock(storage, prev, {
        playedBand: ageBand,
        gameType: results.gameType,
        accuracyPercent: results.accuracyPercent,
      })
    );

    // Save to unified session storage for parent dashboard, then (optionally) reflect.
    void persistThenReflect({
      persist: () => {
        const gameName = getGameName(results.gameType);
        const unifiedProfileId = getCurrentProfileId(profileId);
        const sessionInput = createLanguageBeeSession(unifiedProfileId, {
          gameType: results.gameType,
          gameName,
          totalQuestions: results.totalQuestions,
          correctAnswers: results.correctAnswers,
          accuracyPercent: results.accuracyPercent,
          totalTimeSpent: results.totalTimeSpent,
        });
        return UnifiedSessionService.saveSession(sessionInput);
      },
      openReflection: (session) => {
        // Keep reflection optional and non-blocking.
        setPendingReflectionContext({ sessionId: session?.id, gameId: session?.gameId || `languagebee-${results.gameType}` });
        setShowReflectionGate(true);
      },
    });

    // Log for debugging
    console.log('Game completed:', results);
    console.log('Progress updated:', newProgress);
  }, [storage, profileId, ageBand, getGameName]);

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

  // Render main screen
  let mainContent: JSX.Element | null = null;

  if (currentScreen === 'home') {
    mainContent = (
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
  } else if (currentScreen === 'game' && selectedGame) {
    switch (selectedGame) {
      case 'flashcard':
        mainContent = (
          <FlashcardGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );
        break;
      case 'meaning-to-word':
        mainContent = (
          <MeaningToWordGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );
        break;
      case 'sentence-to-word':
        mainContent = (
          <SentenceToWordGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );
        break;
      case 'pronunciation':
        mainContent = (
          <PronunciationGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );
        break;
      case 'emotion-matching':
        mainContent = (
          <EmotionMatchingGame
            profileId={profileId}
            ageBand={ageBand}
            onComplete={handleGameComplete}
            onExit={handleExitToHome}
          />
        );
        break;
      default:
        mainContent = (
          <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-50 to-blue-50">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-700 mb-2">Coming Soon! 🚀</h2>
              <p className="text-gray-600 mb-4">This game is being built and will be available soon.</p>
              <button
                onClick={handleExitToHome}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Back to Games
              </button>
            </div>
          </div>
        );
        break;
    }
  } else if (currentScreen === 'results' && gameResults && selectedGame) {
    mainContent = (
      <LanguageBeeResults
        results={gameResults}
        gameName={getGameName(selectedGame)}
        onPlayAgain={handlePlayAgain}
        onChooseGame={handleChooseGame}
        onExit={onExit}
      />
    );
  }

  return (
    <>
      {mainContent}
      {showReflectionGate && (
        <ReflectionGate
          recentChoices={[]}
          onContinue={handleReflectionContinue}
          playerName={childName}
          profileId={getCurrentProfileId(profileId)}
          currentSubSkillId={undefined}
        />
      )}
    </>
  );
}
