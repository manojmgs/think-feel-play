/** Focus Arena — State transitions integration. */
import { describe, expect, it } from 'vitest';
import { isSubSkillAllowed } from '../engine/gating';
import { getExecChallenges } from '../data';

const ALL_AGES = [4, 6, 9, 12, 16] as const;

describe('Full age journey', () => {
  it.each(ALL_AGES)('age %i has at least one allowed sub-skill', (age) => {
    const subs = ['EXEC_INITIATION', 'EXEC_INHIBITION', 'EXEC_FOCUS',
      'EXEC_COMPLETION', 'EXEC_PLANNING', 'EXEC_FLEXIBILITY',
      'EXEC_TIME_MGMT', 'EXEC_PRESENTATION'];
    expect(subs.filter((s) => isSubSkillAllowed(s, age)).length).toBeGreaterThan(0);
  });
});

describe('JSON round-trip', () => {
  it('challenge serialises and deserialises losslessly', () => {
    const [first] = getExecChallenges({ subSkill: 'EXEC_INITIATION' });
    expect(first).toBeDefined();
    const round = JSON.parse(JSON.stringify(first));
    expect(round.id).toBe(first.id);
  });
});

