import { describe, it, expect } from 'vitest';
import type { TaskDefinition } from '../types/taskPack';
import {
  MAX_CHOICES_BY_AGE,
  servableTasks,
  validateTaskPack,
} from '../engine/taskPackCompliance';
import { validateCanDoCatalogue, validateCast } from '../engine/catalogueCompliance';
import { INSTRUCTION_TEMPLATES, instructionText } from '../content/instructionTemplates';
import {
  CAN_DO_CATALOGUES,
  CASTS,
  TASK_PACKS,
  canDoCatalogueFor,
  castFor,
  taskPacksFor,
} from '../content/taskPacks';
import { LANGUAGE_BEE_UI_LOCALES } from '../i18n/i18n';
import {
  allLocales,
  fixtureContext as ctx,
  fixturePack as pack,
  listeningTask as task,
  writingTask as writing,
} from './contentFixtures';

const rulesFor = (t: TaskDefinition) => validateTaskPack(pack([t]), ctx).map((i) => i.rule);
const messagesFor = (t: TaskDefinition) => validateTaskPack(pack([t]), ctx).map((i) => i.message);
const nonSpanish = LANGUAGE_BEE_UI_LOCALES.filter((l) => l !== 'es');

describe('validateTaskPack — valid content passes', () => {
  it('accepts a compliant listening task and a compliant writing task', () => {
    expect(validateTaskPack(pack([task(), writing]), ctx)).toEqual([]);
  });

  it('allows language CREATE for any age (D2)', () => {
    expect(rulesFor(task({ bloomLevel: 'CREATE' }))).not.toContain('bloom');
  });
});

describe('validateTaskPack — pedagogy gates', () => {
  it('enforces the age/Bloom gate', () => {
    expect(rulesFor(task({ bloomLevel: 'EVALUATE' }))).toContain('bloom');
  });

  it('enforces working-memory choice limits', () => {
    const seven = Array.from({ length: 7 }, (_, i) => ({ id: `c${i}`, text: `palabra ${i}`, qualityRank: (i === 0 ? 0 : 3) as 0 | 3 }));
    expect(MAX_CHOICES_BY_AGE['8-10']).toBe(6);
    expect(rulesFor(task({ prompt: { ...task().prompt, choices: seven } }))).toContain('choices');
  });

  it('rejects test-style labels and correct/incorrect wording, including in audio scripts', () => {
    const labelled = task({ prompt: { ...task().prompt, choices: [
      { id: 'a', text: 'A) roja', qualityRank: 0 }, { id: 'b', text: 'B) azul', qualityRank: 3 },
    ] } });
    expect(rulesFor(labelled)).toContain('wording');
    const scripted = task({ prompt: { ...task().prompt, audioScript: [{ speakerId: 'bee', text: '¡Incorrecto!' }] } });
    expect(rulesFor(scripted)).toContain('wording');
  });

  it('requires voice for spoken skills and text for written skills', () => {
    expect(rulesFor(task({ skill: 'spokenProduction' }))).toContain('modality');
    expect(rulesFor({ ...writing, responseMode: 'voice' })).toContain('modality');
  });

  it('never asks pre-readers (3–5) to read or write', () => {
    expect(rulesFor(task({ ageBands: ['3-5'], prompt: { ...task().prompt, text: 'El gato es rojo.' } }))).toContain('preReaders');
  });

  it('requires at least two choices including a strong one', () => {
    const weakOnly = task({ prompt: { ...task().prompt, choices: [
      { id: 'x', text: 'roja', qualityRank: 2 }, { id: 'y', text: 'azul', qualityRank: 3 },
    ] } });
    expect(rulesFor(weakOnly)).toContain('choices');
  });
});

describe('validateTaskPack — instructions and languages (C3)', () => {
  it('requires a known instruction template that fits the response mode', () => {
    expect(rulesFor(task({ prompt: { ...task().prompt, instructionKey: 'guess-it' } }))).toContain('instruction');
    expect(messagesFor(task({ prompt: { ...task().prompt, instructionKey: 'write-it' } })))
      .toContain('template does not fit tap responses');
  });

  it('requires the situation line in every support language except the target', () => {
    const partial = { ...writing, prompt: { ...writing.prompt, situation: { en: 'Tell Bee' } } };
    expect(messagesFor(partial)).toContain('situation missing fr');
    expect(messagesFor(partial)).not.toContain('situation missing es');
  });

  it('accepts a cross-language mediation rubric covering every support language', () => {
    const keyIdeasByLanguage = Object.fromEntries(nonSpanish.map((l) => [l, [{ accepted: [`closed (${l})`] }]]));
    const mediation = { ...writing, id: 'm1', skill: 'mediatingTexts' as const, canDoId: 'es.a1.mediatingTexts.relay-sign',
      prompt: { instructionKey: 'explain-in-your-language', text: 'CERRADO' },
      rubric: { responseLanguage: 'support' as const, keyIdeasByLanguage } };
    expect(validateTaskPack(pack([mediation]), ctx)).toEqual([]);
    const { hi: _omit, ...withoutHindi } = keyIdeasByLanguage;
    expect(messagesFor({ ...mediation, rubric: { responseLanguage: 'support', keyIdeasByLanguage: withoutHindi } }))
      .toContain('support-language rubric missing hi');
  });

  it('allows support-language answers only for mediation skills', () => {
    const keyIdeasByLanguage = Object.fromEntries(nonSpanish.map((l) => [l, [{ accepted: ['bread'] }]]));
    expect(messagesFor({ ...writing, rubric: { responseLanguage: 'support', keyIdeasByLanguage } }))
      .toContain('support-language answers are only for mediation tasks');
  });

  it('requires a rubric with key ideas for text and voice tasks', () => {
    expect(rulesFor({ ...writing, rubric: undefined })).toContain('rubric');
    expect(rulesFor({ ...writing, rubric: { keyIdeas: [{ accepted: [' '] }] } })).toContain('rubric');
  });
});

describe('validateTaskPack — audio, cast and can-do links (C2–C4)', () => {
  it('requires an audio script for listening tasks', () => {
    expect(messagesFor(task({ prompt: { ...task().prompt, audioScript: undefined } })))
      .toContain('listening tasks need an audio script');
  });

  it('only allows cast members as speakers', () => {
    expect(messagesFor(task({ prompt: { ...task().prompt, audioScript: [{ speakerId: 'pirate', text: 'Hola' }] } })))
      .toContain('unknown speaker pirate');
  });

  it('limits script length per level', () => {
    const long = Array.from({ length: 31 }, () => 'palabra').join(' ');
    expect(messagesFor(task({ prompt: { ...task().prompt, audioScript: [{ speakerId: 'bee', text: long }] } })))
      .toContain('audio script exceeds 30 words for A1');
  });

  it('requires a can-do from the catalogue with matching skill, level and ages', () => {
    expect(messagesFor(task({ canDoId: 'es.a1.listening.unknown' }))).toContain('unknown canDoId es.a1.listening.unknown');
    expect(messagesFor(task({ level: 'A2' }))).toContain('canDoId skill/level must match the task');
    expect(messagesFor(task({ ageBands: ['11-13'] }))).toContain('can-do does not cover age bands 11-13');
  });

  it('requires matching language and variety across pack, catalogue and cast', () => {
    const french = { ...pack([task()]), targetLanguage: 'fr' };
    const messages = validateTaskPack(french, ctx).map((i) => i.message);
    expect(messages).toContain('can-do catalogue is for another target language');
    expect(messages).toContain('cast is for another target language');
    expect(validateTaskPack({ ...pack([task()]), variety: 'es-MX' }, ctx).map((i) => i.message))
      .toContain('pack variety must match the cast variety');
  });

  it('requires ids, a topic and reviewer details on approved tasks', () => {
    expect(rulesFor(task({ topic: '' }))).toContain('ids');
    expect(rulesFor(task({ approval: { status: 'approved' } }))).toContain('approval');
  });

  it('rejects duplicate task ids and invalid pack versions', () => {
    const messages = validateTaskPack(pack([task(), task()], 0), ctx).map((i) => i.message);
    expect(messages).toContain('duplicate task id');
    expect(messages).toContain('version must be a positive integer');
  });
});

describe('servableTasks (C5)', () => {
  it('serves only approved tasks unless drafts are explicitly included (dev builds)', () => {
    const approved = task({ id: 'ok', approval: { status: 'approved', reviewerId: 't1', approvedAtIso: '2026-10-01T00:00:00Z' } });
    expect(servableTasks(pack([approved, task()])).map((t) => t.id)).toEqual(['ok']);
    expect(servableTasks(pack([approved, task()]), { includeDrafts: true })).toHaveLength(2);
  });
});

describe('can-do catalogue and cast compliance', () => {
  it('accepts the fixture catalogue and cast', () => {
    expect(validateCanDoCatalogue(ctx.canDo, LANGUAGE_BEE_UI_LOCALES)).toEqual([]);
    expect(validateCast(ctx.cast)).toEqual([]);
  });

  it('enforces the can-do id format and locale coverage', () => {
    const [first] = ctx.canDo.statements;
    const bad = { ...ctx.canDo, statements: [{ ...first, id: 'listening-1', parent: { en: 'x' } }] };
    const messages = validateCanDoCatalogue(bad, LANGUAGE_BEE_UI_LOCALES).map((i) => i.message);
    expect(messages).toContain('id must start with "es.a1.listening." plus a slug');
    expect(messages).toContain('parent missing es');
  });

  it('does not require the child statement in the target language itself', () => {
    const [first] = ctx.canDo.statements;
    const statement = { ...first, childSupport: allLocales('I can', nonSpanish) };
    expect(validateCanDoCatalogue({ ...ctx.canDo, statements: [statement] }, LANGUAGE_BEE_UI_LOCALES)).toEqual([]);
  });

  it('requires Bee in every cast and unique members', () => {
    const noBee = { ...ctx.cast, members: ctx.cast.members.filter((m) => m.id !== 'bee') };
    expect(validateCast(noBee).map((i) => i.message)).toContain('the guide "bee" must be in the cast');
    const dup = { ...ctx.cast, members: [...ctx.cast.members, ctx.cast.members[1]] };
    expect(validateCast(dup).map((i) => i.message)).toContain('duplicate cast member id');
  });
});

describe('instruction templates', () => {
  it('translates every template into every support language', () => {
    for (const key of Object.keys(INSTRUCTION_TEMPLATES)) {
      for (const locale of LANGUAGE_BEE_UI_LOCALES) {
        expect(instructionText(key, locale), `${key}/${locale}`).toBeTruthy();
      }
    }
    expect(instructionText('listen-and-choose', 'es')).toBe('Escucha y elige.');
    expect(instructionText('unknown', 'en')).toBeNull();
  });

  it('never uses test-style wording in templates', () => {
    for (const key of Object.keys(INSTRUCTION_TEMPLATES)) {
      for (const locale of LANGUAGE_BEE_UI_LOCALES) {
        expect(instructionText(key, locale)).not.toMatch(/correct|wrong|incorrect/i);
      }
    }
  });
});

describe('shipped content (do not ship on failure)', () => {
  it.each(CAN_DO_CATALOGUES.map((c) => [c.targetLanguage, c] as const))('%s can-do catalogue is compliant', (_l, catalogue) => {
    expect(validateCanDoCatalogue(catalogue, LANGUAGE_BEE_UI_LOCALES)).toEqual([]);
  });

  it.each(CASTS.map((c) => [c.targetLanguage, c] as const))('%s cast is compliant', (_l, cast) => {
    expect(validateCast(cast)).toEqual([]);
  });

  it.each(TASK_PACKS.map((p) => [p.id, p] as const))('%s passes every compliance rule', (_id, shipped) => {
    const canDo = canDoCatalogueFor(shipped.targetLanguage);
    const cast = castFor(shipped.targetLanguage);
    expect(canDo, 'pack needs a can-do catalogue for its language').toBeDefined();
    expect(cast, 'pack needs a cast for its language').toBeDefined();
    if (!canDo || !cast) return;
    expect(validateTaskPack(shipped, { ...ctx, canDo, cast })).toEqual([]);
  });

  it('has unique pack ids', () => {
    const ids = TASK_PACKS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('filters packs by target language', () => {
    const packs = [pack([task()]), { ...pack([task()]), id: 'fr-a1', targetLanguage: 'fr' }];
    expect(taskPacksFor('es', packs).map((p) => p.id)).toEqual(['es-a1-core']);
  });
});
