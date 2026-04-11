/**
 * Skill pillar identifiers — per ARCHITECT.md §19.
 *
 * Pure type — no runtime code.
 */
export type SkillPillar = 'EQ' | 'LOGIC' | 'FIN' | 'LIFE' | 'TECH' | 'CIVIC';

export const ALL_SKILL_PILLARS: readonly SkillPillar[] = [
  'EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC',
] as const;

