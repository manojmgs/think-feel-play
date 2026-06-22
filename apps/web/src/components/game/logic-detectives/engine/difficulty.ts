/**
 * Logic Detectives — Difficulty Config per Age Band
 * Maps age → DifficultyConfig for engine/UI to enforce cognitive limits.
 * Per AGE_COGNITIVE_PROFILES.md and MODULE_BIBLE §4.
 */
import type { DifficultyConfig, LogicAgeBand } from '../types/core';

const CONFIGS: Record<LogicAgeBand, DifficultyConfig> = {
  '3-5': {
    ageBand: '3-5',
    questionFamily: 'puzzle',
    maxChoices: 3,
    ttsMode: 'auto',
    ttsDelayMs: 0,
    enablePlanningTokens: false,
    enablePostSolutionAnalysis: false,
    reflectionType: 'emoji-face',
    sessionLimitMinutes: 15,
    questionsPerSession: 3,
  },
  '5-7': {
    ageBand: '5-7',
    questionFamily: 'puzzle',
    maxChoices: 4,
    ttsMode: 'auto',
    ttsDelayMs: 3000,
    enablePlanningTokens: false,
    enablePostSolutionAnalysis: false,
    reflectionType: 'mc-know-or-guess',
    sessionLimitMinutes: 20,
    questionsPerSession: 4,
  },
  '8-10': {
    ageBand: '8-10',
    questionFamily: 'scenario',
    maxChoices: 5,
    ttsMode: 'on-demand',
    ttsDelayMs: 0,
    enablePlanningTokens: false,
    enablePostSolutionAnalysis: false,
    reflectionType: 'strategy-mc',
    sessionLimitMinutes: 25,
    questionsPerSession: 5,
  },
  '11-13': {
    ageBand: '11-13',
    questionFamily: 'scenario',
    maxChoices: 6,
    ttsMode: 'on-demand',
    ttsDelayMs: 0,
    enablePlanningTokens: false,
    enablePostSolutionAnalysis: false,
    reflectionType: 'free-text',
    sessionLimitMinutes: 30,
    questionsPerSession: 6,
  },
  '14-17': {
    ageBand: '14-17',
    questionFamily: 'scenario',
    maxChoices: 7,
    ttsMode: 'off',
    ttsDelayMs: 0,
    enablePlanningTokens: true,
    enablePostSolutionAnalysis: true,
    reflectionType: 'free-text',
    sessionLimitMinutes: 40,
    questionsPerSession: 7,
  },
};

export function getDifficultyConfig(ageBand: LogicAgeBand): DifficultyConfig {
  return CONFIGS[ageBand];
}

export function getMaxChoices(ageBand: LogicAgeBand): number {
  return CONFIGS[ageBand].maxChoices;
}

export function isPlanningTokensEnabled(ageBand: LogicAgeBand): boolean {
  return CONFIGS[ageBand].enablePlanningTokens;
}

