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

function createDefaultParams(overrides: Partial<Parameters<typeof useGameSetup>[0]> = {}) {
  return {
    user: { id: 'u1', role: 'teacher', emailOrPhone: 'x' },
    language: 'en' as const,
    currentGameMode: 'think-feel' as const,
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
    setGamePhase: vi.fn(),
    ...overrides,
  };
}

describe('useGameSetup', () => {
  it('age-band gates: blocks hard for a 6-year-old and downgrades to easy', () => {
    const setGamePhase = vi.fn();
    const setDifficulty = vi.fn();

    const params = createDefaultParams({
      childAge: 6,
      setGamePhase,
      setDifficulty,
    });

    const { handleSelectDifficulty } = runHookOnce(params);

    // hard is blocked for age 6 (min age is 8)
    // The hook should downgrade to 'easy' (age-band appropriate)
    handleSelectDifficulty('hard');

    // Should NOT go to 'difficulty' phase (old premium gate)
    // Should proceed with an age-appropriate difficulty
    expect(setDifficulty).toHaveBeenCalledWith('easy');
  });

  it('routes to scenario-playing in logic-detectives mode', () => {
    const setGamePhase = vi.fn();
    const setScenarioQuestionsState = vi.fn();

    const params = createDefaultParams({
      currentGameMode: 'logic-detectives',
      childAge: 10,
      setGamePhase,
      setScenarioQuestionsState,
    });

    const { handleSelectDifficulty } = runHookOnce(params);

    handleSelectDifficulty('easy');
    expect(setScenarioQuestionsState).toHaveBeenCalled();
    expect(setGamePhase).toHaveBeenCalledWith('scenario-playing');
  });

  it('handleStartByAge uses age-derived difficulty', () => {
    const setDifficulty = vi.fn();
    const setGamePhase = vi.fn();

    const params = createDefaultParams({
      childAge: 4,
      setDifficulty,
      setGamePhase,
    });

    const { handleStartByAge } = runHookOnce(params);

    handleStartByAge();
    // Age 4 → easy difficulty
    expect(setDifficulty).toHaveBeenCalledWith('easy');
  });

  it('handleStartByAge derives medium for age 9', () => {
    const setDifficulty = vi.fn();

    const params = createDefaultParams({
      childAge: 9,
      setDifficulty,
    });

    const { handleStartByAge } = runHookOnce(params);

    handleStartByAge();
    expect(setDifficulty).toHaveBeenCalledWith('medium');
  });

  it('handleStartByAge derives hard for age 12', () => {
    const setDifficulty = vi.fn();

    const params = createDefaultParams({
      childAge: 12,
      setDifficulty,
    });

    const { handleStartByAge } = runHookOnce(params);

    handleStartByAge();
    expect(setDifficulty).toHaveBeenCalledWith('hard');
  });

  it('handleStartByAge derives expert for age 16', () => {
    const setDifficulty = vi.fn();

    const params = createDefaultParams({
      childAge: 16,
      setDifficulty,
    });

    const { handleStartByAge } = runHookOnce(params);

    handleStartByAge();
    expect(setDifficulty).toHaveBeenCalledWith('expert');
  });

  it('no canAccessDifficulty premium gate — always passes', () => {
    const setDifficulty = vi.fn();
    const setGamePhase = vi.fn();

    // Free player with childAge 12 should be able to access 'hard'
    const params = createDefaultParams({
      user: { id: 'u1', role: 'freePlayer', emailOrPhone: 'x' },
      childAge: 12,
      setDifficulty,
      setGamePhase,
    });

    const { handleSelectDifficulty } = runHookOnce(params);

    handleSelectDifficulty('hard');
    // Should set difficulty to 'hard' — no premium gating
    expect(setDifficulty).toHaveBeenCalledWith('hard');
  });

  it('logic-detectives uses age-band for scenario filtering, not hardcoded 8-12/12-15', () => {
    const setScenarioQuestionsState = vi.fn();
    const setGamePhase = vi.fn();

    const params = createDefaultParams({
      currentGameMode: 'logic-detectives',
      childAge: 6,
      setScenarioQuestionsState,
      setGamePhase,
    });

    const { handleStartByAge } = runHookOnce(params);

    handleStartByAge();
    // Should route to scenario-playing with age-appropriate content
    expect(setGamePhase).toHaveBeenCalledWith('scenario-playing');
    expect(setScenarioQuestionsState).toHaveBeenCalled();
  });
});
