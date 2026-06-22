/**
 * Skill Taxonomy Runtime Accessor — Web App Façade
 *
 * All taxonomy data has been consolidated into `@pequemente/config/skills`.
 * This file is a thin re-export shim so existing app imports keep working.
 *
 * @see packages/config/src/skills/ for the canonical implementation.
 * @deprecated Import directly from '@pequemente/config/skills' in new code.
 */

export {
  type RuntimePillarId as SkillPillarId,
  type SkillTier,
  type RuntimeSubSkillId as SubSkillId,
  getSkillTaxonomyVersion,
  getPillarIds,
  getSubSkillIds,
  getPillar,
  getSubSkill,
  isValidSubSkillId,
  isValidPillarId,
} from '@pequemente/config/skills';
