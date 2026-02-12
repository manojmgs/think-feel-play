/**
 * Skill taxonomy runtime accessor.
 *
 * This is the clean, stable import point for system modules.
 * The underlying data is generated from governance JSON.
 */

import { SKILL_TAXONOMY } from '@/config/skillTaxonomy.runtime';

export type SkillPillarId = keyof typeof SKILL_TAXONOMY.pillars;
export type SkillTier = (typeof SKILL_TAXONOMY.pillars)[SkillPillarId]['tier'];
export type SubSkillId = keyof typeof SKILL_TAXONOMY.subSkills;

export function getSkillTaxonomyVersion(): string {
  return SKILL_TAXONOMY.version;
}

export function getPillarIds(): SkillPillarId[] {
  return Object.keys(SKILL_TAXONOMY.pillars) as SkillPillarId[];
}

export function getSubSkillIds(): SubSkillId[] {
  return Object.keys(SKILL_TAXONOMY.subSkills) as SubSkillId[];
}

export function getPillar(pillarId: SkillPillarId) {
  return SKILL_TAXONOMY.pillars[pillarId];
}

export function getSubSkill(subSkillId: SubSkillId) {
  return SKILL_TAXONOMY.subSkills[subSkillId];
}

export function isValidSubSkillId(id: string): id is SubSkillId {
  return id in SKILL_TAXONOMY.subSkills;
}

export function isValidPillarId(id: string): id is SkillPillarId {
  return id in SKILL_TAXONOMY.pillars;
}
