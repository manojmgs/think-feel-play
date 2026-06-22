/**
 * Logic Detectives — Learning Cycle FSM (MODULE_BIBLE §9)
 * concept → evaluate → reflect → reinforce → progress
 */
import type { LearningPhase } from '../types/core';

const CYCLE: LearningPhase[] = ['concept', 'evaluate', 'reflect', 'reinforce', 'progress'];

export function advanceCycle(current: LearningPhase): LearningPhase {
  const idx = CYCLE.indexOf(current);
  return CYCLE[Math.min(idx + 1, CYCLE.length - 1)];
}

export function getLearningPhase(sessionQuestionIndex: number, hasReflected: boolean): LearningPhase {
  if (sessionQuestionIndex === 0) return 'concept';
  if (!hasReflected)             return 'evaluate';
  return 'reinforce';
}

export function createInitialCycleState(): LearningPhase {
  return 'concept';
}

