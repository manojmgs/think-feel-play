import { describe, it, expect, vi } from 'vitest';
import type { IMeaningCheckPort } from '@pequemente/shared/ports/IMeaningCheckPort';
import type { TaskRubric } from '../types/taskRubric';
import { scoreResponse } from '../engine/rubricScorer';

/** A1 café task: ask politely for bread and water. */
const cafe: TaskRubric = {
  keyIdeas: [{ accepted: ['pan'] }, { accepted: ['agua'] }],
  targetForms: [{ id: 'polite-request', accepted: ['por favor', 'quisiera', 'me pone', 'me da'] }],
};

describe('scoreResponse — qualityRank bands (D6-R)', () => {
  it('scores 0 when every idea and every target form is present', async () => {
    const s = await scoreResponse('Quiero pan y agua, por favor.', cafe, 'es');
    expect(s).toEqual({ qualityRank: 0, missingIdeas: [], missingForms: [] });
  });

  it('scores 2 when the meaning is complete but the target form is missing', async () => {
    const s = await scoreResponse('Pan y agua', cafe, 'es');
    expect(s.qualityRank).toBe(2);
    expect(s.missingForms).toEqual(['polite-request']);
  });

  it('scores 1 when the meaning is complete and at least half the forms are used', async () => {
    const rubric: TaskRubric = {
      keyIdeas: [{ accepted: ['pan'] }],
      targetForms: [
        { id: 'polite', accepted: ['por favor'] },
        { id: 'greeting', accepted: ['buenos dias', 'hola'] },
      ],
    };
    const s = await scoreResponse('Pan, por favor', rubric, 'es');
    expect(s).toEqual({ qualityRank: 1, missingIdeas: [], missingForms: ['greeting'] });
  });

  it('scores 2 when only half of the ideas are conveyed', async () => {
    const s = await scoreResponse('Quiero pan, por favor', cafe, 'es');
    expect(s.qualityRank).toBe(2);
    expect(s.missingIdeas).toEqual([1]);
  });

  it('scores 3 when too little of the meaning is conveyed', async () => {
    expect((await scoreResponse('Hola', cafe, 'es')).qualityRank).toBe(3);
  });

  it('treats a rubric without target forms as form-complete', async () => {
    const s = await scoreResponse('agua', { keyIdeas: [{ accepted: ['agua'] }] }, 'es');
    expect(s.qualityRank).toBe(0);
  });
});

describe('scoreResponse — regional varieties are never mistakes (D14b)', () => {
  const invite: TaskRubric = {
    keyIdeas: [{ accepted: ['venir a mi fiesta'] }],
    targetForms: [{ id: 'plural-you', accepted: ['queréis', 'venís', 'quieren', 'vienen'] }],
  };

  it('accepts the Peninsular vosotros form', async () => {
    expect((await scoreResponse('¿Queréis venir a mi fiesta?', invite, 'es')).qualityRank).toBe(0);
  });

  it('accepts the Latin American ustedes form as fully correct', async () => {
    expect((await scoreResponse('¿Quieren venir a mi fiesta?', invite, 'es')).qualityRank).toBe(0);
  });

  it('accepts authored regional vocabulary synonyms', async () => {
    const rubric: TaskRubric = { keyIdeas: [{ accepted: ['mi coche es rojo'], synonyms: [['coche', 'carro', 'auto']] }] };
    expect((await scoreResponse('Mi carro es rojo', rubric, 'es')).qualityRank).toBe(0);
  });
});

describe('scoreResponse — form matching', () => {
  const past: TaskRubric = {
    keyIdeas: [{ accepted: ['al parque'] }],
    targetForms: [{ id: 'preterite-ir', accepted: ['fui', 'fue', 'fuimos'] }],
  };

  it('matches whole words only', async () => {
    expect((await scoreResponse('Si fuera al parque', past, 'es')).missingForms).toEqual(['preterite-ir']);
    expect((await scoreResponse('Ayer fui al parque', past, 'es')).missingForms).toEqual([]);
  });

  it('folds accents and case but has no typo tolerance for form', async () => {
    const accent: TaskRubric = { keyIdeas: [{ accepted: ['cafe'] }], targetForms: [{ id: 'f', accepted: ['está'] }] };
    expect((await scoreResponse('El café ESTA frío', accent, 'es')).missingForms).toEqual([]);
    expect((await scoreResponse('El café sta frío', accent, 'es')).missingForms).toEqual(['f']);
  });
});

describe('scoreResponse — injection and guards', () => {
  it('uses the injected meaning checker (e.g. a future on-device model)', async () => {
    const meaning: IMeaningCheckPort = { check: vi.fn(async () => ({ matches: true, similarity: 1, matchedIndex: 0 })) };
    const s = await scoreResponse('anything', { keyIdeas: [{ accepted: ['x'] }] }, 'es', meaning);
    expect(s.qualityRank).toBe(0);
    expect(meaning.check).toHaveBeenCalledWith('anything', { accepted: ['x'] }, 'es');
  });

  it('rejects a rubric without key ideas', async () => {
    await expect(scoreResponse('hola', { keyIdeas: [] }, 'es')).rejects.toThrow('at least one key idea');
  });
});
