import { useCallback, type Dispatch, type SetStateAction } from 'react';
import { getStoredSettings, type GameSettings, type Question } from '@/data/questions';
import type { PlayerAnswer, PlayerStats, SkillTotals } from '../domain/thinkFeelTypes';
import { createInitialPlayerStats } from '../domain/thinkFeelDefaults';
import {
  MIN_CORRECT_SCORE,
  SCORE_MULTIPLIER,
  TIME_BONUS_DIVISOR,
} from '../domain/thinkFeelConstants';
import type { DifficultyLevel } from '@/data/contentTemplates';
import type { ReflectionResponse } from '../ReflectionGate';
import type { GamePhaseShell } from '../ThinkFeelGameShell';
import type { UseSessionEngineSyncReturn } from '@/hooks/useSessionEngineSync';

type SessionSyncLike = Pick<UseSessionEngineSyncReturn, 'onAnswer'>;

interface SoundEffectsLike {
  playCorrect: () => void;
  playWrong: () => void;
  playVictory: () => void;
}

interface SessionSaverLike {
  saveThinkFeelSession: (payload: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    difficulty: DifficultyLevel;
    skills: PlayerStats['skills'];
    skillTotals: SkillTotals;
  }) => void;
}

interface UseThinkFeelQuestionHandlersProps {
  questions: Question[];
  currentQuestionIndex: number;
  currentPlayer: 1 | 2;
  isSinglePlayer: boolean;
  difficulty: DifficultyLevel;
  gameSettings: GameSettings;
  player1Name: string;
  player2Name: string;
  player1Stats: PlayerStats;
  skillTotals: SkillTotals;
  sound: SoundEffectsLike;
  sessionSync: SessionSyncLike;
  sessionSaver: SessionSaverLike;
  setPlayer1Stats: Dispatch<SetStateAction<PlayerStats>>;
  setPlayer2Stats: Dispatch<SetStateAction<PlayerStats>>;
  setPlayer1Answers: Dispatch<SetStateAction<PlayerAnswer[]>>;
  setPlayer2Answers: Dispatch<SetStateAction<PlayerAnswer[]>>;
  setCurrentQuestionIndex: Dispatch<SetStateAction<number>>;
  setCurrentPlayer: Dispatch<SetStateAction<1 | 2>>;
  setGamePhase: Dispatch<SetStateAction<GamePhaseShell>>;
  setShowReflectionGate: Dispatch<SetStateAction<boolean>>;
}

interface UseThinkFeelQuestionHandlersResult {
  handleAnswer: (correct: boolean, timeLeft: number, selectedIndex: number | null) => void;
  handleReflectionContinue: (response: ReflectionResponse) => void;
  handleContinueFromReview: () => void;
  handlePlayAgain: () => void;
  handleChangeDifficulty: () => void;
}

interface RoundTransition {
  nextPhase: GamePhaseShell | null;
  nextQuestionIndex: number | null;
  nextPlayer: 1 | 2 | null;
  resetQuestionIndex?: boolean;
}

function buildPlayerAnswer(
  currentQuestionIndex: number,
  selectedIndex: number | null,
  correct: boolean,
  timeLeft: number,
): PlayerAnswer {
  return {
    questionIndex: currentQuestionIndex,
    selectedOptionIndex: selectedIndex,
    correct,
    timeLeft,
  };
}

function buildScoreBonus(timeLeft: number): number {
  if (timeLeft > 0) {
    return Math.ceil(timeLeft / TIME_BONUS_DIVISOR) * SCORE_MULTIPLIER;
  }
  return MIN_CORRECT_SCORE;
}

function resolveRoundTransition(
  isSinglePlayer: boolean,
  currentPlayer: 1 | 2,
  isLastQuestion: boolean,
): RoundTransition {
  if (isSinglePlayer) {
    return {
      nextPhase: isLastQuestion ? 'review' : null,
      nextQuestionIndex: isLastQuestion ? null : 1,
      nextPlayer: null,
    };
  }

  if (currentPlayer === 1) {
    return {
      nextPhase: null,
      nextQuestionIndex: isLastQuestion ? 0 : 1,
      nextPlayer: isLastQuestion ? 2 : null,
      resetQuestionIndex: isLastQuestion,
    };
  }

  return {
    nextPhase: isLastQuestion ? 'review' : null,
    nextQuestionIndex: isLastQuestion ? null : 1,
    nextPlayer: null,
  };
}

function applyTransition(
  transition: RoundTransition,
  setGamePhase: Dispatch<SetStateAction<GamePhaseShell>>,
  setCurrentQuestionIndex: Dispatch<SetStateAction<number>>,
  setCurrentPlayer: Dispatch<SetStateAction<1 | 2>>,
): void {
  if (transition.nextPhase) {
    setGamePhase(transition.nextPhase);
    return;
  }
  if (transition.nextPlayer) {
    setCurrentPlayer(transition.nextPlayer);
  }
  if (transition.nextQuestionIndex !== null) {
    if (transition.resetQuestionIndex) {
      setCurrentQuestionIndex(transition.nextQuestionIndex);
      return;
    }
    setCurrentQuestionIndex((previousIndex) => previousIndex + transition.nextQuestionIndex);
  }
}

function appendAnswer(
  currentPlayer: 1 | 2,
  answer: PlayerAnswer,
  setPlayer1Answers: Dispatch<SetStateAction<PlayerAnswer[]>>,
  setPlayer2Answers: Dispatch<SetStateAction<PlayerAnswer[]>>,
): void {
  if (currentPlayer === 1) {
    setPlayer1Answers((previousAnswers) => [...previousAnswers, answer]);
    return;
  }
  setPlayer2Answers((previousAnswers) => [...previousAnswers, answer]);
}

function updateCorrectAnswerState(
  currentPlayer: 1 | 2,
  question: Question,
  timeLeft: number,
  setPlayer1Stats: Dispatch<SetStateAction<PlayerStats>>,
  setPlayer2Stats: Dispatch<SetStateAction<PlayerStats>>,
): void {
  const scoreBonus = buildScoreBonus(timeLeft);
  const skill = question.skill as keyof SkillTotals;
  const updateStats = (previousStats: PlayerStats): PlayerStats => ({
    ...previousStats,
    score: previousStats.score + scoreBonus,
    correctAnswers: previousStats.correctAnswers + 1,
    skills: {
      ...previousStats.skills,
      [skill]: (previousStats.skills[skill] || 0) + 1,
    },
  });

  if (currentPlayer === 1) {
    setPlayer1Stats(updateStats);
    return;
  }
  setPlayer2Stats(updateStats);
}

/**
 * Encapsulates the main question/review lifecycle for Think & Feel gameplay.
 */
export function useThinkFeelQuestionHandlers({
  questions,
  currentQuestionIndex,
  currentPlayer,
  isSinglePlayer,
  difficulty,
  gameSettings,
  player1Name,
  player2Name,
  player1Stats,
  skillTotals,
  sound,
  sessionSync,
  sessionSaver,
  setPlayer1Stats,
  setPlayer2Stats,
  setPlayer1Answers,
  setPlayer2Answers,
  setCurrentQuestionIndex,
  setCurrentPlayer,
  setGamePhase,
  setShowReflectionGate,
}: UseThinkFeelQuestionHandlersProps): UseThinkFeelQuestionHandlersResult {
  const handleAnswer = useCallback((correct: boolean, timeLeft: number, selectedIndex: number | null) => {
    const question = questions[currentQuestionIndex];
    if (!question) return;

    if (selectedIndex !== null) {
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

    const answer = buildPlayerAnswer(currentQuestionIndex, selectedIndex, correct, timeLeft);
    appendAnswer(currentPlayer, answer, setPlayer1Answers, setPlayer2Answers);

    if (correct) {
      sound.playCorrect();
      updateCorrectAnswerState(currentPlayer, question, timeLeft, setPlayer1Stats, setPlayer2Stats);
    } else {
      sound.playWrong();
    }

    const settings = getStoredSettings();
    const isLastQuestion = currentQuestionIndex >= settings.questionsPerRound - 1;
    const transition = resolveRoundTransition(isSinglePlayer, currentPlayer, isLastQuestion);
    applyTransition(transition, setGamePhase, setCurrentQuestionIndex, setCurrentPlayer);
  }, [
    currentPlayer,
    currentQuestionIndex,
    gameSettings.timeLimits,
    isSinglePlayer,
    questions,
    sessionSync,
    setCurrentPlayer,
    setCurrentQuestionIndex,
    setGamePhase,
    setPlayer1Answers,
    setPlayer1Stats,
    setPlayer2Answers,
    setPlayer2Stats,
    sound,
  ]);

  const handleReflectionContinue = useCallback((_response: ReflectionResponse) => {
    setShowReflectionGate(false);
    setCurrentQuestionIndex((previousIndex) => previousIndex + 1);
  }, [setCurrentQuestionIndex, setShowReflectionGate]);

  const handleContinueFromReview = useCallback(() => {
    sound.playVictory();
    setGamePhase('results');
    sessionSaver.saveThinkFeelSession({
      score: player1Stats.score,
      correctAnswers: player1Stats.correctAnswers,
      totalQuestions: questions.length,
      difficulty,
      skills: player1Stats.skills,
      skillTotals,
    });
  }, [difficulty, player1Stats, questions.length, sessionSaver, setGamePhase, skillTotals, sound]);

  const handlePlayAgain = useCallback(() => {
    setCurrentQuestionIndex(0);
    setCurrentPlayer(1);
    setPlayer1Answers([]);
    setPlayer2Answers([]);
    setPlayer1Stats(createInitialPlayerStats(player1Name));
    setPlayer2Stats(createInitialPlayerStats(player2Name));
    setGamePhase('difficulty');
  }, [
    player1Name,
    player2Name,
    setCurrentPlayer,
    setCurrentQuestionIndex,
    setGamePhase,
    setPlayer1Answers,
    setPlayer1Stats,
    setPlayer2Answers,
    setPlayer2Stats,
  ]);

  const handleChangeDifficulty = useCallback(() => {
    setGamePhase('difficulty');
  }, [setGamePhase]);

  return {
    handleAnswer,
    handleReflectionContinue,
    handleContinueFromReview,
    handlePlayAgain,
    handleChangeDifficulty,
  };
}

