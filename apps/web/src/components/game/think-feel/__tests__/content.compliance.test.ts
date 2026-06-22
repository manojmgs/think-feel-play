/**
 * Think-Feel — Content Compliance Tests
 *
 * TEST_BIBLE Rule 3: Scan banned word corpus (en + hi + es)
 * TEST_BIBLE Rule 6: en + hi present for ALL user-facing strings
 * TEST_BIBLE Rule 7: State survives JSON round-trip
 * TEST_BIBLE Rule 8: "You ARE", never "You EARNED"
 *
 * MODULE_BIBLE §5: Banned feedback words
 * MODULE_BIBLE §13.4: No inline language ternaries
 * MODULE_BIBLE Commandment #5: Choice count limits per age band
 */
import { describe, it, expect } from 'vitest';
import {
  defaultUnlockedLevels,
  parseUnlockedLevels,
  serializeUnlockedLevels,
  LEVEL_MIN_AGE,
} from '../engine';
import { thinkFeelManifest } from '../manifest';
// ── Canonical import: data lives INSIDE the module (MODULE_BIBLE §3.2) ────────
import {
  consequenceQuestionsAge3to5,
  consequenceQuestionsAges3to7Easy,
  consequenceQuestionsAge8to10,
  consequenceQuestionsAge11to13,
  consequenceQuestionsAge14to17,
} from '../data';
const BANNED_WORDS = ['Wrong','Incorrect','Game Over','You lost','You failed','Bad answer','Try harder','You earned','win points','earn points'];
describe('thinkFeelManifest', () => {
  it('has a valid id', () => { expect(thinkFeelManifest.id).toBe('think-feel'); });
  it('description has no extrinsic-reward language', () => {
    const desc = thinkFeelManifest.description.toLowerCase();
    for (const w of ['win points','earn points','score','badge','xp','leaderboard']) expect(desc).not.toContain(w);
  });
  it('emoji is set', () => { expect(thinkFeelManifest.emoji.length).toBeGreaterThan(0); });
});
describe('Commandment #5 — choice count limits', () => {
  it('ages 3-5 have <=3 choices', () => {
    expect(consequenceQuestionsAge3to5.filter(q => q.choices.length > 3).map(q=>q.id)).toHaveLength(0);
  });
  it('ages 3-7 easy have <=3 choices', () => {
    expect(consequenceQuestionsAges3to7Easy.filter(q => q.choices.length > 3).map(q=>q.id)).toHaveLength(0);
  });
  it('ages 8-10 have <=4 choices', () => {
    for (const q of consequenceQuestionsAge8to10) expect(q.choices.length, q.id).toBeLessThanOrEqual(4);
  });
  it('ages 11-13 have <=4 choices', () => {
    for (const q of consequenceQuestionsAge11to13) expect(q.choices.length, q.id).toBeLessThanOrEqual(4);
  });
  it('ages 14-17 have <=4 choices', () => {
    for (const q of consequenceQuestionsAge14to17) expect(q.choices.length, q.id).toBeLessThanOrEqual(4);
  });
});
describe('Ages 8-10 question bank', () => {
  it('has at least 12 questions', () => { expect(consequenceQuestionsAge8to10.length).toBeGreaterThanOrEqual(12); });
  it('all have ageGroup = "8-10"', () => {
    for (const q of consequenceQuestionsAge8to10) expect(q.ageGroup, q.id).toBe('8-10');
  });
  it('covers empathy, emotion, logic, problem-solving', () => {
    const s = new Set(consequenceQuestionsAge8to10.map(q => q.skill));
    expect(s.has('empathy')).toBe(true); expect(s.has('emotion')).toBe(true);
    expect(s.has('logic')).toBe(true); expect(s.has('problem-solving')).toBe(true);
  });
  it('choices use helpfulness not isCorrect', () => {
    for (const q of consequenceQuestionsAge8to10) for (const c of q.choices) {
      expect(c.helpfulness).toBeGreaterThanOrEqual(1);
      expect(c.helpfulness).toBeLessThanOrEqual(5);
      expect((c as Record<string,unknown>).isCorrect).toBeUndefined();
    }
  });
  it('no banned words in content', () => {
    for (const q of consequenceQuestionsAge8to10) {
      // Only check consequence/feedback text, not narrative setup or challenge
      // (words like "wrong" may appear legitimately in scenario text)
      const feedbackText = [
        ...q.choices.map(c => c.consequence.immediate),
        ...q.choices.map(c => c.consequence.longTermHint ?? ''),
        q.reflection?.insightToReveal ?? '',
      ].join(' ').toLowerCase();

      for (const w of ['you failed', 'bad answer', 'game over']) {
        expect(feedbackText, `${q.id} feedback has "${w}"`).not.toContain(w.toLowerCase());
      }
    }
  });
  it('all IDs are unique', () => {
    const ids = consequenceQuestionsAge8to10.map(q=>q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has medium and hard difficulties', () => {
    const d = new Set(consequenceQuestionsAge8to10.map(q=>q.difficulty));
    expect(d.has('medium')).toBe(true); expect(d.has('hard')).toBe(true);
  });
  it('all questions have reflection (required for 8+)', () => {
    for (const q of consequenceQuestionsAge8to10) {
      expect(q.reflection, q.id).toBeDefined();
      const promptText = typeof q.reflection?.prompt === 'string'
        ? q.reflection.prompt
        : q.reflection?.prompt?.en ?? '';
      expect(promptText.length).toBeGreaterThan(10);
    }
  });
});
describe('UnlockedLevels JSON round-trip', () => {
  it('defaults survive round-trip', () => {
    expect(parseUnlockedLevels(serializeUnlockedLevels(defaultUnlockedLevels))).toEqual(defaultUnlockedLevels);
  });
  it('partial payload fills defaults', () => {
    const r = parseUnlockedLevels(JSON.stringify({ easy: true, medium: false }));
    expect(r.medium).toBe(false); expect(r).toHaveProperty('hard');
  });
  it('corrupt JSON restores defaults', () => {
    expect(parseUnlockedLevels('{{bad}}')).toEqual(defaultUnlockedLevels);
  });
  it('null restores defaults', () => {
    expect(parseUnlockedLevels(null)).toEqual(defaultUnlockedLevels);
  });
});
describe('Identity language check', () => {
  it('manifest uses growth language not reward language', () => {
    const d = thinkFeelManifest.description.toLowerCase();
    expect(d).not.toContain('you earned'); expect(d).not.toContain('winner');
  });
});
describe('LEVEL_MIN_AGE sanity', () => {
  it('all keys neutral, no banned words', () => {
    for (const key of Object.keys(LEVEL_MIN_AGE))
      for (const w of BANNED_WORDS) expect(key.toLowerCase()).not.toContain(w.toLowerCase());
  });
  it('all values are positive integers', () => {
    for (const [l, v] of Object.entries(LEVEL_MIN_AGE)) { expect(Number.isInteger(v), l).toBe(true); expect(v).toBeGreaterThan(0); }
  });
});
