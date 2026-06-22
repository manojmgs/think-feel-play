/**
 * Focus Arena — Content compliance (banned words + en/hi/es).
 *
 * Coverage assertion: >= 2 complete sets per sub-skill (April 2026 floor).
 * Target: >= 6 per sub-skill per eligible age band (full Golden Rule).
 */
import { describe, expect, it } from 'vitest';
import { allExecChallenges, getSubSkillCoverageAudit } from '../data';
import { SUBSKILL_COVERAGE_REQUIREMENT } from '../engine/gating';
import { getCompleteSets, getSetCoverageAudit, QUESTION_SET_DEFINITIONS } from '../data/sets';

const BANNED = ['wrong', 'incorrect', 'game over', 'fail', 'stupid'];
const MIN_COMPLETE_SETS_PER_SUBSKILL = 2;

// ─── Localization ─────────────────────────────────────────────────────────────
describe('Localization', () => {
  it.each(allExecChallenges)('challenge $id has en + hi + es', (c) => {
    expect(c.prompt.en.length).toBeGreaterThan(0);
    expect((c.prompt.hi ?? '').length).toBeGreaterThan(0);
    expect((c.prompt.es ?? '').length).toBeGreaterThan(0);
  });
});

// ─── Banned words ─────────────────────────────────────────────────────────────
describe('Banned words', () => {
  it.each(allExecChallenges)('challenge $id is child-safe', (c) => {
    const corpus = `${c.prompt.en} ${c.prompt.hi ?? ''} ${c.prompt.es ?? ''}`.toLowerCase();
    for (const w of BANNED) expect(corpus.includes(w)).toBe(false);
  });
});

// ─── Coverage: >= 2 per sub-skill ─────────────────────────────────────────────
describe(`Coverage audit — >= ${MIN_COMPLETE_SETS_PER_SUBSKILL} per sub-skill`, () => {
  it('every required sub-skill has >= 2 challenges authored', () => {
    const audit = getSubSkillCoverageAudit();
    for (const ss of Object.keys(SUBSKILL_COVERAGE_REQUIREMENT)) {
      const total = Object.values(audit[ss] ?? {}).reduce((a, b) => a + b, 0);
      expect(total, `${ss} has < ${MIN_COMPLETE_SETS_PER_SUBSKILL} challenges`).toBeGreaterThanOrEqual(MIN_COMPLETE_SETS_PER_SUBSKILL);
    }
  });
});

// ─── Set registry: 2 complete sets per sub-skill ─────────────────────────────
describe('Set registry — each sub-skill has >= 2 registered complete sets', () => {
  it('QUESTION_SET_DEFINITIONS is non-empty', () => {
    expect(QUESTION_SET_DEFINITIONS.length).toBeGreaterThan(0);
  });

  it('getCompleteSets() returns only sets with 5 challenges', () => {
    for (const set of getCompleteSets()) {
      expect(set.questionIds.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('every sub-skill has >= 2 complete registered sets', () => {
    const audit = getSetCoverageAudit();
    for (const ss of Object.keys(SUBSKILL_COVERAGE_REQUIREMENT)) {
      const total = Object.values(audit[ss] ?? {}).reduce((a, b) => a + b, 0);
      expect(total, `${ss} has < ${MIN_COMPLETE_SETS_PER_SUBSKILL} registered sets`).toBeGreaterThanOrEqual(MIN_COMPLETE_SETS_PER_SUBSKILL);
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

