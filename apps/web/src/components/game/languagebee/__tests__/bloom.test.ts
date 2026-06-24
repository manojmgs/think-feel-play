// @languagebee-mode
/**
 * LanguageBee — Bloom mapping & age-gate unit tests.
 *
 * Guards the vertical depth axis (doc/BLOOM_TAXONOMY_LAYER.md). Ensures every
 * game format is mapped, the age-gate enforces the hard rule (no depth above the
 * band cap), and that the module's SR formats never exceed their band's Bloom.
 */
import { describe, it, expect } from 'vitest';
import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import { isBloomAllowedForAge } from '@pequemente/shared/types/bloom';
import {
  GAME_TYPE_TO_BLOOM,
  bloomForGameType,
  isLanguageGameAllowedForAge,
  allowedGameTypesForAge,
  compareGameBloomDepth,
} from '../engine/bloom';
import { SR_FORMATS_BY_AGE_BAND } from '../types/spacedRepetition';

const ALL_GAME_TYPES: LanguageGameType[] = [
  'flashcard',
  'meaning-to-word',
  'sentence-to-word',
  'sentence-builder',
  'emotion-matching',
  'mixed-practice',
  'timed-practice',
  'rewrite-tone',
  'argument-debate',
  'pronunciation',
  'bee-cafe',
];

const ALL_BANDS: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

describe('GAME_TYPE_TO_BLOOM', () => {
  it('maps every LanguageGameType to a Bloom level', () => {
    for (const gameType of ALL_GAME_TYPES) {
      expect(GAME_TYPE_TO_BLOOM[gameType]).toBeDefined();
    }
    expect(Object.keys(GAME_TYPE_TO_BLOOM).sort()).toEqual([...ALL_GAME_TYPES].sort());
  });

  it('bloomForGameType returns the canonical level', () => {
    expect(bloomForGameType('flashcard')).toBe('REMEMBER');
    expect(bloomForGameType('pronunciation')).toBe('REMEMBER');
    expect(bloomForGameType('meaning-to-word')).toBe('UNDERSTAND');
    expect(bloomForGameType('emotion-matching')).toBe('UNDERSTAND');
    expect(bloomForGameType('sentence-to-word')).toBe('APPLY');
    expect(bloomForGameType('rewrite-tone')).toBe('EVALUATE');
    expect(bloomForGameType('argument-debate')).toBe('EVALUATE');
  });
});

describe('isLanguageGameAllowedForAge (HARD age-Bloom gate)', () => {
  it('never serves an APPLY game to a 3-5 child', () => {
    expect(isLanguageGameAllowedForAge('sentence-to-word', '3-5')).toBe(false);
    expect(isLanguageGameAllowedForAge('timed-practice', '3-5')).toBe(false);
  });

  it('allows REMEMBER/UNDERSTAND games for every band', () => {
    for (const band of ALL_BANDS) {
      expect(isLanguageGameAllowedForAge('flashcard', band)).toBe(true);
      expect(isLanguageGameAllowedForAge('meaning-to-word', band)).toBe(true);
    }
  });

  it('serves APPLY games from 5-7 upward', () => {
    expect(isLanguageGameAllowedForAge('sentence-to-word', '5-7')).toBe(true);
    expect(isLanguageGameAllowedForAge('sentence-to-word', '8-10')).toBe(true);
  });

  it('serves EVALUATE games only from 11-13 upward', () => {
    expect(isLanguageGameAllowedForAge('rewrite-tone', '8-10')).toBe(false);
    expect(isLanguageGameAllowedForAge('argument-debate', '8-10')).toBe(false);
    expect(isLanguageGameAllowedForAge('rewrite-tone', '11-13')).toBe(true);
    expect(isLanguageGameAllowedForAge('argument-debate', '14-17')).toBe(true);
  });

  it('mirrors the shared gate exactly for every (game, band) pair', () => {
    for (const band of ALL_BANDS) {
      for (const gameType of ALL_GAME_TYPES) {
        expect(isLanguageGameAllowedForAge(gameType, band)).toBe(
          isBloomAllowedForAge(GAME_TYPE_TO_BLOOM[gameType], band),
        );
      }
    }
  });
});

describe('allowedGameTypesForAge', () => {
  it('grows monotonically with age (younger ⊆ older)', () => {
    for (let i = 1; i < ALL_BANDS.length; i++) {
      const younger = new Set(allowedGameTypesForAge(ALL_BANDS[i - 1]));
      const older = allowedGameTypesForAge(ALL_BANDS[i]);
      for (const g of younger) {
        expect(older).toContain(g);
      }
    }
  });

  it('excludes APPLY+ games for 3-5', () => {
    const set = allowedGameTypesForAge('3-5');
    expect(set).not.toContain('sentence-to-word');
    expect(set).not.toContain('rewrite-tone');
    expect(set).toContain('flashcard');
    expect(set).toContain('pronunciation');
  });
});

describe('compareGameBloomDepth', () => {
  it('orders shallow → deep', () => {
    expect(compareGameBloomDepth('flashcard', 'sentence-to-word')).toBeLessThan(0);
    expect(compareGameBloomDepth('argument-debate', 'flashcard')).toBeGreaterThan(0);
    expect(compareGameBloomDepth('flashcard', 'pronunciation')).toBe(0);
  });
});

describe('SR formats stay within their band Bloom cap (drift guard)', () => {
  it('every SR format is age-Bloom eligible for its band', () => {
    for (const band of ALL_BANDS) {
      const formats = SR_FORMATS_BY_AGE_BAND[band];
      for (const format of formats) {
        expect(isLanguageGameAllowedForAge(format as LanguageGameType, band)).toBe(true);
      }
    }
  });
});
