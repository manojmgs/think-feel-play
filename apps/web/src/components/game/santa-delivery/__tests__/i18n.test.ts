/**
 * i18n + LocalizedString tests for Santa's Delivery.
 *
 * MODULE_BIBLE.md §13.2: ages 3-7 levels (TTS auto-play audience)
 * MUST have full LocalizedString coverage in en + hi + es. This test
 * is a hard gate.
 */
import { describe, it, expect } from 'vitest';
import { ALL_LEVELS } from '../engine/levels';
import { getLevelHint, getLevelName } from '../engine/i18n';
import { isLocalizationComplete } from '@pequemente/shared/types/localizedString';

const TTS_REQUIRED_BANDS = new Set(['3-5', '5-7']);

describe('LocalizedString coverage', () => {
  ALL_LEVELS
    .filter((l) => TTS_REQUIRED_BANDS.has(l.ageGroup))
    .forEach((level) => {
      it(`${level.id} (${level.ageGroup}) has en+hi+es nameI18n`, () => {
        expect(level.nameI18n).toBeDefined();
        expect(isLocalizationComplete(level.nameI18n!)).toBe(true);
      });

      it(`${level.id} (${level.ageGroup}) has en+hi+es hintI18n`, () => {
        expect(level.hintI18n).toBeDefined();
        expect(isLocalizationComplete(level.hintI18n!)).toBe(true);
      });
    });
});

describe('getLevelName / getLevelHint resolvers', () => {
  it('returns Hindi when language=hi and nameI18n is present', () => {
    const lvl = ALL_LEVELS.find((l) => l.id === 'explorer-1')!;
    expect(getLevelName(lvl, 'hi')).toBe(lvl.nameI18n!.hi);
  });

  it('returns Spanish hint when language=es', () => {
    const lvl = ALL_LEVELS.find((l) => l.id === 'planner-1')!;
    expect(getLevelHint(lvl, 'es')).toBe(lvl.hintI18n!.es);
  });

  it('falls back to plain English name when nameI18n missing', () => {
    // Older bands may still rely on the plain `name` field.
    const fallback = ALL_LEVELS.find((l) => l.nameI18n === undefined);
    if (!fallback) return; // all levels migrated — fine.
    expect(getLevelName(fallback, 'hi')).toBe(fallback.name);
  });

  it('returns empty string when no hint of any kind is authored', () => {
    const lvl = ALL_LEVELS[0];
    const synthetic = { ...lvl, hint: undefined, hintI18n: undefined };
    expect(getLevelHint(synthetic, 'en')).toBe('');
  });
});

