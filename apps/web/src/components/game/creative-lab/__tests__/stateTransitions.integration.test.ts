/**
 * Creative Lab — State Transitions (integration).
 * Rule 2: simulate full journey for ages 4, 6, 9, 12, 16.
 */
import { describe, expect, it } from 'vitest';
import { isSubSkillAllowed } from '../engine/gating';
import { getCreativeQuestions } from '../data';

const ALL_AGES = [4, 6, 9, 12, 16] as const;

describe('Full age journey — gating + content availability', () => {
  it.each(ALL_AGES)('age %i has at least one allowed sub-skill', (age) => {
    const subs = ['CREATE_DIVERGENT', 'CREATE_REFRAMING', 'CREATE_COMBINATION',
      'CREATE_QUESTIONING', 'CREATE_NARRATIVE', 'CREATE_AESTHETIC'];
    const allowed = subs.filter((s) => isSubSkillAllowed(s, age));
    expect(allowed.length).toBeGreaterThan(0);
  });

  it('content lookup never throws for an allowed sub-skill at age 6', () => {
    expect(() => getCreativeQuestions({ subSkill: 'CREATE_DIVERGENT' })).not.toThrow();
  });
});

describe('Rule 7 — state survives JSON round-trip', () => {
  it('a CreativePrompt round-trips through JSON.stringify', () => {
    const [first] = getCreativeQuestions({ subSkill: 'CREATE_DIVERGENT' });
    expect(first).toBeDefined();
    const round = JSON.parse(JSON.stringify(first));
    expect(round.id).toBe(first.id);
    expect(round.prompt.en).toBe(first.prompt.en);
  });
});

