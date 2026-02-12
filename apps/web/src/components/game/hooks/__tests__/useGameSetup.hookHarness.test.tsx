import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

import { useGameSetup } from '../useGameSetup';

vi.mock('@/services/AnalyticsService', () => ({
  AnalyticsService: {
    trackEvent: vi.fn(),
  },
}));

vi.mock('@/services/ABTestingService', () => ({
  ABTestingService: {
    startSession: vi.fn(() => 'sess_1'),
  },
}));

vi.mock('@/lib/accessControl', () => ({
  canAccessDifficulty: vi.fn(() => true),
}));

vi.mock('@/config/featureFlags', () => ({
  featureFlags: {
    dailyLimit: false,
    consequenceBasedQuestions: false,
  },
}));

vi.mock('@/api/scenarioQuestions', () => ({
  default: {
    list: vi.fn(() => [{ id: 's1' }]),
  },
}));

vi.mock('@/data/questions', async () => {
  const actual = await vi.importActual<any>('@/data/questions');
  return {
    ...actual,
    getStoredSettings: () => ({ questionsPerRound: 2, multiplayerEnabled: false, timeLimits: { easy: 30, medium: 25, hard: 20 } }),
    getStoredQuestions: () => [],
  };
});

vi.mock('@/data/multiLangQuestions', () => ({
  getStoredMultiLangQuestions: () => [],
  getLocalizedQuestion: (q: any) => q,
}));

vi.mock('@/services/game/QuestionSelector', () => ({
  selectQuestionsForRound: () => [],
}));

function runHookOnce(params: Parameters<typeof useGameSetup>[0]) {
  let api: ReturnType<typeof useGameSetup> | null = null;

  function Harness() {
    api = useGameSetup(params);
    return null;
  }

  render(React.createElement(Harness));
  if (!api) throw new Error('Hook did not initialize');
  return api;
}

describe('useGameSetup', () => {
  it('blocks difficulty selection if canAccessDifficulty returns false', async () => {
    const { canAccessDifficulty } = await import('@/lib/accessControl');
    (canAccessDifficulty as unknown as ReturnType<typeof vi.fn>).mockReturnValue(false);

    const setGamePhase = vi.fn();

    const { handleSelectDifficulty } = runHookOnce({
      user: { id: 'u1', role: 'teacher', emailOrPhone: 'x' },
      language: 'en',
      currentGameMode: 'think-feel',
      isSinglePlayer: true,
      player1Name: 'p1',
      player2Name: 'p2',
      playGameStart: vi.fn(),

      setDifficulty: vi.fn(),
      setGameSettings: vi.fn(),
      setQuestions: vi.fn(),
      setCurrentQuestionIndex: vi.fn(),
      setCurrentPlayer: vi.fn(),
      setPlayer1Answers: vi.fn(),
      setPlayer2Answers: vi.fn(),
      setSkillTotals: vi.fn(),
      setPlayer1Stats: vi.fn(),
      setPlayer2Stats: vi.fn(),
      setScenarioQuestionsState: vi.fn(),
      setCurrentScenarioIndex: vi.fn(),
      setConsequenceQuestionsState: vi.fn(),
      setCurrentConsequenceIndex: vi.fn(),
      setAbTestSessionId: vi.fn(),
      setGameStartTs: vi.fn(),
      setGamePhase,
    });

    handleSelectDifficulty('hard');
    expect(setGamePhase).toHaveBeenCalledWith('difficulty');
  });

  it('routes to scenario-playing in logic-detectives mode', async () => {
    // Reset the mock to return true for this test
    const { canAccessDifficulty } = await import('@/lib/accessControl');
    (canAccessDifficulty as unknown as ReturnType<typeof vi.fn>).mockReturnValue(true);

    const setGamePhase = vi.fn();
    const setScenarioQuestionsState = vi.fn();

    const { handleSelectDifficulty } = runHookOnce({
      user: { id: 'u1', role: 'teacher', emailOrPhone: 'x' },
      language: 'en',
      currentGameMode: 'logic-detectives',
      isSinglePlayer: true,
      player1Name: 'p1',
      player2Name: 'p2',
      playGameStart: vi.fn(),

      setDifficulty: vi.fn(),
      setGameSettings: vi.fn(),
      setQuestions: vi.fn(),
      setCurrentQuestionIndex: vi.fn(),
      setCurrentPlayer: vi.fn(),
      setPlayer1Answers: vi.fn(),
      setPlayer2Answers: vi.fn(),
      setSkillTotals: vi.fn(),
      setPlayer1Stats: vi.fn(),
      setPlayer2Stats: vi.fn(),
      setScenarioQuestionsState,
      setCurrentScenarioIndex: vi.fn(),
      setConsequenceQuestionsState: vi.fn(),
      setCurrentConsequenceIndex: vi.fn(),
      setAbTestSessionId: vi.fn(),
      setGameStartTs: vi.fn(),
      setGamePhase,
    });

    handleSelectDifficulty('easy');
    expect(setScenarioQuestionsState).toHaveBeenCalled();
    expect(setGamePhase).toHaveBeenCalledWith('scenario-playing');
  });
});
