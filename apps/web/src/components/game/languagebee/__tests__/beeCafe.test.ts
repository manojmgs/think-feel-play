// @languagebee-mode
import { describe, it, expect } from 'vitest';
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import {
  type BeeCafeScenario,
  BEE_CAFE_BLOOM,
  BEE_CAFE_CHOICES_BY_BAND,
  BEE_CAFE_BEATS_BY_BAND,
  BEE_CAFE_RETRY_LIMIT,
  WARMTH_TO_QUALITY_RANK,
  isBeeCafeAvailable,
  cappedChoices,
  cappedBeats,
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
  return { id: 'cafe-order', context: 'cafe', targetLanguage: 'es', minCefr: 'A1', beats: [beat(1), beat(2)] };
}

describe('Bee Café — availability & Bloom gate (AC2 / §15)', () => {
  it('trains APPLY', () => {
    expect(BEE_CAFE_BLOOM).toBe('APPLY');
  });

  it('is not served to the 3–5 band (APPLY floor), but is from 5–7 up', () => {
    expect(isBeeCafeAvailable('3-5')).toBe(false);
    (['6-7', '8-10', '11-13', '14-18'] as AgeBand[]).forEach((band) =>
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
    const state = startScenario(scene(), '6-7');
    expect(currentBeat(state)?.choices).toHaveLength(BEE_CAFE_CHOICES_BY_BAND['6-7']);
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

/** A long six-beat scene to exercise per-band beat capping. */
function longScene(): BeeCafeScenario {
  const beat = (n: number) => ({
    id: `beat-${n}`,
    prompt: `Moment ${n}.`,
    choices: [
      { id: `b${n}-warm`, conceptId: `c-${n}`, phrase: `phrase ${n}`, warmth: 'warm' as const },
    ],
    consequenceByWarmth: {
      warm: { warmth: 'warm' as const, reaction: `react warm ${n}` },
      neutral: { warmth: 'neutral' as const, reaction: `react neutral ${n}` },
      shy: { warmth: 'shy' as const, reaction: `react shy ${n}` },
    },
  });
  return {
    id: 'cafe-order',
    context: 'cafe',
    targetLanguage: 'es',
    minCefr: 'A1',
    beats: [beat(1), beat(2), beat(3), beat(4), beat(5), beat(6)],
  };
}

describe('Bee Café — attention-span beat cap (§17 / SPEC §5)', () => {
  it('caps beats to the band ceiling', () => {
    const beats = longScene().beats;
    (Object.keys(BEE_CAFE_BEATS_BY_BAND) as AgeBand[]).forEach((band) => {
      expect(cappedBeats(beats, band)).toHaveLength(
        Math.min(beats.length, BEE_CAFE_BEATS_BY_BAND[band]),
      );
    });
  });

  it('startScenario trims the scene to the band beat ceiling', () => {
    expect(startScenario(longScene(), '6-7').scenario.beats).toHaveLength(3);
    expect(startScenario(longScene(), '14-18').scenario.beats).toHaveLength(6);
  });
});

/** A scene whose second choice is an off-target (wrong product) miss. */
function mistakeScene(): BeeCafeScenario {
  return {
    id: 'cafe-order',
    context: 'cafe',
    targetLanguage: 'es',
    minCefr: 'A1',
    beats: [
      {
        id: 'order',
        prompt: 'Bee wants a cocoa.',
        choices: [
          { id: 'ok', conceptId: 'cafe-cocoa', phrase: 'un cacao', warmth: 'warm' as const },
          {
            id: 'miss',
            conceptId: 'cafe-cocoa',
            phrase: 'un zumo',
            warmth: 'neutral' as const,
            outcome: {
              kind: 'off-target' as const,
              mistakeType: 'comprehension' as const,
              repair: 'Oh — a juice? Bee was dreaming of cocoa. Try again, or keep it!',
            },
          },
        ],
        consequenceByWarmth: {
          warm: { warmth: 'warm' as const, reaction: 'Cocoa, yum!' },
          neutral: { warmth: 'neutral' as const, reaction: 'A cocoa, noted.' },
          shy: { warmth: 'shy' as const, reaction: 'Take your time.' },
        },
      },
    ],
  };
}

describe('Bee Café — mistake-aware repair (SPEC §4, Commandment #4)', () => {
  it('a retry limit of one is configured', () => {
    expect(BEE_CAFE_RETRY_LIMIT).toBe(1);
  });

  it('an on-target choice advances and is not a retry', () => {
    const r = chooseOption(startScenario(mistakeScene(), '8-10'), 'ok');
    expect(r.retry).toBe(false);
    expect(r.done).toBe(true);
    expect(r.state.beatIndex).toBe(1);
    expect(r.consequence.reaction).toBe('Cocoa, yum!');
  });

  it('an off-target choice offers a retry — stays on the beat, never a dead-end', () => {
    const r = chooseOption(startScenario(mistakeScene(), '8-10'), 'miss');
    expect(r.retry).toBe(true);
    expect(r.done).toBe(false);
    expect(r.state.beatIndex).toBe(0); // stayed put
    expect(r.state.beatAttempts).toBe(1);
    expect(r.consequence.reaction).toMatch(/Try again/);
  });

  it('a soft miss scores qualityRank 2; an accepted miss scores 3', () => {
    const first = chooseOption(startScenario(mistakeScene(), '8-10'), 'miss');
    expect(first.state.transcript[0].qualityRank).toBe(2);
    // second off-target attempt: retry limit reached → accept and advance
    const second = chooseOption(first.state, 'miss');
    expect(second.retry).toBe(false);
    expect(second.done).toBe(true);
    expect(second.state.transcript[1].qualityRank).toBe(3);
  });

  it('the child can repair: retry then pick the on-target choice', () => {
    const miss = chooseOption(startScenario(mistakeScene(), '8-10'), 'miss');
    const fixed = chooseOption(miss.state, 'ok');
    expect(fixed.retry).toBe(false);
    expect(fixed.done).toBe(true);
    expect(fixed.consequence.reaction).toBe('Cocoa, yum!');
    // transcript carries the miss (rank 2) then the repair (warm, rank 0)
    expect(toSrSignals(fixed.state)).toEqual([
      { conceptId: 'cafe-cocoa', qualityRank: 2 },
      { conceptId: 'cafe-cocoa', qualityRank: 0 },
    ]);
  });

  it('off-target turns carry the mistakeType for the Mistake Garden', () => {
    const r = chooseOption(startScenario(mistakeScene(), '8-10'), 'miss');
    const turn = r.state.transcript[0];
    expect(turn.outcome.kind).toBe('off-target');
    if (turn.outcome.kind === 'off-target') {
      expect(turn.outcome.mistakeType).toBe('comprehension');
    }
  });
});
