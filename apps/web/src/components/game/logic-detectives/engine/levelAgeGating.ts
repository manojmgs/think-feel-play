/**
 * Logic Detectives — Level-Age Gating (MODULE_BIBLE §4.2 — required in every module)
 *
 * Level map based on LOGIC pillar sub-skill progression:
 *   Level 0 (3+)  — classification, patterns, comparing
 *   Level 1 (5+)  — cause-effect, conditional, problem-solving
 *   Level 2 (8+)  — deductive, inductive, strategic (ScenarioQuestion begins)
 *   Level 3 (11+) — systems, hypothesis, critical thinking, metacognition
 *   Level 4 (14+) — formal logic, advanced reasoning
 */
import type { LogicLevel } from '../types/core';

/** MODULE_BIBLE §4.2 — required export */
export const LEVEL_MIN_AGE: Record<LogicLevel, number> = {
  0: 3,
  1: 5,
  2: 8,
  3: 11,
  4: 14,
};

/** MODULE_BIBLE §4.2 — required export */
export function isLevelAllowed(level: LogicLevel, playerAge: number): boolean {
  return Math.floor(playerAge) >= LEVEL_MIN_AGE[level];
}

/** Map a player's age to their appropriate LogicLevel */
export function getLogicLevel(playerAge: number): LogicLevel {
  const age = Math.floor(playerAge);
  if (age >= LEVEL_MIN_AGE[4]) return 4;
  if (age >= LEVEL_MIN_AGE[3]) return 3;
  if (age >= LEVEL_MIN_AGE[2]) return 2;
  if (age >= LEVEL_MIN_AGE[1]) return 1;
  return 0;
}

/** Map player age to the module's age band string */
export function getAgeBand(playerAge: number): '3-5' | '5-7' | '8-10' | '11-13' | '14-17' {
  const age = Math.floor(playerAge);
  if (age >= 14) return '14-17';
  if (age >= 11) return '11-13';
  if (age >= 8)  return '8-10';
  if (age >= 5)  return '5-7';
  return '3-5';
}

