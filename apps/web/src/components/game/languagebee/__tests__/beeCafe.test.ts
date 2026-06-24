// @languagebee-mode
import { describe, it, expect } from 'vitest';
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import {
  type BeeCafeScenario,
  BEE_CAFE_BLOOM,
  BEE_CAFE_CHOICES_BY_BAND,
  WARMTH_TO_QUALITY_RANK,
  isBeeCafeAvailable,
  cappedChoices,
  startScenario,
  currentBeat,
  chooseOption,
  isComplete,
  toSrSignals,
} from '../engine/beeCafe';

/** Minimal two-beat café scene; each beat offers all three warmths. */
function scene(): BeeCafeScenario {
  const beat = (n: number) => ({
    id: `beat-${n}`,
    prompt: `Bee reaches moment ${n}. What does Bee say?`,
    choices: [
      { id: `b${n}-warm`, conceptId: `phrase-${n}-a`, phrase: `warm phrase ${n}`, warmth: 'warm' as const },
      { id: `b${n}-neutral`, conceptId: `phrase-${n}-b`, phrase: `neutral phrase ${n}`, warmth: 'neutral' as const },
      { id: `b${n}-shy`, conceptId: `phrase-${n}-c`, phrase: `shy phrase ${n}`, warmth: 'shy' as const },
      { id: `b${n}-extra`, conceptId: `phrase-${n}-d`, phrase: `extra phrase ${n}`, warmth: 'warm' as const },
    ],
    consequenceByWarmth: {
      warm: { warmth: 'warm' as const, reaction: `Bee beams (react warm ${n}).` },
      neutral: { warmth: 'neutral' as const, reaction: `Bee nods (react neutral ${n}).` },
      shy: { warmth: 'shy' as const, reaction: `Bee smiles gently (react shy ${n}).` },
    },
  });
  return { id: 'cafe-order', theme: 'order', targetLanguage: 'es', minCefr: 'A1', beats: [beat(1), beat(2)] };
}

describe('Bee Café — availability & Bloom gate (AC2 / §15)', () => {
  it('trains APPLY', () => {
    expect(BEE_CAFE_BLOOM).toBe('APPLY');
  });

  it('is not served to the 3–5 band (APPLY floor), but is from 5–7 up', () => {
    expect(isBeeCafeAvailable('3-5')).toBe(false);
    (['5-7', '8-10', '11-13', '14-17'] as AgeBand[]).forEach((band) =>
      expect(isBeeCafeAvailable(band)).toBe(true),
    );
  });
});

describe('Bee Café — working-memory choice cap (AC2.3 / §17)', () => {
  it('caps on-screen choices to the band ceiling', () => {
    const choices = scene().beats[0].choices;
    (Object.keys(BEE_CAFE_CHOICES_BY_BAND) as AgeBand[]).forEach((band) => {
      expect(cappedChoices(choices, band)).toHaveLength(
        Math.min(choices.length, BEE_CAFE_CHOICES_BY_BAND[band]),
      );
    });
  });

  it('currentBeat returns choices already capped for the band', () => {
    const state = startScenario(scene(), '5-7');
    expect(currentBeat(state)?.choices).toHaveLength(BEE_CAFE_CHOICES_BY_BAND['5-7']);
  });
});

describe('Bee Café — no dead-ends, kind consequences (AC2.1 / AC2.2)', () => {
  it('every warmth advances with an in-fiction reaction', () => {
    (['warm', 'neutral', 'shy'] as const).forEach((warmth) => {
      const state = startScenario(scene(), '8-10');
      const result = chooseOption(state, `b1-${warmth}`);
      expect(result.consequence.warmth).toBe(warmth);
      expect(result.consequence.reaction).toContain('react');
      expect(result.state.beatIndex).toBe(1);
      expect(result.done).toBe(false);
    });
  });

  it('a shy choice still advances — it is never a failure', () => {
    const result = chooseOption(startScenario(scene(), '8-10'), 'b1-shy');
    expect(result.state.transcript).toHaveLength(1);
    expect(result.done).toBe(false);
  });

  it('playing every beat completes the scene without a dead-end', () => {
    let state = startScenario(scene(), '8-10');
    state = chooseOption(state, 'b1-warm').state;
    const last = chooseOption(state, 'b2-shy');
    expect(last.done).toBe(true);
    expect(isComplete(last.state)).toBe(true);
    expect(currentBeat(last.state)).toBeNull();
  });
});

describe('Bee Café — SRS feed (AC2.5)', () => {
  it('maps warmth → qualityRank (warm best, shy never the worst rank)', () => {
    expect(WARMTH_TO_QUALITY_RANK).toEqual({ warm: 0, neutral: 1, shy: 2 });
  });

  it('emits one spacing signal per practised concept', () => {
    let state = startScenario(scene(), '11-13');
    state = chooseOption(state, 'b1-warm').state;
    state = chooseOption(state, 'b2-neutral').state;
    expect(toSrSignals(state)).toEqual([
      { conceptId: 'phrase-1-a', qualityRank: 0 },
      { conceptId: 'phrase-2-b', qualityRank: 1 },
    ]);
  });
});

describe('Bee Café — guard rails', () => {
  it('throws on an unknown choice id', () => {
    expect(() => chooseOption(startScenario(scene(), '8-10'), 'nope')).toThrow(/unknown choice/);
  });

  it('throws when playing past the end of the scene', () => {
    let state = startScenario(scene(), '8-10');
    state = chooseOption(state, 'b1-warm').state;
    state = chooseOption(state, 'b2-warm').state;
    expect(() => chooseOption(state, 'b3-warm')).toThrow(/already complete/);
  });
});
