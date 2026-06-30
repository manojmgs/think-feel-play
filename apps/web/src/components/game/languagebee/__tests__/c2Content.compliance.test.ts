// @languagebee-mode
/**
 * LanguageBee — C2 Word Bank Content & Localization Compliance (P0)
 *
 * Companion to content.compliance.test.ts (which covers A1/A2). This guards the
 * C2 mastery word bank (set `c2-set-01`).
 *
 * DESIGN — single source of truth (DRY / OCP):
 *   Nothing in this file hardcodes a language list, age band, or topic list.
 *   Everything is DERIVED from canonical registries so that adding a target
 *   language, a band, or a C2 topic is picked up here automatically:
 *     • languages → TARGET_LANGUAGE_CODES + availableLevels  (which langs offer C2)
 *     • topics    → WORD_TOPICS_BY_CEFR.C2
 *     • gating    → AGE_BAND_CEFR_ACCESS                      (which bands reach C2)
 */

import { describe, it, expect } from 'vitest';
import { isLocalizationComplete } from '../../../../../../../packages/shared/src/types/localizedString';
import { C2_WORDS, getC2WordsForSession, getWordsByTarget } from '../data/words/index';
import {
  TARGET_LANGUAGE_CODES,
  languageOffersLevel,
  WORD_TOPICS_BY_CEFR,
  AGE_BAND_CEFR_ACCESS,
} from '../types/languageBeeLanguage';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';

// ── Derived expectations (single source of truth) ────────────────────────────

const LEVEL = 'C2' as const;
const SET_ID = 'c2-set-01';
const C2_BALANCE_TOLERANCE = 2;

/** Languages that ADVERTISE C2 content — these MUST have C2 words. */
const C2_LANGUAGES: TargetLanguage[] = TARGET_LANGUAGE_CODES.filter(code =>
  languageOffersLevel(code, LEVEL),
);

/** Canonical C2 topic taxonomy. */
const C2_TOPICS = WORD_TOPICS_BY_CEFR[LEVEL];

/** Age bands, partitioned by whether they can reach C2 (per access policy). */
const ALL_BANDS = Object.keys(AGE_BAND_CEFR_ACCESS);
const C2_BANDS = ALL_BANDS.filter(band => AGE_BAND_CEFR_ACCESS[band].includes(LEVEL));
const NON_C2_BANDS = ALL_BANDS.filter(band => !AGE_BAND_CEFR_ACCESS[band].includes(LEVEL));

/** `${baseId}-${lang}` → `${baseId}`. Language-agnostic concept grouping. */
function conceptIdOf(id: string): string {
  const i = id.lastIndexOf('-');
  return i === -1 ? id : id.slice(0, i);
}

function countFor(language: TargetLanguage): number {
  return C2_WORDS.filter(w => w.language === language).length;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Source-of-truth coverage — every advertised C2 language has content
// ─────────────────────────────────────────────────────────────────────────────

describe('C2 source-of-truth coverage', () => {
  it('there is at least one language advertising C2 (sanity)', () => {
    expect(C2_LANGUAGES.length).toBeGreaterThan(0);
  });

  it('every language that advertises C2 has C2 word entries', () => {
    for (const language of C2_LANGUAGES) {
      expect(countFor(language), `No C2 words for advertised language "${language}"`).toBeGreaterThan(0);
    }
  });

  it('C2 entry counts are balanced across advertised languages (±2)', () => {
    const counts = C2_LANGUAGES.map(countFor);
    const spread = Math.max(...counts) - Math.min(...counts);
    expect(spread, `Unbalanced C2 counts: ${C2_LANGUAGES.map((l, i) => `${l}=${counts[i]}`).join(' ')}`)
      .toBeLessThanOrEqual(C2_BALANCE_TOLERANCE);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Concept integrity — one entry per advertised language, unique IDs
// ─────────────────────────────────────────────────────────────────────────────

describe('C2 concept integrity', () => {
  it('every C2 concept covers exactly the advertised C2 languages', () => {
    const expected = [...C2_LANGUAGES].sort().join(',');
    const byConcept = new Map<string, Set<TargetLanguage>>();
    for (const word of C2_WORDS) {
      const id = conceptIdOf(word.id);
      const langs = byConcept.get(id) ?? new Set<TargetLanguage>();
      langs.add(word.language);
      byConcept.set(id, langs);
    }
    for (const [id, langs] of byConcept) {
      expect([...langs].sort().join(','), `Concept "${id}" language coverage`).toBe(expected);
    }
  });

  it('all C2 word IDs are globally unique', () => {
    const ids = C2_WORDS.map(w => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. Tagging & set partitioning
// ─────────────────────────────────────────────────────────────────────────────

describe('C2 tagging & set partitioning', () => {
  it('every C2 word is tagged cefrLevel "C2"', () => {
    for (const word of C2_WORDS) {
      expect(word.cefrLevel, `Word "${word.id}" not tagged C2`).toBe(LEVEL);
    }
  });

  it('every C2 word belongs to set "c2-set-01"', () => {
    for (const word of C2_WORDS) {
      expect(word.setId, `Word "${word.id}" missing/incorrect setId`).toBe(SET_ID);
    }
  });

  it('every C2 word topic belongs to the canonical C2 taxonomy', () => {
    for (const word of C2_WORDS) {
      expect(C2_TOPICS.includes(word.topic), `Word "${word.id}" topic "${word.topic}" not in C2 taxonomy`).toBe(true);
    }
  });

  it('every C2 word is gated to the 14-18 band only', () => {
    for (const word of C2_WORDS) {
      expect(word.ageBands, `Word "${word.id}" wrong ageBands`).toEqual(['14-18']);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. Localization compliance (MODULE_BIBLE §13.2 + concept4 fr contract)
// ─────────────────────────────────────────────────────────────────────────────

describe('C2 localization compliance', () => {
  it('every C2 word definition is locale-complete (en + hi + es)', () => {
    for (const word of C2_WORDS) {
      expect(isLocalizationComplete(word.definition), `Word "${word.id}" missing required locale`).toBe(true);
    }
  });

  it('every C2 word definition has a non-empty fr locale (concept4 contract)', () => {
    for (const word of C2_WORDS) {
      const fr = (word.definition as Record<string, string>).fr;
      expect(fr?.trim().length, `Word "${word.id}" missing fr definition`).toBeGreaterThan(0);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. Age gating (runtime — Formal Operations stage only)
// ─────────────────────────────────────────────────────────────────────────────

describe('C2 age gating', () => {
  it('getC2WordsForSession returns words for every advertised C2 language at a C2 band', () => {
    for (const band of C2_BANDS) {
      for (const language of C2_LANGUAGES) {
        expect(getC2WordsForSession(language, band).length, `No C2 ${language} words for band "${band}"`)
          .toBeGreaterThan(0);
      }
    }
  });

  it('getC2WordsForSession returns nothing for bands below C2 access', () => {
    for (const band of NON_C2_BANDS) {
      for (const language of C2_LANGUAGES) {
        expect(getC2WordsForSession(language, band), `C2 leaked to band "${band}"`).toHaveLength(0);
      }
    }
  });

  it('getWordsByTarget surfaces C2 only for bands at the C2 ceiling', () => {
    for (const language of C2_LANGUAGES) {
      for (const band of C2_BANDS) {
        expect(getWordsByTarget(language, LEVEL, band).length, `C2 ${language} missing for "${band}"`)
          .toBeGreaterThan(0);
      }
      for (const band of NON_C2_BANDS) {
        expect(getWordsByTarget(language, LEVEL, band), `C2 ${language} leaked to "${band}"`).toHaveLength(0);
      }
    }
  });
});
