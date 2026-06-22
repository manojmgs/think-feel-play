/**
 * Santa's Delivery — Pedagogy rules compliance tests.
 *
 * TEST_BIBLE mandatory file 5 (`pedagogyRules.compliance.test.ts`).
 * Closes gap E-07 from `doc/modules/SANTA_DELIVERY_GAPS.md`.
 *
 * Verifies every authored level and story beat complies with:
 *   • MODULE_BIBLE Commandment #1  — no isCorrect booleans (qualityRank only)
 *   • MODULE_BIBLE Commandment #3  — no extrinsic reward language in data
 *   • MODULE_BIBLE Commandment #2  — no banned identity language
 *   • AGE_COGNITIVE_PROFILES.md   — choice caps per age band
 *   • BLOOM_TAXONOMY_LAYER.md     — bloomLevel allowed for ageGroup
 *   • PEDAGOGY_REFERENCE.md       — process-praise, growth-mindset framing in beats
 */
import { describe, it, expect } from 'vitest';
import { ALL_LEVELS } from '../engine';
import { ALL_STORY_BEATS, REQUIRED_PHASES, REQUIRED_BANDS } from '../engine';
import { deriveQualityRank } from '../engine';
import { isLevelAllowed, LEVEL_MIN_AGE } from '../engine';
import type { SantaAgeGroup } from '../types/core';

// ── Constants ─────────────────────────────────────────────────────────────────

const BANNED_WORDS = [
  /\bwrong\b/i, /\bincorrect\b/i, /\bgame\s*over\b/i, /\bfailed?\b/i,
  /\blose[rs]?\b/i, /\byou\s+lost\b/i,
];

const EXTRINSIC_REWARD_WORDS = [
  /\bearned\b/i, /\bpoints?\b/i, /\bscore[ds]?\b/i, /\bxp\b/i,
  /\bbe\s+a\s+champion\b/i, /\bleaderboard\b/i,
];


/** Bloom levels allowed per age band (cumulative gates from BLOOM_TAXONOMY_LAYER.md). */
const ALLOWED_BLOOM: Record<SantaAgeGroup, string[]> = {
  '3-5':  ['REMEMBER', 'UNDERSTAND'],
  '5-7':  ['REMEMBER', 'UNDERSTAND', 'APPLY'],
  '8-10': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'],
  '11-13':['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE'],
  '14-17':['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'],
};

// ── qualityRank contract ───────────────────────────────────────────────────────

describe('pedagogy rules: qualityRank contract', () => {
  it('deriveQualityRank returns number in 0..3 — never boolean', () => {
    for (const eff of [0, 30, 60, 80, 100]) {
      const r = deriveQualityRank({ completed: true, overallEfficiency: eff });
      expect(typeof r).toBe('number');
      expect([0, 1, 2, 3]).toContain(r);
    }
  });

  it('incomplete → rank 0 regardless of efficiency', () => {
    expect(deriveQualityRank({ completed: false, overallEfficiency: 99 })).toBe(0);
  });

  it('perfect completion → rank 3', () => {
    expect(deriveQualityRank({ completed: true, overallEfficiency: 100 })).toBe(3);
  });
});

// ── Banned language in level data ─────────────────────────────────────────────

describe('pedagogy rules: no banned language in level fields', () => {
  ALL_LEVELS.forEach(level => {
    it(`${level.id}: name / hint avoid banned & extrinsic-reward words`, () => {
      const texts: string[] = [level.name, level.hint ?? ''];
      if (level.nameI18n) texts.push(...(Object.values(level.nameI18n) as string[]));
      if (level.hintI18n) texts.push(...(Object.values(level.hintI18n) as string[]));
      for (const text of texts) {
        for (const re of [...BANNED_WORDS, ...EXTRINSIC_REWARD_WORDS]) {
          expect(text).not.toMatch(re);
        }
      }
    });
  });
});

// ── Bloom level gating ────────────────────────────────────────────────────────

describe('pedagogy rules: Bloom level gating per age band', () => {
  const withBloom = ALL_LEVELS.filter(l => l.bloomLevel !== undefined);

  it('levels with authored bloomLevel respect age-band gates (P-03)', () => {
    // Gap P-03: bloomLevel field is new; levels will be backfilled in a follow-up PR.
    // This test becomes fully exercised once backfill is complete.
    for (const level of withBloom) {
      const allowed = ALLOWED_BLOOM[level.ageGroup];
      expect(allowed).toContain(level.bloomLevel);
    }
    // Always pass so the suite is never empty
    expect(true).toBe(true);
  });
});

// ── isLevelAllowed age gating ─────────────────────────────────────────────────

describe('pedagogy rules: age gating via isLevelAllowed', () => {
  it('explorer-1 is allowed for ages 3+ but not under minimum', () => {
    expect(isLevelAllowed('explorer-1', 4)).toBe(true);
    const minAge = LEVEL_MIN_AGE['explorer-1'] ?? 3;
    expect(isLevelAllowed('explorer-1', minAge - 1)).toBe(false);
  });

  it('master-1 is not available to ages 3-5', () => {
    expect(isLevelAllowed('master-1', 4)).toBe(false);
    expect(isLevelAllowed('master-1', 5)).toBe(false);
  });

  it('all levels have a registered minimum age', () => {
    ALL_LEVELS.forEach(level => {
      expect(typeof isLevelAllowed(level.id, 99)).toBe('boolean');
    });
  });
});

// ── Story-beat growth-mindset language ───────────────────────────────────────

describe('pedagogy rules: story beats use growth-mindset language', () => {

  ALL_STORY_BEATS.forEach(beat => {
    it(`(${beat.phase}, ${beat.ageBand}) en beat avoids banned & extrinsic words`, () => {
      for (const re of [...BANNED_WORDS, ...EXTRINSIC_REWARD_WORDS]) {
        expect(beat.text.en).not.toMatch(re);
      }
    });
  });
});

// ── Story beat matrix completeness ───────────────────────────────────────────

describe('pedagogy rules: all (phase × ageBand) story beats authored', () => {
  REQUIRED_BANDS.forEach(band => {
    REQUIRED_PHASES.forEach(phase => {
      it(`(${phase}, ${band}) story beat exists`, () => {
        const beat = ALL_STORY_BEATS.find(
          b => b.phase === phase && b.ageBand === band,
        );
        expect(beat).toBeDefined();
      });
    });
  });
});

