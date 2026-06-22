/**
 * Logic Detectives Mission Content Pool Adapter
 *
 * Implements the Mission Engine's IMissionContentPool port for Logic Detectives.
 * Queries by (subSkillIds, ageBand, difficulty) — the standard Mission Engine interface.
 */

import type { LogicPuzzleQuestion } from '../types/core';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import {
  allLogicPuzzles,
  allLogicScenarios,
} from '@/components/game/logic-detectives/data';

/** Port: find questions matching mission constraints (mirrors @pequemente/pedagogy IMissionContentPool) */
interface IMissionContentPool {
  findMatchingQuestions(
    subSkillIds: readonly string[],
    ageBand: string,
    difficulty: string,
    bloomLevels: readonly string[],
    excludeIds: readonly string[],
    count: number,
  ): readonly string[];
}

const SCENARIO_BAND_MAP: Readonly<Record<string, readonly string[]>> = {
  '3-5': ['3-5'],
  '5-7': ['5-7'],
  '8-10': ['8-12'],
  '11-13': ['8-12'],
  '14-17': ['12-15', '15-17'],
};

const YOUNG_BANDS = new Set(['3-5', '5-7']);

/** Logic content pool — queries canonical logic-detectives data for the Mission Engine */
export class LogicMissionContentPool implements IMissionContentPool {
  findMatchingQuestions(
    subSkillIds: readonly string[],
    ageBand: string,
    difficulty: string,
    _bloomLevels: readonly string[],
    excludeIds: readonly string[],
    count: number,
  ): readonly string[] {
    const excludeSet = new Set(excludeIds);
    const targetBands = SCENARIO_BAND_MAP[ageBand] ?? [ageBand];

    if (YOUNG_BANDS.has(ageBand)) {
      return this.filterPuzzles(allLogicPuzzles, subSkillIds, difficulty, excludeSet, targetBands, count);
    }
    return this.filterScenarios(allLogicScenarios, subSkillIds, difficulty, excludeSet, targetBands, count);
  }

  private filterPuzzles(
    pool: readonly LogicPuzzleQuestion[],
    subSkillIds: readonly string[],
    difficulty: string,
    excludeSet: ReadonlySet<string>,
    targetBands: readonly string[],
    count: number,
  ): readonly string[] {
    return pool
      .filter((q) => {
        if (excludeSet.has(q.id)) return false;
        if (!targetBands.includes(q.ageBand ?? '')) return false;
        if (difficulty && q.difficulty && q.difficulty !== difficulty) return false;
        return subSkillIds.length === 0 || !q.subSkill || subSkillIds.includes(q.subSkill);
      })
      .map((q) => q.id)
      .slice(0, count);
  }

  private filterScenarios(
    pool: readonly ScenarioQuestion[],
    _subSkillIds: readonly string[],
    _difficulty: string,
    excludeSet: ReadonlySet<string>,
    targetBands: readonly string[],
    count: number,
  ): readonly string[] {
    return pool
      .filter((q) => {
        if (excludeSet.has(q.id)) return false;
        return targetBands.includes(q.ageBand ?? '');
      })
      .map((q) => q.id)
      .slice(0, count);
  }
}

