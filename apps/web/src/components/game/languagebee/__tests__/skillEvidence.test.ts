import { describe, it, expect } from 'vitest';
import {
  LANGUAGE_SKILLS,
  SKILL_MODE,
  isLanguageSkill,
  type SkillMode,
} from '../types';

describe('LANGUAGE_SKILLS (D3 eight-skill profile)', () => {
  it('tracks exactly eight unique skills', () => {
    expect(LANGUAGE_SKILLS).toHaveLength(8);
    expect(new Set(LANGUAGE_SKILLS).size).toBe(8);
  });

  it('assigns every skill to a CEFR mode, two skills per mode', () => {
    const counts = new Map<SkillMode, number>();
    for (const skill of LANGUAGE_SKILLS) {
      const mode = SKILL_MODE[skill];
      counts.set(mode, (counts.get(mode) ?? 0) + 1);
    }
    expect(Object.keys(SKILL_MODE).sort()).toEqual([...LANGUAGE_SKILLS].sort());
    expect([...counts.entries()].sort()).toEqual([
      ['interaction', 2],
      ['mediation', 2],
      ['production', 2],
      ['reception', 2],
    ]);
  });

  it('does not treat supporting signals as skills', () => {
    for (const signal of ['vocabulary', 'grammar', 'pronunciation', 'register']) {
      expect(isLanguageSkill(signal)).toBe(false);
    }
  });

  it('narrows unknown values safely', () => {
    expect(isLanguageSkill('listening')).toBe(true);
    expect(isLanguageSkill('mediatingCommunication')).toBe(true);
    expect(isLanguageSkill(42)).toBe(false);
    expect(isLanguageSkill(undefined)).toBe(false);
  });
});
