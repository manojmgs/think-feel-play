/**
 * Logic Detectives — Session State FSM
 *
 * Minimal FSM: home → puzzle|scenario → reflection? → complete → home
 * MODULE_BIBLE: NEVER build custom session logic that bypasses SessionEngine.
 * This is UI routing state only — not the learning engine.
 */
import type {
  LogicPuzzleQuestion,
  LogicQuestion,
  LogicAgeBand,
  DifficultyConfig,
  QualityRank,
  ReflectionGateState,
  LearningPhase,
} from '../../types/core';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import { getDifficultyConfig } from '../../engine/difficulty';
import { getAgeBand } from '../../engine/levelAgeGating';
import {
  allLogicPuzzles,
  allLogicScenarios,
} from '../../data/index';

// ── Types ─────────────────────────────────────────────────────────────────────

export type SessionScreen =
  | 'home'
  | 'puzzle'       // ages 3-7
  | 'scenario'     // ages 8-17
  | 'reflection'   // reflection gate (ages 8+)
  | 'complete';    // session complete (no score)

export type AnsweredQuestion = {
  questionId: string;
  choiceId: string;
  qualityRank: QualityRank;
};

export type LogicSessionState = {
  screen: SessionScreen;
  playerAge: number;
  ageBand: LogicAgeBand;
  lang: string;
  config: DifficultyConfig;
  questions: LogicQuestion[];
  currentIndex: number;
  attemptCount: number;         // for current question
  reflectionState: ReflectionGateState;
  learningPhase: LearningPhase;
  answered: AnsweredQuestion[];
  /** Most recent qualityRank — drives feedback display */
  lastQualityRank: QualityRank | null;
  /** Most recent chosen choiceId */
  lastChoiceId: string | null;
};

// ── Factory ───────────────────────────────────────────────────────────────────

export function createInitialSessionState(
  playerAge: number,
  lang = 'en',
): LogicSessionState {
  const age = Math.max(3, Math.floor(playerAge));
  const ageBand = getAgeBand(age);
  const config = getDifficultyConfig(ageBand);

  // Pick question pool based on age band
  const questions = pickQuestions(ageBand, config.questionsPerSession);

  return {
    screen: 'home',
    playerAge: age,
    ageBand,
    lang,
    config,
    questions,
    currentIndex: 0,
    attemptCount: 0,
    reflectionState: 'idle',
    learningPhase: 'concept',
    answered: [],
    lastQualityRank: null,
    lastChoiceId: null,
  };
}

function pickQuestions(ageBand: LogicAgeBand, count: number): LogicQuestion[] {
  const isPuzzle = ageBand === '3-5' || ageBand === '6-7';
  let pool: LogicQuestion[];

  if (isPuzzle) {
    pool = allLogicPuzzles.filter(q => q.ageBand === ageBand) as LogicPuzzleQuestion[];
    // Fallback: use ALL puzzles if none match the specific ageBand
    if (pool.length === 0) {
      pool = [...allLogicPuzzles] as LogicPuzzleQuestion[];
    }
  } else {
    // Map LogicAgeBand to ScenarioQuestion ageBand
    const bandMap: Record<string, string> = {
      '8-10': '8-12',
      '11-13': '8-12',
      '14-18': '12-15',
    };
    const targetBand = bandMap[ageBand] ?? ageBand;
    pool = allLogicScenarios.filter(q => q.ageBand === targetBand);
    // Fallback: use ALL scenarios if none match
    if (pool.length === 0) {
      pool = [...allLogicScenarios];
    }
  }

  // Shuffle and slice
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length)) as LogicQuestion[];
}

// ── Selectors ─────────────────────────────────────────────────────────────────

export function currentQuestion(state: LogicSessionState): LogicQuestion | null {
  return state.questions[state.currentIndex] ?? null;
}

export function isPuzzleQuestion(q: LogicQuestion): q is LogicPuzzleQuestion {
  return 'interactionType' in q;
}

export function isScenarioQuestion(q: LogicQuestion): q is ScenarioQuestion {
  return 'choices' in q && !('interactionType' in q);
}

export function isSessionComplete(state: LogicSessionState): boolean {
  return state.currentIndex >= state.questions.length;
}

// ── Transitions ───────────────────────────────────────────────────────────────

export function startSession(state: LogicSessionState): LogicSessionState {
  return { ...state, screen: isPuzzleBand(state.ageBand) ? 'puzzle' : 'scenario', currentIndex: 0, attemptCount: 0, answered: [] };
}

export function submitAnswer(
  state: LogicSessionState,
  choiceId: string,
  qualityRank: QualityRank,
): LogicSessionState {
  const newAttempt = state.attemptCount + 1;
  const answered = [...state.answered, { questionId: currentQuestion(state)?.id ?? '', choiceId, qualityRank }];
  const shouldReflect = qualityRank >= 3 && newAttempt >= 4 && state.ageBand !== '3-5' && state.ageBand !== '6-7';

  return {
    ...state,
    attemptCount: newAttempt,
    lastQualityRank: qualityRank,
    lastChoiceId: choiceId,
    answered,
    reflectionState: shouldReflect ? 'notice' : state.reflectionState,
    screen: shouldReflect ? 'reflection' : state.screen,
  };
}

export function advanceToNextQuestion(state: LogicSessionState): LogicSessionState {
  const nextIndex = state.currentIndex + 1;
  const complete = nextIndex >= state.questions.length;
  const isPuzzle = isPuzzleBand(state.ageBand);
  return {
    ...state,
    currentIndex: nextIndex,
    attemptCount: 0,
    reflectionState: 'idle',
    lastQualityRank: null,
    lastChoiceId: null,
    screen: complete ? 'complete' : isPuzzle ? 'puzzle' : 'scenario',
  };
}

export function advanceReflection(state: LogicSessionState, next: ReflectionGateState): LogicSessionState {
  if (next === 'complete') {
    return advanceToNextQuestion({ ...state, reflectionState: 'complete' });
  }
  return { ...state, reflectionState: next, screen: 'reflection' };
}

export function returnToHome(state: LogicSessionState): LogicSessionState {
  return createInitialSessionState(state.playerAge, state.lang);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function isPuzzleBand(ageBand: LogicAgeBand): boolean {
  return ageBand === '3-5' || ageBand === '6-7';
}

