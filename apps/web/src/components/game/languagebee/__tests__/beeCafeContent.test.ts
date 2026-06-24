// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  buildBeeCafeScenario,
  hasBeeCafeContent,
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
    const scene = buildBeeCafeScenario('es', 'en')!;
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
