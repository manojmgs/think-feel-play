/**
 * EQ Mission Content Pool Adapter
 *
 * Implements `IMissionContentPool` for the Think-Feel (EQ) module.
 * Bridges the Mission Engine's pool query interface with the module's
 * canonical question data.
 *
 * Usage:
 *   const pool = new EQMissionContentPool();
 *   const result = new MissionEngine().executeFromPool(mission, pool);
 */

import { allConsequenceQuestions, EQ_DIMENSIONED_QUESTIONS } from '@/components/game/think-feel/data';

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

/** Age band normalization for EQ data */
const LEGACY_AGE_GROUP_MAP: Readonly<Record<string, string>> = {
  '3-5': '3-5',
  '6-7': '6-7',
  '8-10': '8-10',
  '11-13': '11-13',
  '14-18': '14-18',
};

/** EQ content pool — queries canonical think-feel data for the Mission Engine */
export class EQMissionContentPool implements IMissionContentPool {
  findMatchingQuestions(
    subSkillIds: readonly string[],
    ageBand: string,
    difficulty: string,
    bloomLevels: readonly string[],
    excludeIds: readonly string[],
    count: number,
  ): readonly string[] {
    const excludeSet = new Set(excludeIds);
    const normalizedBand = LEGACY_AGE_GROUP_MAP[ageBand] ?? ageBand;

    // Primary: EQ dimensioned questions (richest metadata)
    const dimensionedMatches = EQ_DIMENSIONED_QUESTIONS
      .filter((q) => {
        if (excludeSet.has(q.id)) return false;
        if (q.ageBand !== normalizedBand) return false;
        return subSkillIds.length === 0 || subSkillIds.some((s) => q.subSkill === s);
      })
      .map((q) => q.id);

    if (dimensionedMatches.length >= count) return dimensionedMatches.slice(0, count);

    // Fallback: general consequence questions
    const fallbackIds = allConsequenceQuestions
      .filter((q) => {
        if (excludeSet.has(q.id)) return false;
        if (dimensionedMatches.includes(q.id)) return false;
        if ((LEGACY_AGE_GROUP_MAP[q.ageGroup ?? ''] ?? q.ageGroup) !== normalizedBand) return false;
        if (difficulty && q.difficulty !== difficulty) return false;
        return true;
      })
      .map((q) => q.id);

    return [...dimensionedMatches, ...fallbackIds].slice(0, count);
  }
}

