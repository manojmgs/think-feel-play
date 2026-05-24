/**
 * ThinkFeelGame — Root Game Orchestrator
 *
 * SRP: Composes hooks and routes. Contains ZERO business logic.
 * All state management, scoring, session tracking, and persistence
 * are delegated to purpose-built hooks.
 *
 * Architecture: Hooks → Routes → Shell (Presentation)
 *
 * Hooks (each with single responsibility):
 *   usePlayerProfile    → profile CRUD
 *   useSoundEffects     → audio
 *   useGameSetup        → question loading + difficulty init
 *   usePlaytimeTracker  → demo playtime enforcement
 *   useSessionSyncLifecycle → Phase 3 SessionEngine parallel sync
 *   useGameSessionSaver → dual-storage session persistence
 *   useFreeSessionTimeout → 30-min free-tier guard
 *
 * Routes (presentational wiring):
 *   ProfileRoutes, ThinkFeelRoutes, SudokuRoutes, MiniGameRoutes,
 *   LanguageBeeRoute, LogicDetectivesRoute
 */

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/useAuth';
import { usePlayerProfile, type PlayerProfile } from '@/hooks/usePlayerProfile';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useGameSetup, type PlayerStatsLike, type SkillTotalsLike } from './hooks/useGameSetup';
import { usePlaytimeTracker } from './hooks/usePlaytimeTracker';
import { useSessionSyncLifecycle } from './hooks/useSessionSyncLifecycle';
import { useGameSessionSaver } from './hooks/useGameSessionSaver';
import { useSessionEngineSync } from '@/hooks/useSessionEngineSync';
import { useFreeSessionTimeout } from '@/hooks/useFreeSessionTimeout';
import { useSessionWindow } from '@/hooks/useSessionWindow';
import { resolveAgeGroup } from '@/components/game/_platform/types/ageBands';
import { APP_CONFIG } from '@/config/appConfig';

import { ChildFirstSessionFlow, type SessionSummary } from './ChildFirstSessionFlow';
import { SessionPauseScreen } from './SessionPauseScreen';

import ThinkFeelGameShell, { type GamePhaseShell } from './ThinkFeelGameShell';
import { GameTopBar } from './_platform/chrome/GameTopBar';
import { ProfileRoutes } from './routes/ProfileRoutes';
import { ThinkFeelRoutes } from './routes/ThinkFeelRoutes';
import { SudokuRoutes } from './routes/SudokuRoutes';
import { MiniGameRoutes } from './routes/MiniGameRoutes';
import { LanguageBeeRoute } from './routes/LanguageBeeRoute';
import { LogicDetectivesRoute } from './routes/LogicDetectivesRoute';
import { CreativeLabRoute } from './routes/CreativeLabRoute';
import { FocusArenaRoute } from './routes/FocusArenaRoute';
import { LanguageSwitcherFloat } from './LanguageSwitcherFloat';

import ScoreBoard from './ScoreBoard';
import Leaderboard from './Leaderboard';
import SkillAnalysis from './SkillAnalysis';
import LanguageSelector from './LanguageSelector';
import ComingSoonCard from './ComingSoonCard';
import { PuzzleCompletionReflection, type PuzzleReflectionResponse } from './PuzzleCompletionReflection';

import { getStoredSettings, type Question, type GameSettings, defaultGameSettings } from '@/data/questions';
import { type GameModeId, type DifficultyLevel } from '@/data/contentTemplates';
import { type PlayerStats, type PlayerAnswer, type SkillTotals } from './domain/thinkFeelTypes';
import { createInitialPlayerStats, initialSkillTotals } from './domain/thinkFeelDefaults';
import { defaultUnlockedLevels } from './domain/unlockedLevelsRepository';
import {
  ACTIVE_PLAYING_PHASES,
  QUIT_BUTTON_PHASES,
  DIRECT_ROUTE_MAP,
  TIME_BONUS_DIVISOR,
  SCORE_MULTIPLIER,
  MIN_CORRECT_SCORE,
  SUDOKU_APPROX_DURATION_SEC,
  PREMIUM_ROLES,
  PREMIUM_SUB_STATUS,
} from './domain/thinkFeelConstants';

import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { ReflectionResponse } from './ReflectionGate';

const DEMO_CONTINUE_TO_MODES_KEY = 'pequemente_demo_continue_to_modes';

// ── Profile ID resolver (pure) ───────────────────────────��────────────────────

function resolveProfileId(profileId?: string, userId?: string): string {
  if (profileId) return profileId;
  if (userId) return userId;
  try {
    const raw = localStorage.getItem(APP_CONFIG.GUEST_PROFILE_KEY);
    return raw ? JSON.parse(raw).id : 'guest-1';
  } catch {
    return 'guest-1';
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

const ThinkFeelGame = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const playerProfile = usePlayerProfile();
  const sound = useSoundEffects();
  const sessionSync = useSessionEngineSync();

  const { currentProfile } = playerProfile;
  const profileId = resolveProfileId(currentProfile?.id, user?.id);

  // ── Core game state ─────────────────────────────────────────────────────────

  const [gamePhase, setGamePhase] = useState<GamePhaseShell>('profile');
  const [currentGameMode, setCurrentGameMode] = useState<GameModeId>('think-feel');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [gameSettings, setGameSettings] = useState<GameSettings>(defaultGameSettings);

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

  // Scenario & Consequence questions
  const [scenarioQuestions, setScenarioQuestions] = useState<ScenarioQuestion[]>([]);
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [consequenceQuestions, setConsequenceQuestions] = useState<ConsequenceQuestion[]>([]);
  const [currentConsequenceIndex, setCurrentConsequenceIndex] = useState(0);

  // A/B testing & analytics
  const [, setAbTestSessionId] = useState<string | null>(null);
  const [, setGameStartTs] = useState<number>(0);

  // UI state
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showReflectionGate, _setShowReflectionGate] = useState(false);
  const [feedback] = useState<unknown>(null);
  const [sessionPaused, setSessionPaused] = useState(false);

  // Sudoku state
  const [sudokuScore, setSudokuScore] = useState(0);
  const [sudokuCorrect, setSudokuCorrect] = useState(0);
  const [sudokuTotal, setSudokuTotal] = useState(0);

  const unlockedLevels = useMemo(() => defaultUnlockedLevels, []);

  const shouldAutoContinueDemoToModes = (() => {
    try {
      return localStorage.getItem(DEMO_CONTINUE_TO_MODES_KEY) === 'true';
    } catch {
      return false;
    }
  })();

  useEffect(() => {
    if (!shouldAutoContinueDemoToModes) return;
    if (!currentProfile?.id) return;
    if (gamePhase !== 'profile') return;

    try {
      localStorage.removeItem(DEMO_CONTINUE_TO_MODES_KEY);
    } catch {
      // ignore
    }

    setGamePhase('mode-select');
  }, [currentProfile?.id, gamePhase, shouldAutoContinueDemoToModes]);

  // ── Derived values ──────────────────────────────────────────────────────────

  const isPremiumUser = user.subscriptionStatus === PREMIUM_SUB_STATUS
    || PREMIUM_ROLES.has(user.role);
  const isInPlayingPhase = ACTIVE_PLAYING_PHASES.has(gamePhase);
  const childAge = currentProfile?.age ?? 8;

  // ── Extracted hooks (SRP) ───────────────────────────────────────────────────

  const handleSessionTimeout = useCallback(() => setGamePhase('profile'), []);
  const handleLimitReached = useCallback(() => setGamePhase('mode-select'), []);
  const handleSessionWindowLimitReached = useCallback(() => setSessionPaused(true), []);

  usePlaytimeTracker({
    profileId,
    isPlaying: isInPlayingPhase,
    onLimitReached: handleLimitReached,
  });

  useSessionSyncLifecycle(sessionSync, {
    gamePhase,
    gameMode: currentGameMode,
    profileId: String(currentProfile?.id || ''),
    age: childAge,
    language,
    maxQuestions: gameSettings.questionsPerRound || 10,
    difficulty,
  });

  useFreeSessionTimeout({
    profileId,
    isPremium: isPremiumUser,
    onTimeout: handleSessionTimeout,
    isActive: isInPlayingPhase,
  });

  useSessionWindow(handleSessionWindowLimitReached);

  const sessionSaver = useGameSessionSaver(
    currentProfile?.id,
    player1Name,
    playerProfile.saveGameSession,
  );

  // ── Game setup hook ─────────────────────────────────────────────────────────

  const { handleSelectDifficulty, handleStartByAge } = useGameSetup({
    user: { id: user.id, role: user.role, emailOrPhone: user.emailOrPhone },
    language,
    currentProfileId: currentProfile?.id,
    childAge,
    currentGameMode,
    isSinglePlayer,
    player1Name,
    player2Name,
    playGameStart: sound.playGameStart,
    setDifficulty,
    setGameSettings,
    setQuestions,
    setCurrentQuestionIndex,
    setCurrentPlayer,
    setPlayer1Answers: setPlayer1Answers as unknown as (a: unknown[]) => void,
    setPlayer2Answers: setPlayer2Answers as unknown as (a: unknown[]) => void,
    setSkillTotals: (totals: SkillTotalsLike) => setSkillTotals(totals as SkillTotals),
    setPlayer1Stats: (stats: PlayerStatsLike) => setPlayer1Stats(stats as PlayerStats),
    setPlayer2Stats: (stats: PlayerStatsLike) => setPlayer2Stats(stats as PlayerStats),
    setScenarioQuestionsState: setScenarioQuestions,
    setCurrentScenarioIndex,
    setConsequenceQuestionsState: setConsequenceQuestions,
    setCurrentConsequenceIndex,
    setAbTestSessionId,
    setGameStartTs,
    setGamePhase: setGamePhase as unknown as (p: string) => void,
  });

  // ── Profile handlers ────────────────────────────────────────────────────────

  const handleCreateProfile = useCallback(
    async (name: string, avatar: string, age?: number) => {
      try {
        await playerProfile.createProfile(name, avatar, typeof age === 'number' ? age : undefined);
        setPlayer1Name(name);
        setGamePhase('mode-select');
      } catch (err) {
        console.warn('[handleCreateProfile] failed', err);
      }
    },
    [playerProfile],
  );

  const handleSelectProfile = useCallback((profile: PlayerProfile) => {
    playerProfile.selectProfile(profile);
    setPlayer1Name(profile.name);
    setGamePhase('mode-select');
  }, [playerProfile]);

  const handleContinueAsGuest = useCallback(() => {
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      const role = raw ? (JSON.parse(raw) as { role?: string }).role : null;
      if (role === 'kid') {
        void playerProfile.ensureDemoProfile('kid').then((p) => {
          if (p) { playerProfile.selectProfile(p); setPlayer1Name(p.name); }
          else { setPlayer1Name('Guest'); }
          setGamePhase('mode-select');
        });
        return;
      }
    } catch { /* ignore */ }
    setPlayer1Name('Guest');
    setGamePhase('mode-select');
  }, [playerProfile]);

  // ── Navigation handlers ─────────────────────────────────────────────────────

  const handleSelectGameMode = useCallback((mode: GameModeId) => {
    setCurrentGameMode(mode);
    const directPhase = DIRECT_ROUTE_MAP[mode];
    setGamePhase(directPhase ?? 'welcome');
  }, []);

  const handleBackToModes = useCallback(() => setGamePhase('mode-select'), []);
  const handleQuit = useCallback(() => setGamePhase('mode-select'), []);
  const handleGoHome = useCallback(() => setGamePhase('mode-select'), []);
  const handleSwitchProfile = useCallback(() => setGamePhase('profile'), []);
  const handleShowLeaderboard = useCallback(() => setGamePhase('leaderboard'), []);
  const handleShowSkills = useCallback(() => setGamePhase('skills'), []);
  const handleOpenLanguagePicker = useCallback(() => setShowLanguagePicker(true), []);
  const handleCloseLanguagePicker = useCallback(() => setShowLanguagePicker(false), []);

  const handleStartGame = useCallback(
    (p1: string, p2: string | null, singlePlayer: boolean) => {
      setPlayer1Name(p1);
      setPlayer2Name(p2 || 'Player 2');
      setIsSinglePlayer(singlePlayer);
      handleStartByAge();
    },
    [handleStartByAge],
  );

  // ── Answer handling ─────────────────────────────────────────────────────────

  const handleAnswer = useCallback(
    (correct: boolean, timeLeft: number, selectedIndex: number | null) => {
      const question = questions[currentQuestionIndex];
      if (question && selectedIndex != null) {
        void sessionSync.onAnswer({
          questionId: question.id,
          choiceId: `${question.id}-opt-${selectedIndex}`,
          responseTimeMs: Math.max(0, (gameSettings.timeLimits?.easy ?? 30) - timeLeft) * 1000,
          hintsUsed: 0,
          optionsExamined: question.options?.length ?? 4,
          interactionEvents: [],
          answerChanges: 0,
        });
      }

      const answer: PlayerAnswer = { questionIndex: currentQuestionIndex, selectedOptionIndex: selectedIndex, correct, timeLeft };

      if (correct) {
        sound.playCorrect();
        const skill = question?.skill as keyof SkillTotals;
        const scoreBonus = timeLeft > 0 ? Math.ceil(timeLeft / TIME_BONUS_DIVISOR) * SCORE_MULTIPLIER : MIN_CORRECT_SCORE;
        const updateStats = (prev: PlayerStats): PlayerStats => ({
          ...prev, score: prev.score + scoreBonus, correctAnswers: prev.correctAnswers + 1,
          skills: { ...prev.skills, [skill]: (prev.skills[skill] || 0) + 1 },
        });
        if (currentPlayer === 1) { setPlayer1Stats(updateStats); setPlayer1Answers((p) => [...p, answer]); }
        else { setPlayer2Stats(updateStats); setPlayer2Answers((p) => [...p, answer]); }
      } else {
        sound.playWrong();
        if (currentPlayer === 1) setPlayer1Answers((p) => [...p, answer]);
        else setPlayer2Answers((p) => [...p, answer]);
      }

      const settings = getStoredSettings();
      const isLast = currentQuestionIndex >= settings.questionsPerRound - 1;

      if (isSinglePlayer) {
        if (isLast) setGamePhase('review');
        else setCurrentQuestionIndex((p) => p + 1);
      } else if (currentPlayer === 1) {
        if (isLast) { setCurrentPlayer(2); setCurrentQuestionIndex(0); }
        else setCurrentQuestionIndex((p) => p + 1);
      } else {
        if (isLast) setGamePhase('review');
        else setCurrentQuestionIndex((p) => p + 1);
      }
    },
    [currentQuestionIndex, currentPlayer, isSinglePlayer, questions, sound, sessionSync, gameSettings],
  );

  const handleReflectionContinue = useCallback((_response: ReflectionResponse) => {
    _setShowReflectionGate(false);
    setCurrentQuestionIndex((p) => p + 1);
  }, []);

  // ── Review & Results ────────────────────────────────────────────────────────

  const handleContinueFromReview = useCallback(() => {
    sound.playVictory();
    setGamePhase('results');
    sessionSaver.saveThinkFeelSession({
      score: player1Stats.score, correctAnswers: player1Stats.correctAnswers,
      totalQuestions: questions.length, difficulty, skills: player1Stats.skills, skillTotals,
    });
  }, [sound, player1Stats, questions.length, difficulty, skillTotals, sessionSaver]);

  const handlePlayAgain = useCallback(() => {
    setCurrentQuestionIndex(0); setCurrentPlayer(1);
    setPlayer1Answers([]); setPlayer2Answers([]);
    setPlayer1Stats(createInitialPlayerStats(player1Name));
    setPlayer2Stats(createInitialPlayerStats(player2Name));
    setGamePhase('difficulty');
  }, [player1Name, player2Name]);

  const handleChangeDifficulty = useCallback(() => setGamePhase('difficulty'), []);

  // ── Consequence handlers ────────────────────────────────────────────────────

  const handleConsequenceComplete = useCallback(
    (result: { questionId: string; choiceId: string; helpfulness: number; thinkingPattern: string; decisionTimeMs: number; helpful: boolean }) => {
      void sessionSync.onAnswer({ questionId: result.questionId, choiceId: result.choiceId, responseTimeMs: result.decisionTimeMs, hintsUsed: 0, optionsExamined: 4, interactionEvents: [], answerChanges: 0 });

      if (result.helpful) {
        sound.playCorrect();
        const scoreBonus = Math.max(MIN_CORRECT_SCORE, 100 - Math.floor(result.decisionTimeMs / 1000));
        setPlayer1Stats((prev) => ({
          ...prev, score: prev.score + scoreBonus, correctAnswers: prev.correctAnswers + 1,
          skills: { ...prev.skills, empathy: (prev.skills.empathy || 0) + 1 },
        }));
      }

      if (currentConsequenceIndex >= consequenceQuestions.length - 1) {
        sound.playVictory();
        const finalScore = player1Stats.score + (result.helpful ? Math.max(MIN_CORRECT_SCORE, 100 - Math.floor(result.decisionTimeMs / 1000)) : 0);
        const finalCorrect = player1Stats.correctAnswers + (result.helpful ? 1 : 0);
        sessionSaver.saveThinkFeelSession({
          score: finalScore, correctAnswers: finalCorrect,
          totalQuestions: consequenceQuestions.length, difficulty,
          skills: { emotion: 0, logic: 0, empathy: (player1Stats.skills.empathy || 0) + (result.helpful ? 1 : 0), 'problem-solving': 0 },
          skillTotals: { emotion: 0, logic: 0, empathy: consequenceQuestions.length, 'problem-solving': 0 },
        });
        setGamePhase('results');
      } else {
        setCurrentConsequenceIndex((p) => p + 1);
      }
    },
    [currentConsequenceIndex, consequenceQuestions.length, sound, sessionSync, player1Stats, difficulty, sessionSaver],
  );

  // ── Scenario handlers ───────────────────────────────────────────────────────

  const handleScenarioComplete = useCallback(
    (_result: unknown) => {
      if (currentScenarioIndex >= scenarioQuestions.length - 1) {
        sound.playVictory();
        sessionSaver.saveThinkFeelSession({
          score: player1Stats.score, correctAnswers: player1Stats.correctAnswers,
          totalQuestions: scenarioQuestions.length, difficulty,
          skills: player1Stats.skills, skillTotals,
        });
        setGamePhase('results');
      } else {
        setCurrentScenarioIndex((p) => p + 1);
      }
    },
    [currentScenarioIndex, scenarioQuestions.length, sound, player1Stats, difficulty, skillTotals, sessionSaver],
  );

  // ── Sudoku handlers ─────────────────────────────────────────────────────────

  const handleSudokuComplete = useCallback((score: number, correct: number, total: number) => {
    setSudokuScore(score); setSudokuCorrect(correct); setSudokuTotal(total);
    sound.playVictory();
    setGamePhase('sudoku-reflection');
    sessionSaver.saveSudokuSession({ score, correctCells: correct, totalCells: total, timeSeconds: SUDOKU_APPROX_DURATION_SEC, difficulty });
  }, [sound, difficulty, sessionSaver]);

  const handleSudokuReflectionComplete = useCallback((_: PuzzleReflectionResponse) => setGamePhase('sudoku-results'), []);

  // ── Mini-game handlers ──────────────────────────────────────────────────────

  const handleYogaComplete = useCallback(() => { sound.playVictory(); setGamePhase('mode-select'); }, [sound]);
  const handleClockComplete = useCallback((_: number) => { sound.playVictory(); setGamePhase('mode-select'); }, [sound]);

  // ── Early-exit views ────────────────────────────────────────────────────────

  if (showLanguagePicker) return <LanguageSelector onClose={handleCloseLanguagePicker} />;

  if (gamePhase === 'leaderboard') {
    return <Leaderboard leaderboard={playerProfile.sessions} currentPlayerId={currentProfile?.id} onClose={handleGoHome} getLeaderboard={playerProfile.getLeaderboard} />;
  }

  if (gamePhase === 'skills') {
    const skillData = currentProfile ? playerProfile.getSkillAnalysis(currentProfile.id) : null;
    return <SkillAnalysis playerName={currentProfile?.name || player1Name} data={skillData} onClose={handleGoHome} onPlayToImprove={() => setGamePhase('difficulty')} />;
  }

  if (gamePhase === 'lego-coming-soon') return <ComingSoonCard title="LEGO Builder" onBack={handleBackToModes} />;

  // ── First-session clinical flow (Sprint K1) ──────────────────────────────────
  // REGULATE BEFORE YOU RELATE: route first-time children through the
  // RegulationAnchor → Q2 (stranger+REMEMBER) → Reflection arc.
  // KEY: we NEVER skip this for a profile with no prior sessions.

  const FIRST_SESSION_DONE_KEY = `pequemente_first_session_done:${String(currentProfile?.id ?? '')}`;
  const isFirstSessionDone = (() => {
    try { return localStorage.getItem(FIRST_SESSION_DONE_KEY) === 'true'; } catch { return true; }
  })();

  if (currentProfile && !isFirstSessionDone) {
    const handleFirstSessionComplete = (summary: SessionSummary) => {
      void summary;
      try { localStorage.setItem(FIRST_SESSION_DONE_KEY, 'true'); } catch { /* ignore */ }
      setGamePhase('mode-select');
    };
    return (
      <ChildFirstSessionFlow
        childProfile={{
          id: currentProfile.id,
          name: currentProfile.name,
          nickname: currentProfile.name,
          age: currentProfile.age,
          ageGroup: resolveAgeGroup(currentProfile.age ?? 8),
          preferredLanguage: language,
          sessionCount: 0,
        }}
        onSessionComplete={handleFirstSessionComplete}
      />
    );
  }

  if (sessionPaused) {
    return (
      <SessionPauseScreen
        childName={currentProfile?.name || player1Name}
        onUpgrade={() => navigate('/billing')}
      />
    );
  }

  // ── Build route nodes ───────────────────────────────────────────────────────

  const profileRoutes = ProfileRoutes({
    profiles: playerProfile.profiles, avatars: playerProfile.avatars,
    onCreateProfile: handleCreateProfile, onSelectProfile: handleSelectProfile,
    onContinueAsGuest: handleContinueAsGuest, onBackFromProfile: () => {},
    currentProfileName: currentProfile?.name || player1Name, currentProfileAvatar: currentProfile?.avatar,
    onSelectGameMode: handleSelectGameMode, onSwitchProfile: handleSwitchProfile,
    onShowLeaderboard: handleShowLeaderboard, onShowSkills: handleShowSkills,
    onAdminAccess: () => {}, onStartGame: handleStartGame,
    multiplayerEnabled: gameSettings.multiplayerEnabled, currentGameMode,
    player1Name, player2Name, isSinglePlayer, unlockedLevels,
    onSelectDifficulty: handleSelectDifficulty, onBackToModeSelect: handleBackToModes,
    onPickLanguage: handleOpenLanguagePicker,
  });

  const thinkFeelRoutes = ThinkFeelRoutes({
    questions, currentQuestionIndex, currentPlayer, player1Name, player2Name,
    difficulty, gameMode: currentGameMode, gameSettings,
    timeLimit: gameSettings.timeLimits[difficulty as 'easy' | 'medium' | 'hard'] || 30,
    feedback, showReflectionGate, onAnswer: handleAnswer, onQuit: handleQuit,
    onReflectionContinue: handleReflectionContinue,
    playerAnswers: currentPlayer === 1 ? player1Answers : player2Answers,
    onContinueFromReview: handleContinueFromReview,
    player1Stats, player2Stats, onPlayAgain: handlePlayAgain,
    onChangeDifficulty: handleChangeDifficulty, onGoHome: handleGoHome,
    isSinglePlayer, insightsUserId: currentProfile?.id,
    consequenceQuestions, currentConsequenceIndex, onConsequenceComplete: handleConsequenceComplete,
    scenarioQuestions, currentScenarioIndex, onScenarioComplete: handleScenarioComplete,
    playerAge: childAge,
  });

  const sudokuRoutes = SudokuRoutes({
    difficulty, playerName: player1Name, sudokuScore, sudokuCorrect, sudokuTotal,
    onSudokuComplete: handleSudokuComplete, onPlayAgain: handlePlayAgain,
    onChangeDifficulty: handleChangeDifficulty, onGoHome: handleGoHome,
  });

  const miniGameRoutes = MiniGameRoutes({
    playerName: player1Name, playerAge: childAge, profileId: currentProfile?.id,
    onGoHome: handleGoHome, onBackToModes: handleBackToModes,
    onYogaComplete: handleYogaComplete, onClockComplete: handleClockComplete,
  });

  // ── Chrome ──────────────────────────────────────────────────────────────────
  // Universal top-right bar (Sound + Quit). Replaces the legacy split layout
  // (Quit on top-left, Sound on top-right) which was getting clipped by themed
  // backgrounds. GameTopBar is theme-safe (uses CSS bridge variables).

  const showQuit = QUIT_BUTTON_PHASES.has(gamePhase);
  const topBar = showQuit
    ? <GameTopBar onQuit={handleQuit} onPickLanguage={handleOpenLanguagePicker} />
    : null;

  const scoreBoard = gamePhase === 'playing'
    ? <ScoreBoard player1Name={player1Name} player2Name={player2Name} player1Score={player1Stats.score} player2Score={player2Stats.score} currentRound={currentQuestionIndex + 1} totalRounds={gameSettings.questionsPerRound} isSinglePlayer={isSinglePlayer} player1Skills={player1Stats.skills} player2Skills={player2Stats.skills} />
    : undefined;

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      <LanguageSwitcherFloat />
      <ThinkFeelGameShell
        chrome={{ soundToggle: topBar, languageToggle: null, quitButton: null }}
        gamePhase={gamePhase} scoreBoard={scoreBoard} contentPaddingClassName="pt-16"
        profile={profileRoutes.profile} modeSelect={profileRoutes.modeSelect}
        welcome={profileRoutes.welcome} difficulty={profileRoutes.difficulty}
        playing={thinkFeelRoutes.playing} consequencePlaying={thinkFeelRoutes.consequencePlaying}
        review={thinkFeelRoutes.review} results={thinkFeelRoutes.results}
        scenarioPlaying={thinkFeelRoutes.scenarioPlaying}
        sudokuPlaying={sudokuRoutes.sudokuPlaying}
        sudokuReflection={
          <PuzzleCompletionReflection
            result={{ gameType: 'sudoku', completed: sudokuCorrect === sudokuTotal, score: sudokuTotal > 0 ? Math.round((sudokuCorrect / sudokuTotal) * 100) : 0, timeSeconds: SUDOKU_APPROX_DURATION_SEC, difficulty: difficulty as 'easy' | 'medium' | 'hard', errorsCount: sudokuTotal - sudokuCorrect }}
            playerName={player1Name} playerAge={childAge} profileId={currentProfile?.id || 'local'}
            onComplete={handleSudokuReflectionComplete} onSkip={() => setGamePhase('sudoku-results')}
          />
        }
        sudokuResults={sudokuRoutes.sudokuResults}
        yogaPlaying={miniGameRoutes.yogaPlaying} clockPlaying={miniGameRoutes.clockPlaying}
        hanoi={miniGameRoutes.hanoi} santaDelivery={miniGameRoutes.santaDelivery}
        languageGames={
          <LanguageBeeRoute profileId={profileId} childName={currentProfile?.name || player1Name}
            ageBand={resolveAgeGroup(childAge)} onExit={handleBackToModes} />
        }
        logicDetectivesPlaying={
          <LogicDetectivesRoute playerName={currentProfile?.name || player1Name} playerAge={childAge} onExit={handleBackToModes} />
        }
        creativeLabPlaying={
          <CreativeLabRoute playerName={currentProfile?.name || player1Name} playerAge={childAge} profileId={currentProfile?.id} onExit={handleBackToModes} />
        }
        focusArenaPlaying={
          <FocusArenaRoute playerName={currentProfile?.name || player1Name} playerAge={childAge} profileId={currentProfile?.id} onExit={handleBackToModes} />
        }
      />
    </>
  );
};

export default ThinkFeelGame;
