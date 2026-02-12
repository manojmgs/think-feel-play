import { describe, expect, it } from 'vitest';
import { getPillarIds, getSkillTaxonomyVersion, getSubSkillIds } from '@/config/skillTaxonomyRuntime';

describe('skillTaxonomyRuntime', () => {
  it('exposes a version and all 6 pillars', () => {
    expect(getSkillTaxonomyVersion()).toBeTruthy();
    const pillars = getPillarIds();
    expect(pillars).toEqual(expect.arrayContaining(['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC']));
  });

  it('contains the full 56 sub-skills', () => {
    const ids = getSubSkillIds();
    expect(ids.length).toBe(56);
  });
});
