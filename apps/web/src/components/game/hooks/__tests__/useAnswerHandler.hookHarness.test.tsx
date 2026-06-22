import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

import { useAnswerHandler } from '../useAnswerHandler';

import type { Question, GameSettings } from '@/data/questions';
import type { SkillLiteral } from '@pequemente/shared/types/skillType';

vi.mock('@/services/AnalyticsService', () => ({
  AnalyticsService: {
    trackEvent: vi.fn(),
  },
}));

const baseSettings: GameSettings = {
  questionsPerRound: 2,
  multiplayerEnabled: false,
  timeLimits: { easy: 30, medium: 25, hard: 20 },
};

function makeQuestion(skill: SkillLiteral): Question {
  return {
    id: 'q1',
    difficulty: 'easy',
    skill,
    question: 'Q',
    prompt: 'P',
    options: ['a', 'b'],
    correctAnswer: 0,
  } as unknown as Question;
}

function runHookOnce(params: Parameters<typeof useAnswerHandler>[0]) {
  let api: ReturnType<typeof useAnswerHandler> | null = null;

  function Harness() {
    api = useAnswerHandler(params);
    return null;
  }

  render(React.createElement(Harness));
  if (!api) throw new Error('Hook did not initialize');
  return api;
}

describe('useAnswerHandler (hook harness)', () => {
  it('shows reflection gate after 3 incorrect answers for non-hard/expert', () => {
    const setShowReflectionGate = vi.fn();
    const setPendingQuestionAdvance = vi.fn();
    const setConsecutiveUnhelpful = vi.fn();

    const { handleAnswer } = runHookOnce({
      questions: [makeQuestion('emotion')],
      currentQuestionIndex: 0,
      currentPlayer: 1,
      isSinglePlayer: true,
      gameSettings: baseSettings,
      difficulty: 'easy',
      currentGameMode: 'think-feel',

      player1Stats: { name: 'p1', score: 0, correctAnswers: 0, skills: { emotion: 0 } },
      player2Stats: { name: 'p2', score: 0, correctAnswers: 0, skills: { emotion: 0 } },
      logicStreak: 0,
      consecutiveUnhelpful: 2,
      pendingQuestionAdvance: null,

      userId: 'u1',
      triggerFeedback: vi.fn(),

      setConsecutiveUnhelpful,
      setShowReflectionGate,
      setPendingQuestionAdvance,
      setLogicStreak: vi.fn(),
      setPlayer1Stats: vi.fn(),
      setPlayer2Stats: vi.fn(),
      setPlayer1Answers: vi.fn(),
      setPlayer2Answers: vi.fn(),
      setCurrentPlayer: vi.fn(),
      setCurrentQuestionIndex: vi.fn(),
      setGamePhase: vi.fn(),
      unlockLevel: vi.fn(),
    });

    handleAnswer(false, 10, 1);

    expect(setShowReflectionGate).toHaveBeenCalledWith(true);
    expect(setPendingQuestionAdvance).toHaveBeenCalled();
    expect(setConsecutiveUnhelpful).toHaveBeenCalledWith(3);
  });

  it('shows reflection gate after 2 incorrect answers for hard/expert', () => {
    const setShowReflectionGate = vi.fn();
    const setPendingQuestionAdvance = vi.fn();

    const { handleAnswer } = runHookOnce({
      questions: [makeQuestion('emotion')],
      currentQuestionIndex: 0,
      currentPlayer: 1,
      isSinglePlayer: true,
      gameSettings: baseSettings,
      difficulty: 'hard',
      currentGameMode: 'think-feel',

      player1Stats: { name: 'p1', score: 0, correctAnswers: 0, skills: { emotion: 0 } },
      player2Stats: { name: 'p2', score: 0, correctAnswers: 0, skills: { emotion: 0 } },
      logicStreak: 0,
      consecutiveUnhelpful: 1,
      pendingQuestionAdvance: null,

      userId: 'u1',
      triggerFeedback: vi.fn(),

      setConsecutiveUnhelpful: vi.fn(),
      setShowReflectionGate,
      setPendingQuestionAdvance,
      setLogicStreak: vi.fn(),
      setPlayer1Stats: vi.fn(),
      setPlayer2Stats: vi.fn(),
      setPlayer1Answers: vi.fn(),
      setPlayer2Answers: vi.fn(),
      setCurrentPlayer: vi.fn(),
      setCurrentQuestionIndex: vi.fn(),
      setGamePhase: vi.fn(),
      unlockLevel: vi.fn(),
    });

    handleAnswer(false, 10, 1);

    expect(setShowReflectionGate).toHaveBeenCalledWith(true);
    expect(setPendingQuestionAdvance).toHaveBeenCalled();
  });
});
