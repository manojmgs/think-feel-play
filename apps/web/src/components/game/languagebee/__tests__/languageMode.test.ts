// @languagebee-mode
/**
 * LanguageBee — Language Mode & Support/Target Separation Tests
 *
 * Tests validate (TEST_BIBLE §3):
 * - switchSupportLanguage NEVER changes targetLanguage
 * - targetLanguage selection is explicit and stable
 * - compare/immersion modes are only available for age >= 8
 * - age 3-5: support is always visible (isSupportAlwaysVisible)
 * - data integrity: every A1 concept has en/es/fr/hi translations
 * - supportLanguage NEVER equals activeLanguage (data invariant)
 *
 * All 5 Piaget bands tested (TEST_BIBLE Rule 2):
 *   age 4  → '3-5'
 *   age 6  → '6-7'
 *   age 9  → '8-10'
 *   age 12 → '11-13'
 *   age 16 → '14-18'
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  defaultMultiLangState,
  loadMultiLangState,
  switchActiveLanguage,
  setSupportLanguage,
  type MultiLangProgressState,
} from '../domain/multiLangProgressRepository';
import {
  isLearningModeAllowed,
  isSupportAlwaysVisible,
} from '../types/languageBeeLanguage';
import { A1_WORDS } from '../data/words/a1Words';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { LearningMode } from '../types/languageBeeLanguage';

// ── Fake storage (no I/O) ─────────────────────────────────────────────────────

class FakeStorage {
  private data: Record<string, string> = {};
  getItem(key: string): string | null { return this.data[key] ?? null; }
  setItem(key: string, value: string): void { this.data[key] = value; }
}

const TEST_PROFILE = 'test-profile-001';

let storage: FakeStorage;
let state: MultiLangProgressState;

beforeEach(() => {
  storage = new FakeStorage();
  state = defaultMultiLangState(TEST_PROFILE, 'es');
});

// ─────────────────────────────────────────────────────────────────────────────
// 1. TARGET vs SUPPORT LANGUAGE SEPARATION
// ─────────────────────────────────────────────────────────────────────────────

describe('Target vs Support language separation', () => {
  it('default state has activeLanguage=es, supportLanguage=en', () => {
    expect(state.activeLanguage).toBe('es');
    expect(state.supportLanguage).toBe('en');
  });

  it('pilot support language stays opposite the selected target', () => {
    const langs: TargetLanguage[] = ['en', 'fr', 'hi'];
    for (const lang of langs) {
      const s = defaultMultiLangState(TEST_PROFILE, 'es');
      const next = setSupportLanguage(storage, s, lang);
      expect(next.supportLanguage).toBe('en');
      expect(next.activeLanguage).toBe('es');
    }
    expect(setSupportLanguage(storage, defaultMultiLangState(TEST_PROFILE, 'en'), 'en').supportLanguage).toBe('es');
  });

  it('switching pilot targets selects the opposite support language and persists it', () => {
    const english = switchActiveLanguage(storage, state, 'en');
    expect(english.activeLanguage).toBe('en');
    expect(english.supportLanguage).toBe('es');
    expect(loadMultiLangState(storage, TEST_PROFILE)?.supportLanguage).toBe('es');

    const spanish = switchActiveLanguage(storage, english, 'es');
    expect(spanish.activeLanguage).toBe('es');
    expect(spanish.supportLanguage).toBe('en');
  });

  it('setSupportLanguage NEVER allows supportLanguage === activeLanguage', () => {
    const next = setSupportLanguage(storage, defaultMultiLangState(TEST_PROFILE, 'fr'), 'fr');
    expect(next.supportLanguage).not.toBe('fr');
    expect(next.supportLanguage).toBe('en');
  });

  it('load normalizes an inconsistent pilot pair without rewriting legacy records', () => {
    const esState = defaultMultiLangState(TEST_PROFILE, 'es');
    storage.setItem('languagebee_lang_progress_v1:test-profile-001', JSON.stringify({
      ...esState,
      supportLanguage: 'es',
    }));
    expect(loadMultiLangState(storage, TEST_PROFILE)?.supportLanguage).toBe('en');
    expect(JSON.parse(storage.getItem('languagebee_lang_progress_v1:test-profile-001')!).supportLanguage).toBe('es');

    const legacy = defaultMultiLangState(TEST_PROFILE, 'fr');
    storage.setItem('languagebee_lang_progress_v1:test-profile-001', JSON.stringify(legacy));
    expect(loadMultiLangState(storage, TEST_PROFILE)).toEqual(legacy);
  });

  it('legacy French and Hindi records retain independently selected support languages', () => {
    const french = defaultMultiLangState(TEST_PROFILE, 'fr');
    const hindiSupport = setSupportLanguage(storage, french, 'hi');
    expect(hindiSupport.activeLanguage).toBe('fr');
    expect(hindiSupport.supportLanguage).toBe('hi');
    expect(loadMultiLangState(storage, TEST_PROFILE)).toEqual(hindiSupport);
  });

  it('switching legacy target preserves compatible stored support language', () => {
    const french = setSupportLanguage(storage, defaultMultiLangState(TEST_PROFILE, 'fr'), 'en');
    const next = switchActiveLanguage(storage, french, 'hi');
    expect(next.activeLanguage).toBe('hi');
    expect(next.supportLanguage).toBe('en');
  });

  it('state round-trips through JSON without losing supportLanguage', () => {
    state = setSupportLanguage(storage, defaultMultiLangState(TEST_PROFILE, 'fr'), 'hi');
    const serialized = JSON.stringify(state);
    const restored = JSON.parse(serialized) as MultiLangProgressState;
    expect(restored.supportLanguage).toBe('hi');
    expect(restored.activeLanguage).toBe('fr');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. LEARNING MODE GATING (TEST_BIBLE Rule 1)
// ─────────────────────────────────────────────────────────────────────────────

const AGE_BANDS = ['3-5', '6-7', '8-10', '11-13', '14-18'] as const;
const MODES: LearningMode[] = ['learning', 'compare', 'immersion'];

describe('LearningMode gating (MODULE_BIBLE §4 + AGE_COGNITIVE_PROFILES)', () => {
  it('"learning" mode is always allowed for ALL age bands', () => {
    AGE_BANDS.forEach(band => {
      expect(isLearningModeAllowed('learning', band), `learning should be allowed for ${band}`).toBe(true);
    });
  });

  it('"compare" mode is ONLY allowed for age >= 8', () => {
    expect(isLearningModeAllowed('compare', '3-5')).toBe(false);
    expect(isLearningModeAllowed('compare', '6-7')).toBe(false);
    expect(isLearningModeAllowed('compare', '8-10')).toBe(true);
    expect(isLearningModeAllowed('compare', '11-13')).toBe(true);
    expect(isLearningModeAllowed('compare', '14-18')).toBe(true);
  });

  it('"immersion" mode is ONLY allowed for age >= 8', () => {
    expect(isLearningModeAllowed('immersion', '3-5')).toBe(false);
    expect(isLearningModeAllowed('immersion', '6-7')).toBe(false);
    expect(isLearningModeAllowed('immersion', '8-10')).toBe(true);
    expect(isLearningModeAllowed('immersion', '11-13')).toBe(true);
    expect(isLearningModeAllowed('immersion', '14-18')).toBe(true);
  });

  it('age 3-5 must ALWAYS show support — isSupportAlwaysVisible', () => {
    expect(isSupportAlwaysVisible('3-5')).toBe(true);
    expect(isSupportAlwaysVisible('6-7')).toBe(false);
    expect(isSupportAlwaysVisible('8-10')).toBe(false);
    expect(isSupportAlwaysVisible('11-13')).toBe(false);
    expect(isSupportAlwaysVisible('14-18')).toBe(false);
  });

  // Gate boundary: minAge-1 = locked, minAge = allowed (TEST_BIBLE Rule 1)
  it('mode gate boundary: age 7 (5-7) cannot compare/immerse; age 8 (8-10) can', () => {
    MODES.forEach(mode => {
      if (mode === 'learning') return;
      expect(isLearningModeAllowed(mode, '6-7')).toBe(false);
      expect(isLearningModeAllowed(mode, '8-10')).toBe(true);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. DATA INTEGRITY — ALL 4 LANGUAGES IN EVERY A1 CONCEPT
// ─────────────────────────────────────────────────────────────────────────────

describe('A1 data integrity — all concepts have en/es/fr/hi', () => {
  const requiredLangs: TargetLanguage[] = ['en', 'es', 'fr', 'hi'];

  it('each A1 concept baseId has all 4 language variants', () => {
    // Extract base IDs (strip -en/-es/-fr/-hi suffix)
    const ids = A1_WORDS.map(w => w.id.replace(/-(?:en|es|fr|hi)$/, ''));
    const uniqueBaseIds = [...new Set(ids)];

    for (const baseId of uniqueBaseIds) {
      const variants = A1_WORDS.filter(w => w.id.startsWith(baseId + '-'));
      const langs = variants.map(v => v.language);
      requiredLangs.forEach(lang => {
        expect(langs, `Concept "${baseId}" missing "${lang}" variant`).toContain(lang);
      });
    }
  });

  it('every A1 word has a translations map with en entry', () => {
    for (const word of A1_WORDS) {
      expect(word.translations?.en?.word, `${word.id} missing translations.en.word`).toBeTruthy();
    }
  });

  it('every A1 word definition has en + hi + es + fr', () => {
    const required = ['en', 'hi', 'es', 'fr'];
    for (const word of A1_WORDS) {
      required.forEach(locale => {
        const val = (word.definition as Record<string, string>)[locale];
        expect(val, `${word.id} definition missing locale "${locale}"`).toBeTruthy();
        expect(val.trim().length, `${word.id} definition.${locale} is empty`).toBeGreaterThan(0);
      });
    }
  });

  it('all A1 word IDs are unique across all 4 languages', () => {
    const ids = A1_WORDS.map(w => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('A1 has at least 4 language variants per topic per concept (≥64 concepts × 4 = ≥256 entries)', () => {
    // Base: 8 topics × 8 concepts × 4 langs = 256. Use >= so new words don't break this guard.
    expect(A1_WORDS.length).toBeGreaterThanOrEqual(256);
    // Must be divisible by 4 (one entry per language per concept)
    expect(A1_WORDS.length % 4).toBe(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. SUPPORT LANGUAGE DISPLAY RULES (age-band gating)
// ─────────────────────────────────────────────────────────────────────────────

describe('Support language display contract (all 5 Piaget bands)', () => {
  const piaget = [
    { age: 4, band: '3-5' },
    { age: 6, band: '6-7' },
    { age: 9, band: '8-10' },
    { age: 12, band: '11-13' },
    { age: 16, band: '14-18' },
  ] as const;

  piaget.forEach(({ age, band }) => {
    it(`age ${age} (${band}): support visibility contract`, () => {
      const alwaysVisible = isSupportAlwaysVisible(band);
      const canImmerse = isLearningModeAllowed('immersion', band);
      const canCompare = isLearningModeAllowed('compare', band);

      if (band === '3-5') {
        expect(alwaysVisible).toBe(true);
        expect(canImmerse).toBe(false);
        expect(canCompare).toBe(false);
      } else if (band === '6-7') {
        expect(alwaysVisible).toBe(false);
        expect(canImmerse).toBe(false);
        expect(canCompare).toBe(false);
      } else {
        // 8+ — can choose immersion or compare; support not forced visible
        expect(alwaysVisible).toBe(false);
        expect(canImmerse).toBe(true);
        expect(canCompare).toBe(true);
      }
    });
  });
});

