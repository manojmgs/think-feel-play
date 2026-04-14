/**
 * ThinkFeelGame - Main Game Controller
 *
 * This is the central controller that orchestrates the full game experience.
 * It wires together:
 * - Profile management (usePlayerProfile)
 * - Language context (useLanguage)
 * - Auth context (useAuth)
 * - Sound effects (useSoundEffects)
 * - All route components (ProfileRoutes, ThinkFeelRoutes, SudokuRoutes, MiniGameRoutes)
 *
 * Renders via ThinkFeelGameShell for consistent layout.
 */

import { useState, useCallback, useMemo } from 'react';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/useAuth';
import { usePlayerProfile, type PlayerProfile } from '@/hooks/usePlayerProfile';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useGameSetup, type PlayerStatsLike, type SkillTotalsLike } from './hooks/useGameSetup';
import { APP_CONFIG } from '@/config/appConfig';
import { recordSeconds, canStartSession, remainingSeconds } from '@/services/playtimeLimit';

import ThinkFeelGameShell, { type GamePhaseShell } from './ThinkFeelGameShell';
import { SoundToggle } from './ThinkFeelGameChrome';
import { ProfileRoutes } from './routes/ProfileRoutes';
import { ThinkFeelRoutes } from './routes/ThinkFeelRoutes';
import { SudokuRoutes } from './routes/SudokuRoutes';
import { MiniGameRoutes } from './routes/MiniGameRoutes';
import { LanguageBeeRoute } from './routes/LanguageBeeRoute';
import { LogicDetectivesRoute } from './routes/LogicDetectivesRoute';
import { LanguageSwitcherFloat } from './LanguageSwitcherFloat';

import ScoreBoard from './ScoreBoard';
import Leaderboard from './Leaderboard';
import SkillAnalysis from './SkillAnalysis';
import LanguageSelector from './LanguageSelector';
import ComingSoonCard from './ComingSoonCard';
import { Button } from '@/components/ui/button';

import { getStoredSettings, type Question, type GameSettings, defaultGameSettings } from '@/data/questions';
import { type GameModeId, type DifficultyLevel } from '@/data/contentTemplates';
import { type PlayerStats, type PlayerAnswer, type SkillTotals } from './domain/thinkFeelTypes';
import { createInitialPlayerStats, initialSkillTotals } from './domain/thinkFeelDefaults';
import { defaultUnlockedLevels } from './domain/unlockedLevelsRepository';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { ReflectionResponse } from './ReflectionGate';
import { PuzzleCompletionReflection, type PuzzleReflectionResponse } from './PuzzleCompletionReflection';
import { UnifiedSessionService, createThinkFeelSession, createSudokuSession, getCurrentProfileId } from '@/services/game/UnifiedSessionService';
import { useSessionEngineSync } from '@/hooks/useSessionEngineSync';
import { useFreeSessionTimeout } from '@/hooks/useFreeSessionTimeout';

const ThinkFeelGame = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const {
    profiles,
    currentProfile,
    sessions,
    avatars,
    createProfile,
    selectProfile,
    saveGameSession,
    getLeaderboard,
    getSkillAnalysis,
    ensureDemoProfile,
  } = usePlayerProfile();

  const {
    enabled: soundEnabled,
    toggleSound,
    playGameStart,
    playCorrect,
    playWrong,
    playVictory,
  } = useSoundEffects();

  // Phase 3: Parallel SessionEngine integration (runs alongside legacy flow)
  const sessionSync = useSessionEngineSync();

  // ---------------------------------------------------------------------------
  // Core game state
  // ---------------------------------------------------------------------------
  const [gamePhase, setGamePhase] = useState<GamePhaseShell>('profile');
  const [currentGameMode, setCurrentGameMode] = useState<GameModeId>('think-feel');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [gameSettings, setGameSettings] = useState<GameSettings>(defaultGameSettings);

  // Free-tier 30-minute session timeout
  const isPremiumUser = user.subscriptionStatus === 'active'
    || user.role === 'teacherAdmin'
    || user.role === 'collegeAdmin'
    || user.role === 'premiumPlayer';

  const playingPhaseSet = new Set<string>([
    'playing', 'consequence-playing', 'scenario-playing',
    'sudoku-playing', 'hanoi', 'clock-playing', 'yoga-playing',
    'review', 'results', 'language-games',
  ]);
  const isInPlayingPhase = playingPhaseSet.has(gamePhase);

  const handleSessionTimeout = useCallback(() => {
    setGamePhase('profile');
  }, []);

  useFreeSessionTimeout({
    profileId: currentProfile?.id || user?.id || 'guest',
    isPremium: isPremiumUser,
    onTimeout: handleSessionTimeout,
    isActive: isInPlayingPhase,
  });

  // Player state
  const [isSinglePlayer, setIsSinglePlayer] = useState(true);
  const [player1Name, setPlayer1Name] = useState('Player 1');
  const [player2Name, setPlayer2Name] = useState('Player 2');
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);

  // Question state
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [player1Answers, setPlayer1Answers] = useState<PlayerAnswer[]>([]);
  const [player2Answers, setPlayer2Answers] = useState<PlayerAnswer[]>([]);

  // Skill tracking
  const [skillTotals, setSkillTotals] = useState<SkillTotals>({ ...initialSkillTotals });
  const [player1Stats, setPlayer1Stats] = useState<PlayerStats>(createInitialPlayerStats('Player 1'));
  const [player2Stats, setPlayer2Stats] = useState<PlayerStats>(createInitialPlayerStats('Player 2'));

  // Scenario & Consequence questions (for Logic Detectives / Think-Feel modes)
  const [scenarioQuestions, setScenarioQuestions] = useState<ScenarioQuestion[]>([]);
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [consequenceQuestions, setConsequenceQuestions] = useState<ConsequenceQuestion[]>([]);
  const [currentConsequenceIndex, setCurrentConsequenceIndex] = useState(0);

  // A/B testing & analytics (passed to hooks)
  const [, setAbTestSessionId] = useState<string | null>(null);
  const [, setGameStartTs] = useState<number>(0);

  // UI state
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showReflectionGate, _setShowReflectionGate] = useState(false);
  const [feedback] = useState<unknown>(null);

  // Playtime tracking for demo/guest profiles: batch-record every 5s while playing
  const playtimeAccRef = useRef<number>(0);
  const playtimeIntervalRef = useRef<number | null>(null);

  // Start/stop playtime recording when entering/exiting active game phases
  useEffect(() => {
    const playingPhases = new Set([
      'playing',
      'consequence-playing',
      'scenario-playing',
      'sudoku-playing',
      'hanoi',
      'clock-playing',
      'quiz',
      'review',
      'results',
    ]);

    const isPlaying = playingPhases.has(gamePhase as string);
    const profileId = currentProfile?.id || user?.id || (() => {
      try {
        const g = localStorage.getItem(APP_CONFIG.GUEST_PROFILE_KEY);
        return g ? JSON.parse(g).id : 'guest-1';
      } catch { return 'guest-1'; }
    })();

    if (isPlaying) {
      try {
        if (!canStartSession(profileId)) {
          const rem = remainingSeconds(profileId);
          alert(`Demo daily limit reached. ${Math.ceil(rem / 60)} minutes remaining.`);
          setGamePhase('mode-select');
          return;
        }

        playtimeAccRef.current = 0;
        playtimeIntervalRef.current = window.setInterval(() => {
          playtimeAccRef.current += 1;
          if (playtimeAccRef.current >= 5) {
            recordSeconds(profileId, playtimeAccRef.current);
            playtimeAccRef.current = 0;
          }
        }, 1000) as unknown as number;
      } catch (e) {
        console.warn('Playtime tracking start failed', e);
      }
    } else {
      // stop and flush
      try {
        if (playtimeIntervalRef.current) {
          clearInterval(playtimeIntervalRef.current);
          playtimeIntervalRef.current = null;
        }
        if (playtimeAccRef.current > 0) {
          recordSeconds(profileId, playtimeAccRef.current);
          playtimeAccRef.current = 0;
        }
      } catch (e) {
        console.warn('Playtime tracking stop failed', e);
      }
    }

    return () => {
      try {
        if (playtimeIntervalRef.current) {
          clearInterval(playtimeIntervalRef.current);
          playtimeIntervalRef.current = null;
        }
        if (playtimeAccRef.current > 0) {
          recordSeconds(profileId, playtimeAccRef.current);
          playtimeAccRef.current = 0;
        }
      } catch (e) {
        console.warn('Playtime tracking cleanup failed', e);
      }
    };
  }, [gamePhase, currentProfile?.id, user?.id, setGamePhase]);

  // Phase 3: Start/end SessionEngine session in sync with game phase
  const sessionSyncStartedRef = useRef(false);
  useEffect(() => {
    const isPlaying = gamePhase === 'playing' || gamePhase === 'consequence-playing' || gamePhase === 'scenario-playing';
    const isEnding = gamePhase === 'review' || gamePhase === 'results' || gamePhase === 'mode-select' || gamePhase === 'profile';

    if (isPlaying && !sessionSyncStartedRef.current) {
      sessionSyncStartedRef.current = true;
      const age = currentProfile?.age ?? 8;
      void sessionSync.onGameStart({
        moduleId: currentGameMode,
        profileId: getCurrentProfileId(String(currentProfile?.id || '')),
        age,
        ageGroup: age <= 5 ? '3-5' : age <= 7 ? '5-7' : age <= 10 ? '8-10' : age <= 13 ? '11-13' : '14-17',
        language,
        maxQuestions: gameSettings.questionsPerRound || 10,
        initialDifficulty: difficulty,
      });
    }

    if (isEnding && sessionSyncStartedRef.current) {
      sessionSyncStartedRef.current = false;
      void sessionSync.onGameEnd();
    }
  }, [gamePhase, currentGameMode, currentProfile, language, difficulty, gameSettings.questionsPerRound, sessionSync]);

  // Sudoku state
  const [sudokuScore, setSudokuScore] = useState(0);
  const [sudokuCorrect, setSudokuCorrect] = useState(0);
  const [sudokuTotal, setSudokuTotal] = useState(0);

  // Unlocked levels - use default for now
  const unlockedLevels = useMemo(() => defaultUnlockedLevels, []);

  // ---------------------------------------------------------------------------
  // Game setup hook - wrapper setters for type compatibility
  // ---------------------------------------------------------------------------
  const setPlayer1StatsWrapper = useCallback((stats: PlayerStatsLike) => {
    setPlayer1Stats(stats as PlayerStats);
  }, []);

  const setPlayer2StatsWrapper = useCallback((stats: PlayerStatsLike) => {
    setPlayer2Stats(stats as PlayerStats);
  }, []);

  const setSkillTotalsWrapper = useCallback((totals: SkillTotalsLike) => {
    setSkillTotals(totals as SkillTotals);
  }, []);

  const { handleSelectDifficulty, handleStartByAge } = useGameSetup({
    user: { id: user.id, role: user.role, emailOrPhone: user.emailOrPhone },
    language,
    currentProfileId: currentProfile?.id,
    childAge: currentProfile?.age,
    currentGameMode,
    isSinglePlayer,
    player1Name,
    player2Name,
    playGameStart,
    setDifficulty,
    setGameSettings,
    setQuestions,
    setCurrentQuestionIndex,
    setCurrentPlayer,
    setPlayer1Answers: setPlayer1Answers as unknown as (a: unknown[]) => void,
    setPlayer2Answers: setPlayer2Answers as unknown as (a: unknown[]) => void,
    setSkillTotals: setSkillTotalsWrapper,
    setPlayer1Stats: setPlayer1StatsWrapper,
    setPlayer2Stats: setPlayer2StatsWrapper,
    setScenarioQuestionsState: setScenarioQuestions,
    setCurrentScenarioIndex,
    setConsequenceQuestionsState: setConsequenceQuestions,
    setCurrentConsequenceIndex,
    setAbTestSessionId,
    setGameStartTs,
    setGamePhase: setGamePhase as unknown as (p: string) => void,
  });

  // ---------------------------------------------------------------------------
  // Profile handlers
  // ---------------------------------------------------------------------------
  const handleCreateProfile = useCallback(
    async (name: string, avatar: string, age?: number) => {
      try {
        await createProfile(name, avatar, typeof age === 'number' ? age : undefined);
        setPlayer1Name(name);
        setGamePhase('mode-select');
      } catch (err) {
        // If createProfile throws (e.g., permission denied), show console and keep on profile screen
        console.warn('[handleCreateProfile] failed to create profile', err);
      }
    },
    [createProfile]
  );

  const handleSelectProfile = useCallback(
    (profile: PlayerProfile) => {
      selectProfile(profile);
      setPlayer1Name(profile.name);
      setGamePhase('mode-select');
    },
    [selectProfile]
  );

  const handleContinueAsGuest = useCallback(() => {
    // If we're in kid demo mode, ensure a demo profile exists so we don't hit parent-only createProfile.
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      const role = raw ? (JSON.parse(raw) as { role?: string }).role : null;
      if (role === 'kid') {
        void ensureDemoProfile('kid').then((p) => {
          if (p) {
            selectProfile(p);
            setPlayer1Name(p.name);
          } else {
            setPlayer1Name('Guest');
          }
          setGamePhase('mode-select');
        });
        return;
      }
    } catch {
      // ignore
    }
    setPlayer1Name('Guest');
    setGamePhase('mode-select');
  }, [ensureDemoProfile, selectProfile]);

  const handleBackFromProfile = useCallback(() => {
    // No-op for now (profile is entry point)
  }, []);

  // ---------------------------------------------------------------------------
  // Mode selection handlers
  // ---------------------------------------------------------------------------
  const handleSelectGameMode = useCallback((mode: GameModeId) => {
    setCurrentGameMode(mode);

    // Direct routing for mini-games
    const directRoutes: Partial<Record<GameModeId, GamePhaseShell>> = {
      'tower-hanoi': 'hanoi',
      'yoga-kids': 'yoga-playing',
      'clock-quest': 'clock-playing',
      'santa-delivery': 'santa-delivery',
      'language-games': 'language-games', // NEW: LanguageBee
      'logic-detectives': 'logic-detective-playing', // FIX: bypass broken useGameSetup pipeline
      lego: 'lego-coming-soon',
    };

    if (directRoutes[mode]) {
      setGamePhase(directRoutes[mode]!);
    } else {
      setGamePhase('welcome');
    }
  }, []);

  const handleSwitchProfile = useCallback(() => {
    setGamePhase('profile');
  }, []);

  const handleShowLeaderboard = useCallback(() => {
    setGamePhase('leaderboard');
  }, []);

  const handleShowSkills = useCallback(() => {
    setGamePhase('skills');
  }, []);

  const handleAdminAccess = useCallback(() => {
    console.log('Admin access requested');
  }, []);

  // ---------------------------------------------------------------------------
  // Welcome screen handlers
  // ---------------------------------------------------------------------------
  const handleStartGame = useCallback(
    (p1: string, p2: string | null, singlePlayer: boolean) => {
      setPlayer1Name(p1);
      setPlayer2Name(p2 || 'Player 2');
      setIsSinglePlayer(singlePlayer);

      // Age-band auto-start: derive difficulty from child's profile age.
      // No difficulty picker needed — the adaptive engine determines content.
      // Teacher/admin can still override via handleSelectDifficulty if needed.
      handleStartByAge();
    },
    [handleStartByAge]
  );

  // ---------------------------------------------------------------------------
  // Gameplay handlers
  // ---------------------------------------------------------------------------
  const handleAnswer = useCallback(
    (correct: boolean, timeLeft: number, selectedIndex: number | null) => {
      const question = questions[currentQuestionIndex];

      // Phase 3: Feed answer to SessionEngine in parallel
      if (question && selectedIndex != null) {
        void sessionSync.onAnswer({
          questionId: question.id,
          choiceId: `${question.id}-opt-${selectedIndex}`,
          responseTimeMs: Math.max(0, (gameSettings.timeLimits?.easy ?? 30) - timeLeft) * 1000,
          hintsUsed: 0,
          optionsExamined: question.options?.length ?? 4,
        });
      }

      const answer: PlayerAnswer = {
        questionIndex: currentQuestionIndex,
        selectedOptionIndex: selectedIndex,
        correct,
        timeLeft,
      };

      if (correct) {
        playCorrect();
        const question = questions[currentQuestionIndex];
        const skill = question?.skill as keyof SkillTotals;
        const scoreBonus = timeLeft > 0 ? Math.ceil(timeLeft / 5) * 10 : 10;

        if (currentPlayer === 1) {
          setPlayer1Stats((prev) => ({
            ...prev,
            score: prev.score + scoreBonus,
            correctAnswers: prev.correctAnswers + 1,
            skills: {
              ...prev.skills,
              [skill]: (prev.skills[skill] || 0) + 1,
            },
          }));
          setPlayer1Answers((prev) => [...prev, answer]);
        } else {
          setPlayer2Stats((prev) => ({
            ...prev,
            score: prev.score + scoreBonus,
            correctAnswers: prev.correctAnswers + 1,
            skills: {
              ...prev.skills,
              [skill]: (prev.skills[skill] || 0) + 1,
            },
          }));
          setPlayer2Answers((prev) => [...prev, answer]);
        }
      } else {
        playWrong();
        if (currentPlayer === 1) {
          setPlayer1Answers((prev) => [...prev, answer]);
        } else {
          setPlayer2Answers((prev) => [...prev, answer]);
        }
      }

      // Advance to next question or end round
      const settings = getStoredSettings();
      const questionsPerPlayer = settings.questionsPerRound;
      const isLastQuestion = currentQuestionIndex >= questionsPerPlayer - 1;

      if (isSinglePlayer) {
        if (isLastQuestion) {
          setGamePhase('review');
        } else {
          setCurrentQuestionIndex((prev) => prev + 1);
        }
      } else {
        if (currentPlayer === 1) {
          if (isLastQuestion) {
            setCurrentPlayer(2);
            setCurrentQuestionIndex(0);
          } else {
            setCurrentQuestionIndex((prev) => prev + 1);
          }
        } else {
          if (isLastQuestion) {
            setGamePhase('review');
          } else {
            setCurrentQuestionIndex((prev) => prev + 1);
          }
        }
      }
    },
    [currentQuestionIndex, currentPlayer, isSinglePlayer, questions, playCorrect, playWrong, sessionSync, gameSettings]
  );

  const handleQuit = useCallback(() => {
    setGamePhase('mode-select');
  }, []);

  const handleReflectionContinue = useCallback((_response: ReflectionResponse) => {
    // Keep legacy flow: close the gate and continue.
    // Note: detailed reflection analytics is handled inside ReflectionGate/useAnswerHandler in other flows.
    _setShowReflectionGate(false);
    setCurrentQuestionIndex((prev) => prev + 1);
  }, []);

  // ---------------------------------------------------------------------------
  // Review & Results handlers
  // ---------------------------------------------------------------------------
  const handleContinueFromReview = useCallback(() => {
    playVictory();
    setGamePhase('results');

    if (currentProfile) {
      // Save to existing session storage
      saveGameSession({
        playerId: currentProfile.id,
        playerName: player1Name,
        difficulty: difficulty as 'easy' | 'medium' | 'hard',
        score: player1Stats.score,
        correctAnswers: player1Stats.correctAnswers,
        totalQuestions: questions.length,
        skills: player1Stats.skills,
        skillTotals,
      });

      // Also save to unified session storage for parent dashboard
      try {
        const unifiedProfileId = getCurrentProfileId(String(currentProfile.id));
        console.log('[ThinkFeelGame] Saving session with profileId:', unifiedProfileId);

        const sessionInput = createThinkFeelSession(unifiedProfileId, {
          score: player1Stats.score,
          correctAnswers: player1Stats.correctAnswers,
          totalQuestions: questions.length,
          difficulty: difficulty as 'easy' | 'medium' | 'hard',
          skills: player1Stats.skills,
        });
        UnifiedSessionService.saveSession(sessionInput);
        console.log('[ThinkFeelGame] Session saved for parent dashboard');
      } catch (err) {
        console.warn('[ThinkFeelGame] Failed to save unified session:', err);
      }
    }
  }, [currentProfile, player1Name, difficulty, player1Stats, questions.length, skillTotals, saveGameSession, playVictory]);

  const handlePlayAgain = useCallback(() => {
    setCurrentQuestionIndex(0);
    setCurrentPlayer(1);
    setPlayer1Answers([]);
    setPlayer2Answers([]);
    setPlayer1Stats(createInitialPlayerStats(player1Name));
    setPlayer2Stats(createInitialPlayerStats(player2Name));
    setGamePhase('difficulty');
  }, [player1Name, player2Name]);

  const handleChangeDifficulty = useCallback(() => {
    setGamePhase('difficulty');
  }, []);

  const handleGoHome = useCallback(() => {
    setGamePhase('mode-select');
  }, []);

  // ---------------------------------------------------------------------------
  // Consequence question handlers
  // ---------------------------------------------------------------------------
  const handleConsequenceComplete = useCallback(
    (result: {
      questionId: string;
      choiceId: string;
      helpfulness: number;
      thinkingPattern: string;
      decisionTimeMs: number;
      helpful: boolean;
    }) => {
      // Phase 3: Feed consequence answer to SessionEngine in parallel
      void sessionSync.onAnswer({
        questionId: result.questionId,
        choiceId: result.choiceId,
        responseTimeMs: result.decisionTimeMs,
        hintsUsed: 0,
        optionsExamined: 4,
      });

      if (result.helpful) {
        playCorrect();
        // Update player stats when answer is helpful
        const scoreBonus = Math.max(10, 100 - Math.floor(result.decisionTimeMs / 1000));
        setPlayer1Stats((prev) => ({
          ...prev,
          score: prev.score + scoreBonus,
          correctAnswers: prev.correctAnswers + 1,
          skills: {
            ...prev.skills,
            empathy: (prev.skills.empathy || 0) + 1,
          },
        }));
      }

      if (currentConsequenceIndex >= consequenceQuestions.length - 1) {
        // Save session when consequence game completes
        playVictory();
        if (currentProfile) {
          // Need to get the latest stats after the update above
          const finalScore = player1Stats.score + (result.helpful ? Math.max(10, 100 - Math.floor(result.decisionTimeMs / 1000)) : 0);
          const finalCorrect = player1Stats.correctAnswers + (result.helpful ? 1 : 0);
          const empathyScore = (player1Stats.skills.empathy || 0) + (result.helpful ? 1 : 0);

          saveGameSession({
            playerId: currentProfile.id,
            playerName: player1Name,
            difficulty: difficulty as 'easy' | 'medium' | 'hard',
            score: finalScore,
            correctAnswers: finalCorrect,
            totalQuestions: consequenceQuestions.length,
            skills: {
              emotion: 0,
              logic: 0,
              empathy: empathyScore,
              'problem-solving': 0,
            },
            skillTotals: {
              emotion: 0,
              logic: 0,
              empathy: consequenceQuestions.length,
              'problem-solving': 0,
            },
          });
        }
        setGamePhase('results');
      } else {
        setCurrentConsequenceIndex((prev) => prev + 1);
      }
    },
    [currentConsequenceIndex, consequenceQuestions.length, playCorrect, playVictory, currentProfile, player1Name, difficulty, player1Stats, saveGameSession]
  );

  // ---------------------------------------------------------------------------
  // Scenario question handlers
  // ---------------------------------------------------------------------------
  const handleScenarioComplete = useCallback(
    (_result: unknown) => {
      if (currentScenarioIndex >= scenarioQuestions.length - 1) {
        // Save session when scenario game completes
        playVictory();
        if (currentProfile) {
          saveGameSession({
            playerId: currentProfile.id,
            playerName: player1Name,
            difficulty: difficulty as 'easy' | 'medium' | 'hard',
            score: player1Stats.score,
            correctAnswers: player1Stats.correctAnswers,
            totalQuestions: scenarioQuestions.length,
            skills: player1Stats.skills,
            skillTotals,
          });
        }
        setGamePhase('results');
      } else {
        setCurrentScenarioIndex((prev) => prev + 1);
      }
    },
    [currentScenarioIndex, scenarioQuestions.length, playVictory, currentProfile, player1Name, difficulty, player1Stats, skillTotals, saveGameSession]
  );

  // ---------------------------------------------------------------------------
  // Sudoku handlers
  // ---------------------------------------------------------------------------
  const handleSudokuComplete = useCallback((score: number, correct: number, total: number) => {
    setSudokuScore(score);
    setSudokuCorrect(correct);
    setSudokuTotal(total);
    playVictory();

    // Go to reflection first, then results
    setGamePhase('sudoku-reflection');

    // Save to unified session storage for parent dashboard
    if (currentProfile) {
      try {
        const unifiedProfileId = getCurrentProfileId(String(currentProfile.id));
        console.log('[Sudoku] Saving session with profileId:', unifiedProfileId);

        const sessionInput = createSudokuSession(unifiedProfileId, {
          score,
          correctCells: correct,
          totalCells: total,
          timeSeconds: 300, // Approximate
          difficulty: difficulty as 'easy' | 'medium' | 'hard',
        });
        UnifiedSessionService.saveSession(sessionInput);
        console.log('[Sudoku] Session saved for parent dashboard');
      } catch (err) {
        console.warn('[Sudoku] Failed to save session:', err);
      }
    }
  }, [playVictory, currentProfile, difficulty]);

  // Handle Sudoku reflection completion
  const handleSudokuReflectionComplete = useCallback((_response: PuzzleReflectionResponse) => {
    setGamePhase('sudoku-results');
  }, []);

  // ---------------------------------------------------------------------------
  // Mini-game handlers
  // ---------------------------------------------------------------------------
  const handleYogaComplete = useCallback(() => {
    playVictory();
    setGamePhase('mode-select');
  }, [playVictory]);

  const handleClockComplete = useCallback((_score: number) => {
    playVictory();
    setGamePhase('mode-select');
  }, [playVictory]);

  const handleBackToModes = useCallback(() => {
    setGamePhase('mode-select');
  }, []);

  // ---------------------------------------------------------------------------
  // Language handlers
  // ---------------------------------------------------------------------------
  const handlePickLanguage = useCallback(() => {
    setShowLanguagePicker(true);
  }, []);
  void handlePickLanguage;

  // ---------------------------------------------------------------------------
  // Build route nodes
  // ---------------------------------------------------------------------------
  const profileRoutes = ProfileRoutes({
    profiles,
    avatars,
    onCreateProfile: handleCreateProfile,
    onSelectProfile: handleSelectProfile,
    onContinueAsGuest: handleContinueAsGuest,
    onBackFromProfile: handleBackFromProfile,
    currentProfileName: currentProfile?.name || player1Name,
    currentProfileAvatar: currentProfile?.avatar,
    onSelectGameMode: handleSelectGameMode,
    onSwitchProfile: handleSwitchProfile,
    onShowLeaderboard: handleShowLeaderboard,
    onShowSkills: handleShowSkills,
    onAdminAccess: handleAdminAccess,
    onStartGame: handleStartGame,
    multiplayerEnabled: gameSettings.multiplayerEnabled,
    currentGameMode,
    player1Name,
    player2Name,
    isSinglePlayer,
    unlockedLevels,
    onSelectDifficulty: handleSelectDifficulty,
    onBackToModeSelect: handleBackToModes,
  });

  const thinkFeelRoutes = ThinkFeelRoutes({
    questions,
    currentQuestionIndex,
    currentPlayer,
    player1Name,
    player2Name,
    difficulty,
    gameMode: currentGameMode,
    gameSettings,
    timeLimit: gameSettings.timeLimits[difficulty as 'easy' | 'medium' | 'hard'] || 30,
    feedback,
    showReflectionGate,
    onAnswer: handleAnswer,
    onQuit: handleQuit,
    onReflectionContinue: handleReflectionContinue,
    playerAnswers: currentPlayer === 1 ? player1Answers : player2Answers,
    onContinueFromReview: handleContinueFromReview,
    player1Stats,
    player2Stats,
    onPlayAgain: handlePlayAgain,
    onChangeDifficulty: handleChangeDifficulty,
    onGoHome: handleGoHome,
    isSinglePlayer,
    insightsUserId: currentProfile?.id,
    consequenceQuestions,
    currentConsequenceIndex,
    onConsequenceComplete: handleConsequenceComplete,
    scenarioQuestions,
    currentScenarioIndex,
    onScenarioComplete: handleScenarioComplete,
    playerAge: currentProfile?.age,
  });

  const sudokuRoutes = SudokuRoutes({
    difficulty,
    playerName: player1Name,
    sudokuScore,
    sudokuCorrect,
    sudokuTotal,
    onSudokuComplete: handleSudokuComplete,
    onPlayAgain: handlePlayAgain,
    onChangeDifficulty: handleChangeDifficulty,
    onGoHome: handleGoHome,
  });

  const miniGameRoutes = MiniGameRoutes({
    playerName: player1Name,
    playerAge: currentProfile?.age || 9,
    profileId: currentProfile?.id,
    onGoHome: handleGoHome,
    onBackToModes: handleBackToModes,
    onYogaComplete: handleYogaComplete,
    onClockComplete: handleClockComplete,
  });

  // LanguageBee route
  const languageBeeRoute = (
    <LanguageBeeRoute
      profileId={currentProfile?.id || user?.id || 'guest'}
      childName={currentProfile?.name || player1Name}
      ageBand={(() => {
        // PlayerProfile is minimal (no ageBand). If server profile includes age in the future,
        // map it here. For now, default to the target age band for LanguageBee.
        const maybeAge = (currentProfile as unknown as { age?: number } | null | undefined)?.age;
        if (typeof maybeAge === 'number') {
          if (maybeAge <= 5) return '3-5';
          if (maybeAge <= 7) return '5-7';
          if (maybeAge <= 10) return '8-10';
          if (maybeAge <= 13) return '11-13';
          return '14-17';
        }
        return '8-10';
      })()}
      onExit={handleBackToModes}
    />
  );

  // Logic Detectives route — bypasses legacy useGameSetup / ScenarioQuestionsAPI pipeline
  const logicDetectivesRoute = (
    <LogicDetectivesRoute
      playerName={currentProfile?.name || player1Name}
      playerAge={currentProfile?.age || 8}
      onExit={handleBackToModes}
    />
  );

  // ---------------------------------------------------------------------------
  // Chrome components
  // ---------------------------------------------------------------------------
  const soundToggle = <SoundToggle enabled={soundEnabled} onToggle={toggleSound} />;

  // Empty languageToggle - using LanguageSwitcherFloat (bottom-right) instead
  const languageToggle = null;

  const showQuitPhases = new Set<string>([
    'playing', 'consequence-playing', 'scenario-playing',
    'sudoku-playing', 'yoga-playing', 'clock-playing', 'hanoi',
  ]);
  const quitButton =
    showQuitPhases.has(gamePhase) ? (
      <Button
        variant="ghost"
        size="sm"
        onClick={handleQuit}
        className="fixed top-4 left-4 z-50"
      >
        ✕ Quit
      </Button>
    ) : null;

  const scoreBoard =
    gamePhase === 'playing' ? (
      <ScoreBoard
        player1Name={player1Name}
        player2Name={player2Name}
        player1Score={player1Stats.score}
        player2Score={player2Stats.score}
        currentRound={currentQuestionIndex + 1}
        totalRounds={gameSettings.questionsPerRound}
        isSinglePlayer={isSinglePlayer}
        player1Skills={player1Stats.skills}
        player2Skills={player2Stats.skills}
      />
    ) : undefined;

  // ---------------------------------------------------------------------------
  // Language picker overlay
  // ---------------------------------------------------------------------------
  if (showLanguagePicker) {
    return <LanguageSelector />;
  }

  // ---------------------------------------------------------------------------
  // Leaderboard view
  // ---------------------------------------------------------------------------
  if (gamePhase === 'leaderboard') {
    return (
      <Leaderboard
        leaderboard={sessions}
        currentPlayerId={currentProfile?.id}
        onClose={handleGoHome}
        getLeaderboard={getLeaderboard}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // Skills analysis view
  // ---------------------------------------------------------------------------
  if (gamePhase === 'skills') {
    const skillData = currentProfile ? getSkillAnalysis(currentProfile.id) : null;
    return (
      <SkillAnalysis
        playerName={currentProfile?.name || player1Name}
        data={skillData}
        onClose={handleGoHome}
        onPlayToImprove={(skill) => {
          console.log('Play to improve:', skill);
          setGamePhase('difficulty');
        }}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // Lego coming soon
  // ---------------------------------------------------------------------------
  if (gamePhase === 'lego-coming-soon') {
    return <ComingSoonCard title="LEGO Builder" onBack={handleBackToModes} />;
  }

  // ---------------------------------------------------------------------------
  // Main shell render
  // ---------------------------------------------------------------------------
  return (
    <>
      {/* Language Switcher - Available in all game phases */}
      <LanguageSwitcherFloat />

      <ThinkFeelGameShell
        chrome={{
          soundToggle,
          languageToggle,
          quitButton,
        }}
        gamePhase={gamePhase}
        scoreBoard={scoreBoard}
        contentPaddingClassName="pt-16"
        profile={profileRoutes.profile}
        modeSelect={profileRoutes.modeSelect}
        welcome={profileRoutes.welcome}
        difficulty={profileRoutes.difficulty}
        playing={thinkFeelRoutes.playing}
        consequencePlaying={thinkFeelRoutes.consequencePlaying}
        review={thinkFeelRoutes.review}
        results={thinkFeelRoutes.results}
        scenarioPlaying={thinkFeelRoutes.scenarioPlaying}
        sudokuPlaying={sudokuRoutes.sudokuPlaying}
        sudokuReflection={
          <PuzzleCompletionReflection
            result={{
              gameType: 'sudoku',
              completed: sudokuCorrect === sudokuTotal,
              score: sudokuTotal > 0 ? Math.round((sudokuCorrect / sudokuTotal) * 100) : 0,
              timeSeconds: 300,
              difficulty: difficulty as 'easy' | 'medium' | 'hard',
              errorsCount: sudokuTotal - sudokuCorrect,
            }}
            playerName={player1Name}
            playerAge={currentProfile?.age || 8}
            profileId={currentProfile?.id || 'local'}
            onComplete={handleSudokuReflectionComplete}
            onSkip={() => setGamePhase('sudoku-results')}
          />
        }
        sudokuResults={sudokuRoutes.sudokuResults}
        yogaPlaying={miniGameRoutes.yogaPlaying}
        clockPlaying={miniGameRoutes.clockPlaying}
        hanoi={miniGameRoutes.hanoi}
        santaDelivery={miniGameRoutes.santaDelivery}
        languageGames={languageBeeRoute}
        logicDetectivesPlaying={logicDetectivesRoute}
      />
    </>
  );
};

export default ThinkFeelGame;
