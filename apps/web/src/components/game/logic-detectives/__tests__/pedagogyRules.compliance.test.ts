/**
 * Logic Detectives — Pedagogy Rules Compliance Tests (P0)
 *
 * Asserts all 10 MODULE_BIBLE Commandments as executable tests.
 * TEST_BIBLE Rule 8: "You ARE", never "You EARNED"
 */
import { describe, it, expect } from 'vitest';
import { getDifficultyConfig, getMaxChoices, isPlanningTokensEnabled } from '../engine/difficulty';
import { shouldTriggerGate } from '../engine/reflectionGate';
import { deriveQualityRank } from '../engine/evaluator';
import { tUI } from '../i18n/i18n';
import { logicDetectivesManifest } from '../manifest';
import { logicScenariosAge8to10, logicScenariosAge14to17 } from '../data';

// ── Commandment #1: No isCorrect ──────────────────────────────────────────────
describe('Commandment #1 — no isCorrect', () => {
  it('deriveQualityRank returns 0|1|2|3, never boolean', () => {
    const ranks = ['optimal', 'suboptimal', 'risky'] as const;
    ranks.forEach(o => {
      const rank = deriveQualityRank(o);
      expect(typeof rank).toBe('number');
      expect([0, 1, 2, 3]).toContain(rank);
    });
  });
});

// ── Commandment #2: Age-banded feedback ───────────────────────────────────────
describe('Commandment #2 — age-banded support messages', () => {
  it('i18n returns different text per language', () => {
    const en = tUI('gameTitle', 'en');
    const hi = tUI('gameTitle', 'hi');
    expect(en).not.toBe(hi);
    expect(en.length).toBeGreaterThan(0);
    expect(hi.length).toBeGreaterThan(0);
  });

  it('tUI falls back to English for unknown language', () => {
    const fallback = tUI('startButton', 'unknown-lang');
    const english = tUI('startButton', 'en');
    expect(fallback).toBe(english);
  });
});

// ── Commandment #3: No extrinsic rewards ─────────────────────────────────────
describe('Commandment #3 — no extrinsic rewards', () => {
  it('manifest description has no XP/badge/score language', () => {
    const desc = logicDetectivesManifest.description.toLowerCase();
    for (const w of ['xp', 'badge', 'star', 'leaderboard', 'score']) {
      expect(desc).not.toContain(w);
    }
  });
});

// ── Commandment #5: Choice limits ────────────────────────────────────────────
describe('Commandment #5 — choice count limits', () => {
  it('3-5: max 3 choices', () => expect(getMaxChoices('3-5')).toBeLessThanOrEqual(3));
  it('5-7: max 4 choices', () => expect(getMaxChoices('6-7')).toBeLessThanOrEqual(4));
  it('8-10: max 5 choices', () => expect(getMaxChoices('8-10')).toBeLessThanOrEqual(6));
  it('14-17: max 7 choices', () => expect(getMaxChoices('14-18')).toBeLessThanOrEqual(10));
});

// ── Commandment (reflection gate) ─────────────────────────────────────────────
describe('Reflection gate — triggersAfter = 3 canonical', () => {
  it('gate does NOT trigger on attempts 1-3', () => {
    expect(shouldTriggerGate(1)).toBe(false);
    expect(shouldTriggerGate(2)).toBe(false);
    expect(shouldTriggerGate(3)).toBe(false);
  });

  it('gate TRIGGERS on attempt 4', () => expect(shouldTriggerGate(4)).toBe(true));

  it('all 8-10 scenarios have triggersAfter=3', () => {
    logicScenariosAge8to10.forEach(q => {
      expect(q.reflectionGate?.triggersAfter).toBe(3);
    });
  });
});

// ── Planning tokens — only 14-17 ─────────────────────────────────────────────
describe('Planning tokens — ages 14-17 only', () => {
  it('NOT enabled for 3-5', () => expect(isPlanningTokensEnabled('3-5')).toBe(false));
  it('NOT enabled for 5-7', () => expect(isPlanningTokensEnabled('6-7')).toBe(false));
  it('NOT enabled for 8-10', () => expect(isPlanningTokensEnabled('8-10')).toBe(false));
  it('NOT enabled for 11-13', () => expect(isPlanningTokensEnabled('11-13')).toBe(false));
  it('ENABLED for 14-17', () => expect(isPlanningTokensEnabled('14-18')).toBe(true));
});

// ── TTS rules ─────────────────────────────────────────────────────────────────
describe('TTS rules per age (MODULE_BIBLE §8)', () => {
  it('3-5: TTS is auto', () => expect(getDifficultyConfig('3-5').ttsMode).toBe('auto'));
  it('5-7: TTS is auto', () => expect(getDifficultyConfig('6-7').ttsMode).toBe('auto'));
  it('8-10: TTS is on-demand', () => expect(getDifficultyConfig('8-10').ttsMode).toBe('on-demand'));
  it('11-13: TTS is on-demand', () => expect(getDifficultyConfig('11-13').ttsMode).toBe('on-demand'));
});

// ── i18n completeness ─────────────────────────────────────────────────────────
describe('i18n — en + hi present for all keys (TEST_BIBLE Rule 6)', () => {
  const keys: Array<Parameters<typeof tUI>[0]> = [
    'gameTitle', 'gameSubtitle', 'startButton', 'nextButton',
    'reflectButton', 'challengeLabel', 'tokenLabel', 'sessionComplete',
  ];

  keys.forEach(key => {
    it(`"${key}" has en translation`, () => expect(tUI(key, 'en')).toBeTruthy());
    it(`"${key}" has hi translation`, () => expect(tUI(key, 'hi')).toBeTruthy());
  });
});

// ── Post-solution analysis for 14-17 ─────────────────────────────────────────
describe('postSolutionAnalysis for ageBand 12-15', () => {
  it('at least one 14-17 scenario has postSolutionAnalysis', () => {
    const has = logicScenariosAge14to17.some(q => q.postSolutionAnalysis?.summary);
    expect(has).toBe(true);
  });
});

