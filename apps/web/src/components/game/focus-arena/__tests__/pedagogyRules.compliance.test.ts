/** Focus Arena — Pedagogy compliance. */
import { describe, expect, it } from 'vitest';
import { allExecChallenges } from '../data';
import { tUI } from '../i18n/i18n';

describe('Commandment #1 — qualityRank not isCorrect', () => {
  it('no challenge exposes isCorrect', () => {
    for (const c of allExecChallenges) expect(c).not.toHaveProperty('isCorrect');
  });
});

describe('Commandment #5 — identity-first language', () => {
  it('finisherBadge uses "ARE"', () => {
    expect(tUI('finisherBadge', 'en').toLowerCase()).toContain('are');
    expect(tUI('finisherBadge', 'es').toLowerCase()).toContain('eres');
  });
});

describe('Commandment #6 — no XP/score/leaderboard in UI strings', () => {
  it('ui strings are score-free', () => {
    const banned = ['xp', 'points', 'score', 'leaderboard'];
    const keys = ['title', 'startButton', 'smallFirstStep', 'finisherBadge', 'next'] as const;
    for (const k of keys) for (const lang of ['en', 'hi', 'es'] as const) {
      const s = tUI(k, lang).toLowerCase();
      for (const w of banned) expect(s.includes(w)).toBe(false);
    }
  });
});

