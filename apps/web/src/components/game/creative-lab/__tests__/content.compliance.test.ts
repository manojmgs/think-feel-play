/**
 * Creative Lab — Content Compliance (Rule 3: banned words, Rule 6: en+hi+es).
 *
 * Coverage assertion: >= 2 complete sets per sub-skill (April 2026 floor).
 * Target: >= 6 sets per sub-skill per eligible age band (full Golden Rule).
 */
import { describe, expect, it } from 'vitest';
import { allCreativeQuestions, getSubSkillCoverageAudit } from '../data';
import { SUBSKILL_COVERAGE_REQUIREMENT } from '../engine/gating';
import { getCompleteSets, getSetCoverageAudit, QUESTION_SET_DEFINITIONS } from '../data/sets';

const BANNED_WORDS = ['wrong', 'incorrect', 'game over', 'try again', 'fail', 'stupid', 'bad job'];
const MIN_COMPLETE_SETS_PER_SUBSKILL = 2;

// ─── Localization ─────────────────────────────────────────────────────────────
describe('Localization — en + hi + es required', () => {
  it.each(allCreativeQuestions)('prompt $id has en, hi, es', (q) => {
    expect(typeof q.prompt.en).toBe('string');
    expect(q.prompt.en.length).toBeGreaterThan(0);
    expect(typeof q.prompt.hi).toBe('string');
    expect((q.prompt.hi ?? '').length).toBeGreaterThan(0);
    expect(typeof q.prompt.es).toBe('string');
    expect((q.prompt.es ?? '').length).toBeGreaterThan(0);
  });
});

// ─── Banned words ─────────────────────────────────────────────────────────────
describe('Banned words — child-safe language', () => {
  it.each(allCreativeQuestions)('prompt $id contains no banned words (en/hi/es)', (q) => {
    const corpus = `${q.prompt.en} ${q.prompt.hi ?? ''} ${q.prompt.es ?? ''}`.toLowerCase();
    for (const word of BANNED_WORDS) {
      expect(corpus.includes(word)).toBe(false);
    }
  });
});

// ─── Coverage: >= 2 complete sets per sub-skill ────────────────────────────────
describe(`Coverage audit — >= ${MIN_COMPLETE_SETS_PER_SUBSKILL} complete sets per sub-skill`, () => {
  it('every authored sub-skill has >= 2 complete sets total', () => {
    const audit = getSubSkillCoverageAudit();
    for (const subSkill of Object.keys(SUBSKILL_COVERAGE_REQUIREMENT)) {
      const total = Object.values(audit[subSkill] ?? {}).reduce((a, b) => a + b, 0);
      expect(total, `${subSkill} has < ${MIN_COMPLETE_SETS_PER_SUBSKILL} questions authored`).toBeGreaterThanOrEqual(MIN_COMPLETE_SETS_PER_SUBSKILL);
    }
  });
});

// ─── Set registry: 2 complete sets per sub-skill ─────────────────────────────
describe('Set registry — each sub-skill has >= 2 registered complete sets', () => {
  it('QUESTION_SET_DEFINITIONS is non-empty', () => {
    expect(QUESTION_SET_DEFINITIONS.length).toBeGreaterThan(0);
  });

  it('getCompleteSets() returns only sets with 5 questions', () => {
    const complete = getCompleteSets();
    for (const set of complete) {
      expect(set.questionIds.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('every sub-skill has >= 2 complete registered sets', () => {
    const audit = getSetCoverageAudit();
    for (const subSkill of Object.keys(SUBSKILL_COVERAGE_REQUIREMENT)) {
      const total = Object.values(audit[subSkill] ?? {}).reduce((a, b) => a + b, 0);
      expect(total, `${subSkill} has < ${MIN_COMPLETE_SETS_PER_SUBSKILL} registered complete sets`).toBeGreaterThanOrEqual(MIN_COMPLETE_SETS_PER_SUBSKILL);
    }
  });
});

// ─── Set integrity ────────────────────────────────────────────────────────────
describe('Set registry integrity', () => {
  it('all registered set IDs are unique', () => {
    const ids = QUESTION_SET_DEFINITIONS.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all sets have a theme and cognitiveObjective', () => {
    for (const set of QUESTION_SET_DEFINITIONS) {
      expect(set.theme, `${set.id} missing theme`).toBeTruthy();
      expect(set.cognitiveObjective, `${set.id} missing cognitiveObjective`).toBeTruthy();
    }
  });
});

