/**
 * Skill Taxonomy Accessors
 *
 * Pure query functions over SKILL_TAXONOMY data.
 * No side effects. No React. No I/O.
 *
 * @module @pequemente/config/skills
 */

import { SKILL_TAXONOMY } from './runtime';

// ─── DERIVED TYPES ─────────────────────────────────────────────────────────────

/** Union of all pillar IDs in the runtime taxonomy. */
export type RuntimePillarId = keyof typeof SKILL_TAXONOMY.pillars;

/** Union of all sub-skill IDs in the runtime taxonomy (all 56 — not just active EQ/LOGIC). */
export type RuntimeSubSkillId = keyof typeof SKILL_TAXONOMY.subSkills;

/** Tier value from a pillar definition. */
export type SkillTier = typeof SKILL_TAXONOMY.pillars[RuntimePillarId]['tier'];

// ─── ACCESSORS ─────────────────────────────────────────────────────────────────

/**
 * Returns the current taxonomy data version string (e.g. "1.1").
 * Use to detect if the runtime file has been regenerated.
 */
export function getSkillTaxonomyVersion(): string {
  return SKILL_TAXONOMY.version;
}

/**
 * Returns all pillar IDs defined in the runtime taxonomy.
 * @example ['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC']
 */
export function getPillarIds(): RuntimePillarId[] {
  return Object.keys(SKILL_TAXONOMY.pillars) as RuntimePillarId[];
}

/**
 * Returns all sub-skill IDs defined in the runtime taxonomy.
 * Includes ALL pillars (not just EQ/LOGIC).
 */
export function getSubSkillIds(): RuntimeSubSkillId[] {
  return Object.keys(SKILL_TAXONOMY.subSkills) as RuntimeSubSkillId[];
}

/**
 * Returns the pillar definition for a given pillar ID.
 * @param pillarId - A valid RuntimePillarId.
 */
export function getPillar(pillarId: RuntimePillarId) {
  return SKILL_TAXONOMY.pillars[pillarId];
}

/**
 * Returns the sub-skill definition for a given sub-skill ID.
 * @param subSkillId - A valid RuntimeSubSkillId.
 */
export function getSubSkill(subSkillId: RuntimeSubSkillId) {
  return SKILL_TAXONOMY.subSkills[subSkillId];
}

/**
 * Type guard: checks whether a string is a valid RuntimeSubSkillId.
 */
export function isValidSubSkillId(id: string): id is RuntimeSubSkillId {
  return id in SKILL_TAXONOMY.subSkills;
}

/**
 * Type guard: checks whether a string is a valid RuntimePillarId.
 */
export function isValidPillarId(id: string): id is RuntimePillarId {
  return id in SKILL_TAXONOMY.pillars;
}

/**
 * Returns all sub-skill definitions for a given pillar.
 * @param pillarId - Filter by this pillar.
 */
export function getSubSkillsByPillar(pillarId: RuntimePillarId) {
  const pillar = SKILL_TAXONOMY.pillars[pillarId];
  return pillar.subSkillIds.map((id) => getSubSkill(id as RuntimeSubSkillId));
}

/**
 * Returns sub-skill IDs accessible for a given player age (minAge ≤ age ≤ maxAge).
 * Filters across ALL pillars.
 */
export function getSubSkillIdsForAge(age: number): RuntimeSubSkillId[] {
  return (Object.entries(SKILL_TAXONOMY.subSkills) as [RuntimeSubSkillId, { minAge: number; maxAge: number }][])
    .filter(([, skill]) => age >= skill.minAge && age <= skill.maxAge)
    .map(([id]) => id);
}

// ─── BLOOM LAYER ACCESSORS ────────────────────────────────────────────────────

/** A competency entry as declared in the taxonomy (typed loosely for runtime safety). */
export interface RuntimeCompetency {
  id: string;
  name: string;
  bloomLevels: readonly string[];
}

/**
 * Returns the declared competencies for a sub-skill, or [] if none are
 * declared (legacy taxonomy entries pre-v1.3).
 *
 * Spec: doc/BLOOM_TAXONOMY_LAYER.md
 */
export function getCompetencies(subSkillId: RuntimeSubSkillId): RuntimeCompetency[] {
  const sub = getSubSkill(subSkillId) as unknown as { competencies?: RuntimeCompetency[] };
  return Array.isArray(sub.competencies) ? sub.competencies : [];
}

/**
 * Returns the competency definition for a given competencyId
 * (e.g. `EQ_EMPATHY.EMOTION_RECOGNITION`), or `undefined` if unknown.
 */
export function getCompetencyById(competencyId: string): RuntimeCompetency | undefined {
  const dot = competencyId.indexOf('.');
  if (dot < 0) return undefined;
  const subSkillId = competencyId.slice(0, dot);
  if (!isValidSubSkillId(subSkillId)) return undefined;
  return getCompetencies(subSkillId).find((c) => c.id === competencyId);
}

/**
 * Type guard: true if `competencyId` exists in the taxonomy.
 */
export function isValidCompetencyId(competencyId: string): boolean {
  return getCompetencyById(competencyId) !== undefined;
}
