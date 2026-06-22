/**
 * @deprecated Phase 2 — Use `useSessionEngine()` from `@/hooks/useSessionEngine` instead.
 *
 * This hook uses `correct: boolean` and points-based scoring, which violate
 * ARCHITECT.md Commandment #1 (No Multiple Choice) and #3 (No Extrinsic Rewards).
 *
 * New games should use:
 *   - `useSessionEngine().submitAnswer()` for answer handling
 *   - `useQualityRankFeedback()` for consequence-based feedback
 *
 * Will be removed in Phase 4 when all games are migrated.
 */
import { useCallback } from 'react';

import type { GameModeId, DifficultyLevel } from '@/data/contentTemplates';
import type { Question, GameSettings } from '@/data/questions';
import { AnalyticsService } from '@/services/AnalyticsService';
import type { ReflectionResponse } from '@/components/game/ReflectionGate';

export interface UseAnswerHandlerPlayerStats {
  name: string;
  score: number;
  correctAnswers: number;
  skills: Record<string, number>;
}

export interface UseAnswerHandlerPlayerAnswer {
  questionIndex: number;
  selectedOptionIndex: number | null;
  correct: boolean;
  timeLeft: number;
}

export interface UseAnswerHandlerPendingAdvance {
  correct: boolean;
  timeLeft: number;
  selectedIndex: number | null;
}

export type UseAnswerHandlerPhase = 'review' | 'mode-select' | 'playing' | 'consequence-playing' | 'scenario-playing';

export interface UseAnswerHandlerParams {
  // game state
  questions: Question[];
  currentQuestionIndex: number;
  currentPlayer: 1 | 2;
  isSinglePlayer: boolean;
  gameSettings: GameSettings;
  difficulty: DifficultyLevel;
  currentGameMode: GameModeId;

  player1Stats: UseAnswerHandlerPlayerStats;
  player2Stats: UseAnswerHandlerPlayerStats;
  logicStreak: number;
  consecutiveUnhelpful: number;
  pendingQuestionAdvance: UseAnswerHandlerPendingAdvance | null;

  // auth/telemetry
  userId?: string;

  // effects
  triggerFeedback: (type: 'correct_subtle' | 'correct_streak' | 'mastery' | 'incorrect') => void;

  // setters
  setConsecutiveUnhelpful: (value: number) => void;
  setShowReflectionGate: (value: boolean) => void;
  setPendingQuestionAdvance: (value: UseAnswerHandlerPendingAdvance | null) => void;

  setLogicStreak: (value: number) => void;

  setPlayer1Stats: (updater: (prev: UseAnswerHandlerPlayerStats) => UseAnswerHandlerPlayerStats) => void;
  setPlayer2Stats: (updater: (prev: UseAnswerHandlerPlayerStats) => UseAnswerHandlerPlayerStats) => void;
  setPlayer1Answers: (updater: (prev: UseAnswerHandlerPlayerAnswer[]) => UseAnswerHandlerPlayerAnswer[]) => void;
  setPlayer2Answers: (updater: (prev: UseAnswerHandlerPlayerAnswer[]) => UseAnswerHandlerPlayerAnswer[]) => void;

  setCurrentPlayer: (player: 1 | 2) => void;
  setCurrentQuestionIndex: (updater: (prev: number) => number) => void;
  setGamePhase: (phase: UseAnswerHandlerPhase) => void;

  unlockLevel: (level: DifficultyLevel) => void;
}

export interface UseAnswerHandlerReturn {
  handleAnswer: (correct: boolean, timeLeft: number, selectedIndex: number | null) => void;
  handleReflectionComplete: (response: ReflectionResponse) => void;
}

export function useAnswerHandler(params: UseAnswerHandlerParams): UseAnswerHandlerReturn {
  const {
    questions,
    currentQuestionIndex,
    currentPlayer,
    isSinglePlayer,
    gameSettings,
    difficulty,
    currentGameMode,
    player1Stats,
    player2Stats,
    logicStreak,
    consecutiveUnhelpful,
    pendingQuestionAdvance,
    userId,
    triggerFeedback,
    setConsecutiveUnhelpful,
    setShowReflectionGate,
    setPendingQuestionAdvance,
    setLogicStreak,
    setPlayer1Stats,
    setPlayer2Stats,
    setPlayer1Answers,
    setPlayer2Answers,
    setCurrentPlayer,
    setCurrentQuestionIndex,
    setGamePhase,
    unlockLevel,
  } = params;

  const handleAnswer = useCallback(
    (correct: boolean, timeLeft: number, selectedIndex: number | null) => {
      const question = questions[currentQuestionIndex];
      if (!question) return;

      // Reflection gate
      if (!correct) {
        const newCount = consecutiveUnhelpful + 1;
        setConsecutiveUnhelpful(newCount);

        const threshold = difficulty === 'hard' || difficulty === 'expert' ? 2 : 3;
        if (newCount >= threshold && (currentGameMode === 'think-feel' || currentGameMode === 'logic-detectives')) {
          setPendingQuestionAdvance({ correct, timeLeft, selectedIndex });
          setShowReflectionGate(true);

          AnalyticsService.trackEvent('REFLECTION_GATE_TRIGGERED', {
            userId,
            details: {
              consecutiveUnhelpful: newCount,
              questionIndex: currentQuestionIndex,
              difficulty,
              gameMode: currentGameMode,
            },
          });

          return;
        }
      } else {
        setConsecutiveUnhelpful(0);
      }

      // Feedback
      if (correct) {
        let streak = 0;
        if (currentGameMode === 'logic-detectives') {
          streak = logicStreak + 1;
        } else {
          streak = (currentPlayer === 1 ? player1Stats.correctAnswers : player2Stats.correctAnswers) + 1;
        }

        if (streak > 0 && streak % 3 === 0) triggerFeedback('correct_streak');
        else triggerFeedback('correct_subtle');
      } else {
        triggerFeedback('incorrect');
      }

      // Scoring (legacy; may be replaced by Thinking Tokens later)
      const basePoints = correct ? 100 : 0;
      let bonusPoints = correct ? Math.floor(timeLeft * 10) : 0;

      if (currentGameMode === 'logic-detectives') {
        if (correct) {
          const newStreak = logicStreak + 1;
          setLogicStreak(newStreak);
          if (newStreak > 1) bonusPoints += (newStreak - 1) * 10;
        } else {
          setLogicStreak(0);
        }
      }

      const totalPoints = basePoints + bonusPoints;

      const updateStats = (prev: UseAnswerHandlerPlayerStats): UseAnswerHandlerPlayerStats => ({
        ...prev,
        score: prev.score + totalPoints,
        correctAnswers: prev.correctAnswers + (correct ? 1 : 0),
        skills: {
          ...prev.skills,
          [question.skill]: (prev.skills[question.skill] ?? 0) + (correct ? 1 : 0),
        },
      });

      const newAnswer: UseAnswerHandlerPlayerAnswer = {
        questionIndex: currentQuestionIndex,
        selectedOptionIndex: selectedIndex,
        correct,
        timeLeft,
      };

      if (currentPlayer === 1) {
        setPlayer1Stats(updateStats);
        setPlayer1Answers((prev) => [...prev, newAnswer]);
      } else {
        setPlayer2Stats(updateStats);
        setPlayer2Answers((prev) => [...prev, newAnswer]);
      }

      setTimeout(() => {
        if (isSinglePlayer) {
          if (currentQuestionIndex < gameSettings.questionsPerRound - 1) {
            setCurrentQuestionIndex((prev) => prev + 1);
            return;
          }

          if (difficulty === 'easy') unlockLevel('medium');
          else if (difficulty === 'medium') unlockLevel('hard');
          else if (difficulty === 'hard') unlockLevel('expert');

          setGamePhase('review');
          return;
        }

        // Two player flow
        if (currentPlayer === 1) {
          setCurrentPlayer(2);
          return;
        }

        if (currentQuestionIndex < gameSettings.questionsPerRound - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
          setCurrentPlayer(1);
          return;
        }

        if (difficulty === 'easy') unlockLevel('medium');
        else if (difficulty === 'medium') unlockLevel('hard');
        else if (difficulty === 'hard') unlockLevel('expert');

        setGamePhase('review');
      }, 500);
    },
    [
      questions,
      currentQuestionIndex,
      currentPlayer,
      isSinglePlayer,
      gameSettings.questionsPerRound,
      difficulty,
      currentGameMode,
      player1Stats.correctAnswers,
      player2Stats.correctAnswers,
      logicStreak,
      consecutiveUnhelpful,
      userId,
      triggerFeedback,
      setConsecutiveUnhelpful,
      setPendingQuestionAdvance,
      setShowReflectionGate,
      setLogicStreak,
      setPlayer1Stats,
      setPlayer2Stats,
      setPlayer1Answers,
      setPlayer2Answers,
      setCurrentPlayer,
      setCurrentQuestionIndex,
      setGamePhase,
      unlockLevel,
    ]
  );

  const handleReflectionComplete = useCallback(
    (response: ReflectionResponse) => {
      AnalyticsService.trackEvent('REFLECTION_COMPLETED', {
        userId,
        details: {
          noticeOption: response.noticeOption,
          changeStrategy: response.changeStrategy,
          reflectionTimeMs: response.reflectionTimeMs,
          meaningfulEngagement: response.meaningfulEngagement,
          pillar: response.pillar,
          subSkillId: response.subSkillId,
          ttsPlayed: response.ttsPlayed,
        },
      });

      setConsecutiveUnhelpful(0);
      setShowReflectionGate(false);

      if (!pendingQuestionAdvance) return;

      // Keep subtle incorrect feedback after reflection before advancing
      triggerFeedback('incorrect');

      const newAnswer: UseAnswerHandlerPlayerAnswer = {
        questionIndex: currentQuestionIndex,
        selectedOptionIndex: pendingQuestionAdvance.selectedIndex,
        correct: pendingQuestionAdvance.correct,
        timeLeft: pendingQuestionAdvance.timeLeft,
      };

      if (currentPlayer === 1) setPlayer1Answers((prev) => [...prev, newAnswer]);
      else setPlayer2Answers((prev) => [...prev, newAnswer]);

      setTimeout(() => {
        if (currentQuestionIndex < gameSettings.questionsPerRound - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
        } else {
          setGamePhase('review');
        }
      }, 300);

      setPendingQuestionAdvance(null);
    },
    [
      userId,
      pendingQuestionAdvance,
      currentQuestionIndex,
      currentPlayer,
      gameSettings.questionsPerRound,
      triggerFeedback,
      setConsecutiveUnhelpful,
      setShowReflectionGate,
      setPlayer1Answers,
      setPlayer2Answers,
      setCurrentQuestionIndex,
      setGamePhase,
      setPendingQuestionAdvance,
    ]
  );

  return { handleAnswer, handleReflectionComplete };
}
