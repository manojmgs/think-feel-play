/**
 * Story-beat compliance tests.
 *
 * Closes gap S-01 from `doc/modules/SANTA_DELIVERY_GAPS.md`:
 *   "Every (phase × ageBand) must have a fully localized beat (en+hi+es)
 *    so the StoryNarrator never falls back silently and ages 3-7 always
 *    receive an auto-played TTS line."
 *
 * @see MODULE_BIBLE.md §13.2 (LocalizedString completeness)
 * @see ARCHITECT.md Commandment #9 (Wow Moments)
 */
import { describe, it, expect } from 'vitest';
import {
  ALL_STORY_BEATS,
  REQUIRED_BANDS,
  REQUIRED_PHASES,
  getStoryBeat,
} from '../engine/storyBeats';
import { isLocalizationComplete } from '@pequemente/shared/types/localizedString';

const BANNED = [/\bwrong\b/i, /\bincorrect\b/i, /\bgame\s*over\b/i, /\bfailed?\b/i, /\blose[rs]?\b/i];

describe('story beats: full coverage matrix', () => {
  REQUIRED_BANDS.forEach((band) => {
    REQUIRED_PHASES.forEach((phase) => {
      it(`(${phase}, ${band}) is authored`, () => {
        const exact = ALL_STORY_BEATS.find(
          (b) => b.phase === phase && b.ageBand === band,
        );
        expect(exact).toBeDefined();
      });

      it(`(${phase}, ${band}) is localized in en + hi + es`, () => {
        const beat = ALL_STORY_BEATS.find(
          (b) => b.phase === phase && b.ageBand === band,
        )!;
        expect(isLocalizationComplete(beat.text)).toBe(true);
      });
    });
  });
});

describe('story beats: identity-language safety', () => {
  ALL_STORY_BEATS.forEach((beat) => {
    it(`(${beat.phase}, ${beat.ageBand}) avoids banned words`, () => {
      for (const lang of ['en', 'hi', 'es'] as const) {
        const text = beat.text[lang];
        for (const re of BANNED) {
          expect(text).not.toMatch(re);
        }
      }
    });
  });
});

describe('getStoryBeat resolver', () => {
  it('returns the exact match when present', () => {
    const b = getStoryBeat('success', '3-5');
    expect(b.phase).toBe('success');
    expect(b.ageBand).toBe('3-5');
  });

  it('returns 8-10 fallback for unknown phase/band combos', () => {
    // @ts-expect-error — intentionally invalid band to exercise fallback
    const b = getStoryBeat('success', 'made-up');
    expect(b.text.en.length).toBeGreaterThan(0);
  });
});

