import { describe, it, expect } from 'vitest';
import type { TaskDefinition, TaskPack } from '../types/taskPack';
import { MAX_CHOICES_BY_AGE, servableTasks, validateTaskPack } from '../engine/taskPackCompliance';
import { TASK_PACKS, taskPacksFor } from '../content/taskPacks';

const instruction = { en: 'Listen and choose', hi: 'सुनो और चुनो', es: 'Escucha y elige' };

function task(overrides: Partial<TaskDefinition> = {}): TaskDefinition {
  return {
    id: 'es-a1-listen-1',
    contentId: 'song-colours',
    skill: 'listening',
    level: 'A1',
    ageBands: ['6-7'],
    bloomLevel: 'UNDERSTAND',
    canDoId: 'es.a1.listening.familiar-words',
    responseMode: 'tap',
    length: 'standard',
    prompt: {
      instruction,
      audioAssetId: 'es/a1/rojo.mp3',
      choices: [
        { id: 'red', text: 'rojo', qualityRank: 0 },
        { id: 'blue', text: 'azul', qualityRank: 3 },
      ],
    },
    approval: { status: 'approved', reviewerId: 'teacher-es-1', approvedAtIso: '2026-10-01T00:00:00.000Z' },
    ...overrides,
  };
}

const writing = task({
  id: 'es-a1-write-1',
  skill: 'writtenProduction',
  ageBands: ['8-10'],
  bloomLevel: 'APPLY',
  responseMode: 'text',
  prompt: { instruction: { en: 'Write what you want to eat', hi: 'लिखो', es: 'Escribe qué quieres comer' } },
  rubric: { keyIdeas: [{ accepted: ['pan'] }] },
});

const pack = (tasks: TaskDefinition[], version = 1): TaskPack => ({
  id: 'es-a1-core', version, targetLanguage: 'es', variety: 'es-ES', tasks,
});

const rulesFor = (t: TaskDefinition) => validateTaskPack(pack([t])).map((i) => i.rule);

describe('validateTaskPack — valid content passes', () => {
  it('accepts a compliant tap task and a compliant writing task', () => {
    expect(validateTaskPack(pack([task(), writing]))).toEqual([]);
  });

  it('allows language CREATE for young children (D2)', () => {
    expect(rulesFor(task({ bloomLevel: 'CREATE', ageBands: ['3-5'] }))).not.toContain('bloom');
  });
});

describe('validateTaskPack — do-not-ship gates', () => {
  it('enforces the age/Bloom gate', () => {
    expect(rulesFor(task({ bloomLevel: 'EVALUATE', ageBands: ['8-10'] }))).toContain('bloom');
  });

  it('enforces working-memory choice limits for the youngest band', () => {
    const four = ['a', 'b', 'c', 'd'].map((id, i) => ({ id, text: `palabra ${id}`, qualityRank: (i === 0 ? 0 : 3) as 0 | 3 }));
    expect(MAX_CHOICES_BY_AGE['3-5']).toBe(3);
    expect(rulesFor(task({ ageBands: ['3-5'], prompt: { instruction, choices: four } }))).toContain('choices');
  });

  it('rejects test-style A/B/C labels and correct/incorrect wording', () => {
    const labelled = task({ prompt: { instruction, choices: [
      { id: 'a', text: 'A) rojo', qualityRank: 0 }, { id: 'b', text: 'B) azul', qualityRank: 3 },
    ] } });
    expect(rulesFor(labelled)).toContain('wording');
    const shaming = task({ prompt: { ...task().prompt, instruction: { ...instruction, es: '¡Incorrecto! Inténtalo' } } });
    expect(rulesFor(shaming)).toContain('wording');
  });

  it('requires a rubric for text and voice tasks', () => {
    expect(rulesFor({ ...writing, rubric: undefined })).toContain('rubric');
    expect(rulesFor({ ...writing, rubric: { keyIdeas: [{ accepted: [] }] } })).toContain('rubric');
  });

  it('requires at least two choices including a strong one for tap tasks', () => {
    expect(rulesFor(task({ prompt: { instruction, choices: [{ id: 'x', text: 'rojo', qualityRank: 0 }] } }))).toContain('choices');
    const noStrong = task({ prompt: { instruction, choices: [
      { id: 'x', text: 'rojo', qualityRank: 2 }, { id: 'y', text: 'azul', qualityRank: 3 },
    ] } });
    expect(rulesFor(noStrong)).toContain('choices');
  });

  it('requires voice for spoken skills and text for written skills', () => {
    expect(rulesFor(task({ skill: 'spokenProduction' }))).toContain('modality');
    expect(rulesFor({ ...writing, responseMode: 'voice' })).toContain('modality');
  });

  it('never asks pre-readers (3–5) to read or write', () => {
    expect(rulesFor(task({ ageBands: ['3-5'], prompt: { ...task().prompt, text: 'El gato es rojo.' } }))).toContain('preReaders');
    expect(rulesFor(task({ ageBands: ['3-5'], skill: 'reading' }))).toContain('preReaders');
    expect(rulesFor(task({ ageBands: ['3-5'] }))).not.toContain('preReaders');
  });

  it('requires all required instruction locales', () => {
    expect(rulesFor(task({ prompt: { ...task().prompt, instruction: { en: 'Listen' } } }))).toContain('locales');
  });

  it('requires reviewer details on approved tasks', () => {
    expect(rulesFor(task({ approval: { status: 'approved' } }))).toContain('approval');
    expect(rulesFor(task({ approval: { status: 'draft' } }))).not.toContain('approval');
  });

  it('rejects duplicate task ids and invalid pack versions', () => {
    expect(validateTaskPack(pack([task(), task()])).map((i) => i.message)).toContain('duplicate task id');
    expect(validateTaskPack(pack([task()], 0)).map((i) => i.message)).toContain('version must be a positive integer');
  });

  it('requires ids and a known age band', () => {
    expect(rulesFor(task({ canDoId: '' }))).toContain('ids');
    expect(rulesFor(task({ ageBands: [] }))).toContain('ageBands');
  });
});

describe('servableTasks', () => {
  it('serves only teacher-approved tasks', () => {
    const draft = task({ id: 'draft-1', approval: { status: 'draft' } });
    expect(servableTasks(pack([task(), draft])).map((t) => t.id)).toEqual(['es-a1-listen-1']);
  });
});

describe('shipped task packs (content compliance — do not ship on failure)', () => {
  it.each(TASK_PACKS.map((p) => [p.id, p] as const))('%s passes every compliance rule', (_id, shipped) => {
    expect(validateTaskPack(shipped)).toEqual([]);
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
