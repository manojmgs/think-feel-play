/**
 * Logic Detectives — Level-Age Gating (MODULE_BIBLE §4.2 — required in every module)
 *
 * Level map based on LOGIC pillar sub-skill progression (17 sub-skills):
 *   Level 0 (3+)  — sorting, patterns, comparing
 *   Level 1 (4+)  — sequencing
 *   Level 2 (5+)  — cause-effect
 *   Level 3 (7+)  — classification, conditional, problem-solving
 *   Level 4 (8+)  — perspective-shift, hypothesis, systems (ScenarioQuestion begins)
 *   Level 5 (11+) — deductive, inductive, critical, strategic
 *   Level 6 (12+) — metacognition
 *   Level 7 (13+) — formal logic
 *
 * Module-level gating remains 5 bands (0-4) for session routing.
 * Sub-skill level gating uses SUBSKILL_MIN_AGE map below.
 *
 * ────────────────────────────────────────────────────────────────────
 * CONTENT COVERAGE AUDIT (Golden Rule: 5 Qs per sub-skill per band)
 * Status: April 2026
 * ────────────────────────────────────────────────────────────────────
 * Sub-skill             | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 | Total
 * ──────────────────────┼─────┼─────┼──────┼───────┼───────┼──────
 * LOGIC_SORTING         |  3  |  1  |  0   |   0   |   0   |  4  ← Need 22 more
 * LOGIC_PATTERNS        |  1  |  3  |  0   |   0   |   0   |  4  ← Need 21 more
 * LOGIC_COMPARING       |  1  |  4  |  0   |   0   |   0   |  5  ← Need 20 more
 * LOGIC_SEQUENCING      |  2  |  2  |  0   |   0   |   0   |  4  ← Need 21 more
 * LOGIC_CAUSE_EFFECT    | N/A |  4  |  1   |   0   |   0   |  5  ← Need 14 more
 * LOGIC_CLASSIFICATION  |  2  |  2  |  0   |   0   |   0   |  4  ← Need 16 more
 * LOGIC_CONDITIONAL     | N/A |  0  |  0   |   0   |   0   |  0  ← 20 needed ⚠️ SKELETON
 * LOGIC_PROBLEM_SOLVING | N/A |  0  |  2   |   0   |   0   |  2  ← 18 needed ⚠️ SKELETON
 * LOGIC_PERSPECTIVE_SHIFT| N/A| N/A |  1   |   1   |   0   |  2  ← 13 needed ⚠️ SKELETON
 * LOGIC_HYPOTHESIS      | N/A | N/A |  0   |   1   |   0   |  1  ← 14 needed ⚠️ SKELETON
 * LOGIC_SYSTEMS         | N/A | N/A |  0   |   1   |   0   |  1  ← 14 needed ⚠️ SKELETON
 * LOGIC_DEDUCTIVE       | N/A | N/A | N/A  |   1   |   0   |  1  ←  9 needed ⚠️ SKELETON
 * LOGIC_INDUCTIVE       | N/A | N/A | N/A  |   0   |   0   |  0  ← 10 needed ⚠️ SKELETON
 * LOGIC_CRITICAL        | N/A | N/A | N/A  |   1   |   1   |  2  ←  8 needed ⚠️ SKELETON
 * LOGIC_STRATEGIC       | N/A | N/A | N/A  |   1   |   0   |  1  ←  9 needed ⚠️ SKELETON
 * LOGIC_METACOGNITION   | N/A | N/A | N/A  |   1   |   0   |  1  ←  9 needed ⚠️ SKELETON
 * LOGIC_FORMAL          | N/A | N/A | N/A  |   0   |   1   |  1  ←  9 needed ⚠️ SKELETON
 * ────────────────────────────────────────────────────────────────────
 * TOTAL: ~38 existing | ~241 missing | Target: ~305 questions
 * ⚠️ Sub-skills marked SKELETON have dedicated data files but need more Qs
 * ────────────────────────────────────────────────────────────────────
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

/**
 * Per-sub-skill minimum age map — all 17 skills from LOGIC pillar spec.
 * Used by question selectors and dashboard to gate sub-skill content.
 */
export const SUBSKILL_MIN_AGE: Record<string, number> = {
  LOGIC_SORTING:           3,
  LOGIC_PATTERNS:          3,
  LOGIC_COMPARING:         3,
  LOGIC_SEQUENCING:        4,
  LOGIC_CAUSE_EFFECT:      5,
  LOGIC_CLASSIFICATION:    7,
  LOGIC_CONDITIONAL:       7,
  LOGIC_PROBLEM_SOLVING:   7,
  LOGIC_PERSPECTIVE_SHIFT: 8,
  LOGIC_HYPOTHESIS:        8,
  LOGIC_SYSTEMS:           8,
  LOGIC_DEDUCTIVE:         11,
  LOGIC_INDUCTIVE:         11,
  LOGIC_CRITICAL:          11,
  LOGIC_STRATEGIC:         11,
  LOGIC_METACOGNITION:     12,
  LOGIC_FORMAL:            13,
  LOGIC_ARGUMENTATION:     9,
  // v1.4 additions — per user feedback May 2026
  LOGIC_NEXT_PATTERNS:     3,
  LOGIC_ODD_ONE_OUT:       3,
  LOGIC_ANALOGIES:         5,
  LOGIC_BLOOD_RELATIONS:   5,
  LOGIC_SYLLOGISM:        11,
  LOGIC_SPATIAL:           5,
  LOGIC_CODING_LOGIC:      5,
  LOGIC_DATA_READING:      8,
  LOGIC_DECISION_TREE:     8,
};

/** MODULE_BIBLE §4.2 — required export */
export function isLevelAllowed(level: LogicLevel, playerAge: number): boolean {
  return Math.floor(playerAge) >= LEVEL_MIN_AGE[level];
}

/** Check whether a specific sub-skill is age-appropriate */
export function isSubSkillAllowed(subSkillId: string, playerAge: number): boolean {
  const minAge = SUBSKILL_MIN_AGE[subSkillId];
  return minAge !== undefined && Math.floor(playerAge) >= minAge;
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
export function getAgeBand(playerAge: number): '3-5' | '6-7' | '8-10' | '11-13' | '14-18' {
  const age = Math.floor(playerAge);
  if (age >= 14) return '14-18';
  if (age >= 11) return '11-13';
  if (age >= 8)  return '8-10';
  if (age >= 6)  return '6-7';
  return '3-5';
}

/**
 * Golden Rule: 5 questions per sub-skill per eligible age band.
 * Lists ALL eligible age bands for each sub-skill.
 * Used by content.compliance.test.ts to assert minimum coverage.
 *
 * @see copilot-instructions.md §CONTENT_COVERAGE_GOLDEN_RULE
 */
export const SUBSKILL_COVERAGE_REQUIREMENT: Record<string, string[]> = {
  LOGIC_SORTING:            ['3-5', '6-7', '8-10', '11-13', '14-18'],
  LOGIC_PATTERNS:           ['3-5', '6-7', '8-10', '11-13', '14-18'],
  LOGIC_COMPARING:          ['3-5', '6-7', '8-10', '11-13', '14-18'],
  LOGIC_SEQUENCING:         ['3-5', '6-7', '8-10', '11-13', '14-18'],
  LOGIC_CAUSE_EFFECT:       ['6-7', '8-10', '11-13', '14-18'],
  LOGIC_CLASSIFICATION:     ['6-7', '8-10', '11-13', '14-18'],
  LOGIC_CONDITIONAL:        ['6-7', '8-10', '11-13', '14-18'],
  LOGIC_PROBLEM_SOLVING:    ['6-7', '8-10', '11-13', '14-18'],
  LOGIC_PERSPECTIVE_SHIFT:  ['8-10', '11-13', '14-18'],
  LOGIC_HYPOTHESIS:         ['8-10', '11-13', '14-18'],
  LOGIC_SYSTEMS:            ['8-10', '11-13', '14-18'],
  LOGIC_DEDUCTIVE:          ['11-13', '14-18'],
  LOGIC_INDUCTIVE:          ['11-13', '14-18'],
  LOGIC_CRITICAL:           ['11-13', '14-18'],
  LOGIC_STRATEGIC:          ['11-13', '14-18'],
  LOGIC_METACOGNITION:      ['11-13', '14-18'],
  LOGIC_FORMAL:             ['11-13', '14-18'],
  LOGIC_ARGUMENTATION:      ['8-10', '11-13', '14-18'],
  // v1.4 additions — per user feedback May 2026
  LOGIC_NEXT_PATTERNS:      ['3-5', '6-7', '8-10', '11-13', '14-18'],
  LOGIC_ODD_ONE_OUT:        ['3-5', '6-7', '8-10', '11-13', '14-18'],
  LOGIC_ANALOGIES:          ['6-7', '8-10', '11-13', '14-18'],
  LOGIC_BLOOD_RELATIONS:    ['6-7', '8-10', '11-13', '14-18'],
  LOGIC_SYLLOGISM:          ['11-13', '14-18'],
  LOGIC_SPATIAL:            ['6-7', '8-10', '11-13', '14-18'],
  LOGIC_CODING_LOGIC:       ['6-7', '8-10', '11-13', '14-18'],
  LOGIC_DATA_READING:       ['8-10', '11-13', '14-18'],
  LOGIC_DECISION_TREE:      ['8-10', '11-13', '14-18'],
};

/** Minimum questions per sub-skill per age band (Golden Rule) */
export const COVERAGE_MIN_PER_BAND = 5;

