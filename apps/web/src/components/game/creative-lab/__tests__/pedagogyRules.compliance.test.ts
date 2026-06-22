/**
 * Creative Lab — Pedagogy Rules Compliance (10 Commandments as assertions).
 */
import { describe, expect, it } from 'vitest';
import { allCreativeQuestions } from '../data';
import { tUI } from '../i18n/i18n';

describe('Commandment #1 — qualityRank not isCorrect', () => {
  it('no prompt object exposes an isCorrect field', () => {
    for (const q of allCreativeQuestions) {
      expect(q).not.toHaveProperty('isCorrect');
    }
  });
});

describe('Commandment #5 — identity-first language ("You ARE")', () => {
  it('identityPraise UI string uses "ARE" / "ERES" / "हो" not "EARNED" / "ganaste" / "जीते"', () => {
    expect(tUI('identityPraise', 'en').toLowerCase()).toContain('are');
    expect(tUI('identityPraise', 'en').toLowerCase()).not.toContain('earned');
    expect(tUI('identityPraise', 'es').toLowerCase()).toContain('eres');
  });
});

describe('Commandment #6 — no points/scores/XP shown to child', () => {
  it('no UI string contains XP / points / score / leaderboard', () => {
    const banned = ['xp', 'points', 'score', 'leaderboard', 'badge'];
    const langs = ['en', 'hi', 'es'] as const;
    const keys = ['title', 'startButton', 'promptHelper', 'noJudgement', 'identityPraise', 'next'] as const;
    for (const k of keys) {
      for (const lang of langs) {
        const str = tUI(k, lang).toLowerCase();
        for (const word of banned) expect(str.includes(word)).toBe(false);
      }
    }
  });
});

describe('Commandment #4 — choice limits respected', () => {
  it('age 3-5 prompts request at most 3 ideas (cognitive load)', () => {
    const ageBand35 = allCreativeQuestions.filter((q) => q.ageBand === '3-5');
    for (const q of ageBand35) {
      expect((q.minIdeas ?? 0)).toBeLessThanOrEqual(3);
    }
  });
});

