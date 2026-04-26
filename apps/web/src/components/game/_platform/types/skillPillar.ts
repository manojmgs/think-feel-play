/**
 * Skill pillar identifiers — per ARCHITECT.md §19 + THINKING_OS_BLUEPRINT_V1 (April 2026).
 *
 * Free pillars:    EQ, LOGIC, CREATIVITY, EXEC
 * Premium pillars: FIN, LIFE, TECH, CIVIC
 *
 * Pure type — no runtime code.
 */
export type SkillPillar =
  | 'EQ'
  | 'LOGIC'
  | 'CREATIVITY'
  | 'EXEC'
  | 'FIN'
  | 'LIFE'
  | 'TECH'
  | 'CIVIC';

export const ALL_SKILL_PILLARS: readonly SkillPillar[] = [
  'EQ', 'LOGIC', 'CREATIVITY', 'EXEC', 'FIN', 'LIFE', 'TECH', 'CIVIC',
] as const;

