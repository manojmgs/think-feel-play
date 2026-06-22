/**
 * @pequemente/config/skills — Public API
 *
 * The single import point for all skill taxonomy concerns:
 * - Sub-skill ID constants (EQ_SUB_SKILLS, LOGIC_SUB_SKILLS, ...)
 * - TypeScript types (EQSubSkillId, LogicSubSkillId, SubSkillId, ...)
 * - Pure accessor functions (getPillar, getSubSkill, isValidSubSkillId, ...)
 *
 * NOTE: `runtime.ts` (SKILL_TAXONOMY blob) is intentionally NOT re-exported here.
 * It is an internal implementation detail consumed only by `accessors.ts`.
 * If you need direct taxonomy data, use the accessor functions instead.
 *
 * Import paths:
 *   import { EQ_SUB_SKILLS }      from '@pequemente/config/skills';
 *   import { getPillar }          from '@pequemente/config/skills';
 *   import { SubSkillId }         from '@pequemente/config/skills';
 *
 * @module @pequemente/config/skills
 */

export * from './ids';
export * from './accessors';
// Tombstone backward-compat: consumers that import SKILL_TAXONOMY directly.
export { SKILL_TAXONOMY } from './runtime';

