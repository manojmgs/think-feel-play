import { describe, expect, it } from 'vitest';
import { getPillarIds, getSkillTaxonomyVersion, getSubSkillIds } from '@/config/skillTaxonomyRuntime';

describe('skillTaxonomyRuntime', () => {
  it('exposes a version and all 6 pillars', () => {
    expect(getSkillTaxonomyVersion()).toBeTruthy();
    const pillars = getPillarIds();
    expect(pillars).toEqual(expect.arrayContaining(['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC']));
  });

  it('contains all sub-skills across all pillars (at least 50)', () => {
    const ids = getSubSkillIds();
    expect(ids.length).toBeGreaterThanOrEqual(50);
    // Note: SKILL_TAXONOMY is auto-generated from doc/skill-taxonomy.master.json
    // Current count: EQ(10) + LOGIC(17) + FIN(8) + LIFE(8) + TECH(8) + CIVIC(8) = 59
  });
});
