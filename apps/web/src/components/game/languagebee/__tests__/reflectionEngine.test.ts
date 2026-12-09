// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  resolveReflectionMode,
  shouldAutoPlayReflectionTts,
  shouldReflect,
  resolveReflectionContent,
  REFLECTION_CADENCE,
} from '../engine/reflection';
import type { AgeBand } from '@pequemente/shared/types/languagebee';

const ALL_BANDS: AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];

describe('resolveReflectionMode (OS invariant: age → modality)', () => {
  it('maps each age band to its developmentally-correct modality', () => {
    expect(resolveReflectionMode('3-5')).toBe('confidence');
    expect(resolveReflectionMode('6-7')).toBe('know-guess');
    expect(resolveReflectionMode('8-10')).toBe('strategy');
    expect(resolveReflectionMode('11-13')).toBe('text');
    expect(resolveReflectionMode('14-18')).toBe('text');
  });

  it('resolves a defined mode for every age band', () => {
    for (const band of ALL_BANDS) {
      expect(resolveReflectionMode(band)).toBeDefined();
    }
  });
});

describe('shouldAutoPlayReflectionTts (TTS by age)', () => {
  it('auto-plays for pre/early readers (3-7), tap-to-hear for 8+', () => {
    expect(shouldAutoPlayReflectionTts('3-5')).toBe(true);
    expect(shouldAutoPlayReflectionTts('6-7')).toBe(true);
    expect(shouldAutoPlayReflectionTts('8-10')).toBe(false);
    expect(shouldAutoPlayReflectionTts('11-13')).toBe(false);
    expect(shouldAutoPlayReflectionTts('14-18')).toBe(false);
  });
});

describe('shouldReflect (Option A trigger cadence)', () => {
  it('reflects every session for 3-7', () => {
    for (const band of ['3-5', '6-7'] as AgeBand[]) {
      for (let n = 1; n <= 5; n++) {
        expect(shouldReflect({ ageBand: band, completedSessionCount: n })).toBe(true);
      }
    }
  });

  it('reflects after the first session and then every other session for 8-10', () => {
    const r = (n: number) => shouldReflect({ ageBand: '8-10', completedSessionCount: n });
    expect([r(1), r(2), r(3), r(4), r(5), r(6), r(7)]).toEqual([
      true, false, true, false, true, false, true,
    ]);
  });

  it('reflects every 3rd session for 11-17', () => {
    for (const band of ['11-13', '14-18'] as AgeBand[]) {
      const r = (n: number) => shouldReflect({ ageBand: band, completedSessionCount: n });
      expect([r(1), r(2), r(3), r(6)]).toEqual([false, false, true, true]);
    }
  });

  it('never reflects for non-positive session counts', () => {
    expect(shouldReflect({ ageBand: '3-5', completedSessionCount: 0 })).toBe(false);
    expect(shouldReflect({ ageBand: '8-10', completedSessionCount: -1 })).toBe(false);
  });

  it('exposes a cadence for every age band', () => {
    for (const band of ALL_BANDS) {
      expect(REFLECTION_CADENCE[band]).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('resolveReflectionContent (localized, shame-free)', () => {
  it('returns tap options for non-text modes and none for text', () => {
    expect(resolveReflectionContent('confidence', 'en').options.length).toBeGreaterThan(0);
    expect(resolveReflectionContent('know-guess', 'en').options.length).toBeGreaterThan(0);
    expect(resolveReflectionContent('strategy', 'en').options.length).toBeGreaterThan(0);
    expect(resolveReflectionContent('text', 'en').options).toHaveLength(0);
  });

  it('provides a placeholder only for text mode', () => {
    expect(resolveReflectionContent('text', 'en').placeholder).toBeTruthy();
    expect(resolveReflectionContent('confidence', 'en').placeholder).toBeUndefined();
  });

  it('localizes copy across supported languages', () => {
    const en = resolveReflectionContent('know-guess', 'en');
    const es = resolveReflectionContent('know-guess', 'es');
    const hi = resolveReflectionContent('know-guess', 'hi');
    expect(en.title).not.toBe(es.title);
    expect(en.title).not.toBe(hi.title);
    expect(es.title.length).toBeGreaterThan(0);
    expect(hi.title.length).toBeGreaterThan(0);
  });

  it('never frames responses as right/wrong (shame-free)', () => {
    for (const mode of ['confidence', 'know-guess', 'strategy', 'text'] as const) {
      const c = resolveReflectionContent(mode, 'en');
      const blob = `${c.title} ${c.subtitle} ${c.celebrate}`.toLowerCase();
      expect(blob).not.toMatch(/\b(wrong|incorrect|correct answer|failed)\b/);
    }
  });
});
