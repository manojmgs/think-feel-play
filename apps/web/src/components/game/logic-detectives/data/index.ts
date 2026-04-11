/**
 * Logic Detectives — Question Data Index
 *
 * ALL logic-detectives content lives here (MODULE_BIBLE §3.2 — NON-NEGOTIABLE).
 * NEVER import logic-detective question data from apps/web/src/data/
 *
 * Two question families:
 *  - LogicPuzzleQuestion  (ages 3-7)  — concrete classification, patterns, cause-effect
 *  - ScenarioQuestion     (ages 8-17) — 3-step anti-guessing decision chains
 *
 * Reference architecture: time-quest/worlds/worldDefinitions.ts (self-contained)
 */
import type { ScenarioQuestion } from '../types/core';
import type { LogicPuzzleQuestion } from '../types/core';

// ── Age-band exports ──────────────────────────────────────────────────────────
export { logicPuzzlesAge3to5 } from './puzzlesAge3to5';
export { logicPuzzlesAge5to7 } from './puzzlesAge5to7';
export { logicScenariosAge8to10 } from './scenariosAge8to10';
export { logicScenariosAge11to13 } from './scenariosAge11to13';
export { logicScenariosAge14to17 } from './scenariosAge14to17';

import { logicPuzzlesAge3to5 } from './puzzlesAge3to5';
import { logicPuzzlesAge5to7 } from './puzzlesAge5to7';
import { logicScenariosAge8to10 } from './scenariosAge8to10';
import { logicScenariosAge11to13 } from './scenariosAge11to13';
import { logicScenariosAge14to17 } from './scenariosAge14to17';

// ── Combined pools ────────────────────────────────────────────────────────────
export const allLogicPuzzles: LogicPuzzleQuestion[] = [
  ...logicPuzzlesAge3to5,
  ...logicPuzzlesAge5to7 as unknown as LogicPuzzleQuestion[], // 5-7 uses ScenarioQuestion shape
];

export const allLogicScenarios: ScenarioQuestion[] = [
  ...logicScenariosAge8to10,
  ...logicScenariosAge11to13,
  ...logicScenariosAge14to17,
];

export const allLogicDetectiveQuestions = [
  ...logicPuzzlesAge3to5,
  ...(logicPuzzlesAge5to7 as unknown as LogicPuzzleQuestion[]),
  ...logicScenariosAge8to10,
  ...logicScenariosAge11to13,
  ...logicScenariosAge14to17,
];

// ── Filter helper ─────────────────────────────────────────────────────────────
export function getLogicQuestions(options?: {
  ageBand?: string;
  subSkill?: string;
  difficulty?: string;
  count?: number;
}): ScenarioQuestion[] {
  let filtered = [...allLogicScenarios];

  if (options?.ageBand) {
    const band = options.ageBand;
    const ageBandMap: Record<string, string> = {
      '8-10': '8-12', '11-13': '8-12', '14-17': '12-15',
    };
    const scenarioBand = ageBandMap[band] ?? band;
    filtered = filtered.filter(q => q.ageBand === scenarioBand);
  }
  if (options?.subSkill) {
    filtered = filtered.filter(q => (q as ScenarioQuestion & { subSkill?: string }).subSkill === options.subSkill);
  }
  if (options?.difficulty) {
    filtered = filtered.filter(q => q.difficulty === options.difficulty);
  }

  filtered = filtered.sort(() => Math.random() - 0.5);
  if (options?.count) filtered = filtered.slice(0, options.count);

  return filtered;
}

export function getLogicQuestionCount(): number {
  return allLogicDetectiveQuestions.length;
}

export function getLogicQuestionCountByAgeBand(): Record<string, number> {
  const counts: Record<string, number> = {};
  allLogicDetectiveQuestions.forEach((q: { ageBand?: string; ageGroup?: string }) => {
    const band = q.ageBand ?? q.ageGroup ?? 'unknown';
    counts[band] = (counts[band] || 0) + 1;
  });
  return counts;
}

