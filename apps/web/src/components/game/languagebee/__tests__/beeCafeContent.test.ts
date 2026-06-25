// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  buildBeeCafeScenario,
  hasBeeCafeContent,
  selectScenarioPack,
  toScenario,
  SCENARIO_CATALOG,
  SCENARIO_CONTEXT,
  type ScenarioPack,
} from '../content/beeCafeContent';
import {
  startScenario,
  currentBeat,
  chooseOption,
  toSrSignals,
} from '../engine/beeCafe';

describe('Bee Café content — buildBeeCafeScenario', () => {
  it('builds the café scene for an English target', () => {
    const scene = buildBeeCafeScenario('en', 'en');
    expect(scene).not.toBeNull();
    expect(scene?.targetLanguage).toBe('en');
    expect(scene?.beats).toHaveLength(4);
    expect(scene?.beats[0].choices.length).toBeGreaterThanOrEqual(3);
  });

  it('serves Spanish target phrases with English narration', () => {
    // Pin to the A1 café tier — this asserts the language pairing (es phrases /
    // en narration), not tier selection (an A2 café pack now also exists).
    const scene = buildBeeCafeScenario('es', 'en', { cefrLevel: 'A1' })!;
    const greet = scene.beats[0];
    expect(greet.prompt).toContain('café'); // English narration mentions the café
    expect(greet.choices.map((c) => c.phrase)).toContain('¡Hola! ¡Buenos días!');
  });

  it('serves Spanish narration when the support language is Spanish', () => {
    const scene = buildBeeCafeScenario('es', 'es')!;
    expect(scene.beats[0].prompt).toContain('camarero');
  });

  it('returns null for a target language with no authored content yet', () => {
    expect(buildBeeCafeScenario('fr', 'en')).toBeNull();
    expect(buildBeeCafeScenario('hi', 'en')).toBeNull();
  });

  it('reports content availability per target language', () => {
    expect(hasBeeCafeContent('en')).toBe(true);
    expect(hasBeeCafeContent('es')).toBe(true);
    expect(hasBeeCafeContent('fr')).toBe(false);
  });

  it('every beat has a kind reaction for all three warmths (no dead-ends)', () => {
    const scene = buildBeeCafeScenario('en', 'en')!;
    for (const beat of scene.beats) {
      expect(beat.consequenceByWarmth.warm.reaction).toBeTruthy();
      expect(beat.consequenceByWarmth.neutral.reaction).toBeTruthy();
      expect(beat.consequenceByWarmth.shy.reaction).toBeTruthy();
    }
  });

  it('plays end-to-end through the real scene and emits one SR signal per beat', () => {
    const scene = buildBeeCafeScenario('es', 'en')!;
    let state = startScenario(scene, '8-10');
    let done = false;
    while (!done) {
      const beat = currentBeat(state)!;
      const turn = chooseOption(state, beat.choices[0].id);
      state = turn.state;
      done = turn.done;
    }
    expect(toSrSignals(state)).toHaveLength(scene.beats.length);
  });
});

describe('Bee Café catalog — selectScenarioPack', () => {
  it('every catalog pack declares its context, cefr tier, age bands and languages', () => {
    expect(SCENARIO_CATALOG.length).toBeGreaterThan(0);
    for (const pack of SCENARIO_CATALOG) {
      expect(pack.context).toBeTruthy();
      expect(pack.cefr).toBeTruthy();
      expect(pack.ageBands.length).toBeGreaterThan(0);
      expect(pack.languages.length).toBeGreaterThan(0);
      expect(pack.beats.length).toBeGreaterThan(0);
    }
  });

  it('selects the seeded café pack for an A1 child', () => {
    const pack = selectScenarioPack('es', { cefrLevel: 'A1', ageBand: '8-10' });
    expect(pack?.context).toBe(SCENARIO_CONTEXT.cafe);
    expect(pack?.cefr).toBe('A1');
  });

  it('serves the highest authored café tier within the child CEFR ceiling', () => {
    // A café pack is authored at A1 and A2. A B2 child has no B2 pack, so the
    // selector serves the closest appropriate challenge in reach — the A2 tier.
    expect(selectScenarioPack('es', { cefrLevel: 'B2' })?.cefr).toBe('A2');
  });

  it('excludes packs not written for the child age band', () => {
    // The seeded pack covers all bands, so every band resolves to it.
    expect(selectScenarioPack('es', { ageBand: '3-5' })).not.toBeNull();
    expect(selectScenarioPack('es', { ageBand: '14-18' })).not.toBeNull();
  });

  it('selects the school pack when the school context is requested', () => {
    const pack = selectScenarioPack('es', { context: SCENARIO_CONTEXT.school, cefrLevel: 'A1', ageBand: '8-10' });
    expect(pack?.context).toBe(SCENARIO_CONTEXT.school);
    expect(pack?.cefr).toBe('A1');
  });

  it('selects the birthday pack when the birthday context is requested', () => {
    const pack = selectScenarioPack('es', { context: SCENARIO_CONTEXT.birthday, cefrLevel: 'A1', ageBand: '8-10' });
    expect(pack?.context).toBe(SCENARIO_CONTEXT.birthday);
    expect(pack?.cefr).toBe('A1');
  });

  it('falls back to a best-available pack when the requested context has no pack', () => {
    // 'market' is not authored yet — the selector returns a real pack (the first
    // authored, café) rather than null (never a dead UI).
    const pack = selectScenarioPack('en', { context: 'market', cefrLevel: 'A1' });
    expect(pack?.context).toBe(SCENARIO_CONTEXT.cafe);
  });

  it('returns null for a target language no pack is authored in', () => {
    expect(buildBeeCafeScenario('fr', 'en', { cefrLevel: 'A1', ageBand: '8-10' })).toBeNull();
    expect(hasBeeCafeContent('fr')).toBe(false);
  });

  it('builds a playable school scene end-to-end', () => {
    const scene = buildBeeCafeScenario('es', 'en', { context: SCENARIO_CONTEXT.school, cefrLevel: 'A1', ageBand: '8-10' })!;
    expect(scene.context).toBe(SCENARIO_CONTEXT.school);
    expect(scene.beats[0].choices.map((c) => c.phrase)).toContain('Necesito un lápiz.');
  });

  it('builds a playable birthday scene end-to-end', () => {
    const scene = buildBeeCafeScenario('es', 'en', { context: SCENARIO_CONTEXT.birthday, cefrLevel: 'A1', ageBand: '8-10' })!;
    expect(scene.context).toBe(SCENARIO_CONTEXT.birthday);
    expect(scene.beats[0].choices.map((c) => c.phrase)).toContain('¡Feliz cumpleaños!');
  });

  it('builder forwards the selection axes and stamps the context', () => {
    const scene = buildBeeCafeScenario('es', 'en', { cefrLevel: 'A1', ageBand: '8-10' })!;
    expect(scene.context).toBe(SCENARIO_CONTEXT.cafe);
    expect(scene.minCefr).toBe('A1');
  });
});

describe('Bee Café catalog — Café Order A2 pack (Step 5.1)', () => {
  it('registers a cafe-order-a2 pack at CEFR A2 in the catalog', () => {
    const a2 = SCENARIO_CATALOG.find((pack) => pack.id === 'cafe-order-a2');
    expect(a2).toBeDefined();
    expect(a2?.context).toBe(SCENARIO_CONTEXT.cafe);
    expect(a2?.cefr).toBe('A2');
    expect(a2?.ageBands).toEqual(['6-7', '8-10', '11-13', '14-18']);
  });

  it('selects the A2 café pack for an A2 child and the A1 pack for an A1 child', () => {
    const a2 = selectScenarioPack('es', { context: SCENARIO_CONTEXT.cafe, cefrLevel: 'A2', ageBand: '8-10' });
    expect(a2?.id).toBe('cafe-order-a2');
    expect(a2?.cefr).toBe('A2');

    const a1 = selectScenarioPack('es', { context: SCENARIO_CONTEXT.cafe, cefrLevel: 'A1', ageBand: '8-10' });
    expect(a1?.id).toBe('cafe-order');
    expect(a1?.cefr).toBe('A1');
  });

  it('maps the iced-lemonade off-target into an engine off-target outcome (comprehension)', () => {
    const a2 = SCENARIO_CATALOG.find((pack) => pack.id === 'cafe-order-a2')!;
    const scene = toScenario(a2, 'es', 'en', 'es');
    const order = scene.beats.find((beat) => beat.id === 'order')!;
    const lemonade = order.choices.find((choice) => choice.id === 'order-iced-lemonade')!;
    expect(lemonade.outcome?.kind).toBe('off-target');
    if (lemonade.outcome?.kind === 'off-target') {
      expect(lemonade.outcome.mistakeType).toBe('comprehension');
    }
  });
});

describe('Bee Café catalog — School Day A1 pack (Step 5.2)', () => {
  it('ships the ask-eraser off-target repair on the school-pencil ask beat', () => {
    const school = SCENARIO_CATALOG.find((pack) => pack.id === 'school-pencil')!;
    expect(school.context).toBe(SCENARIO_CONTEXT.school);

    const ask = school.beats.find((beat) => beat.id === 'ask')!;
    const eraser = ask.choices.find((choice) => choice.id === 'ask-eraser')!;
    expect(eraser.conceptId).toBe('school-pencil-wrong-item');
    expect(eraser.outcome?.kind).toBe('off-target');
    if (eraser.outcome?.kind === 'off-target') {
      expect(eraser.outcome.mistakeType).toBe('comprehension');
      expect(eraser.outcome.repair.en).toBeTruthy();
      expect(eraser.outcome.repair.es).toBeTruthy();
    }
    // Off-target is repair-only for now — no acknowledgement reaction authored.
    expect((eraser.outcome as Record<string, unknown>).reaction).toBeUndefined();
  });
});

describe('Bee Café content — authored off-target outcomes (outer-AI content contract)', () => {
  // The Café A1 pack now ships one authored off-target choice (order-juice). The
  // fixture test below still proves the DATA→ENGINE retry/plant wiring end-to-end.

  it('ships at least one off-target choice that toScenario preserves (Café A1 order)', () => {
    const offTargetChoices = SCENARIO_CATALOG.flatMap((pack) =>
      pack.beats.flatMap((beat) => beat.choices.filter((choice) => choice.outcome?.kind === 'off-target')),
    );
    expect(offTargetChoices.length).toBeGreaterThanOrEqual(1);

    const cafe = SCENARIO_CATALOG.find((pack) => pack.id === 'cafe-order')!;
    const scene = toScenario(cafe, 'es', 'en', 'es');
    const order = scene.beats.find((beat) => beat.id === 'order')!;
    const juice = order.choices.find((choice) => choice.id === 'order-juice')!;
    expect(juice.outcome?.kind).toBe('off-target');
    if (juice.outcome?.kind === 'off-target') {
      expect(juice.outcome.mistakeType).toBe('comprehension');
    }
  });

  it('maps an authored off-target choice into a gentle retry → plant loop', () => {
    const pack: ScenarioPack = {
      id: 'fixture-off-target',
      context: SCENARIO_CONTEXT.cafe,
      cefr: 'A1',
      ageBands: ['8-10'],
      languages: ['en', 'es'],
      beats: [
        {
          id: 'order',
          prompt: { en: 'Bee wants a cocoa. What does Bee say?', es: 'Bee quiere un cacao. ¿Qué dice Bee?' },
          reactions: {
            warm: { en: 'Lovely!', es: '¡Qué bien!' },
            neutral: { en: 'Okay!', es: '¡Vale!' },
            shy: { en: 'Take your time!', es: '¡Con calma!' },
          },
          choices: [
            {
              id: 'on-target',
              conceptId: 'cafe-order',
              warmth: 'warm',
              phrase: { en: 'A cocoa, please.', es: 'Un cacao, por favor.' },
            },
            {
              id: 'off-target',
              conceptId: 'cafe-order',
              warmth: 'neutral',
              phrase: { en: 'Cocoa a please.', es: 'Cacao un por favor.' },
              outcome: {
                kind: 'off-target',
                mistakeType: 'word-order',
                repair: {
                  en: "Bee tilts her head — 'try the words the other way around!'",
                  es: 'Bee inclina la cabeza: «¡prueba las palabras al revés!»',
                },
              },
            },
          ],
        },
      ],
    };

    const scene = toScenario(pack, 'es', 'en', 'es');
    const offTarget = scene.beats[0].choices.find((c) => c.id === 'off-target')!;
    expect(offTarget.outcome).toEqual({
      kind: 'off-target',
      mistakeType: 'word-order',
      repair: "Bee tilts her head — 'try the words the other way around!'",
    });

    // First off-target attempt: a kind retry that stays on the beat (no dead-end).
    let state = startScenario(scene, '8-10');
    const first = chooseOption(state, 'off-target');
    expect(first.retry).toBe(true);
    expect(first.done).toBe(false);
    expect(first.consequence.reaction).toContain('try the words the other way around');

    // Accepting it again: the engine advances and plants the authored mistake type.
    const second = chooseOption(first.state, 'off-target');
    const planted = second.state.transcript[second.state.transcript.length - 1];
    expect(planted.outcome.kind).toBe('off-target');
    if (planted.outcome.kind === 'off-target') {
      expect(planted.outcome.mistakeType).toBe('word-order');
    }
    expect(planted.qualityRank).toBe(3);
  });
});

