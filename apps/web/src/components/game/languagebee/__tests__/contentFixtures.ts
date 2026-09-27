import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { CanDoCatalogue, Cast } from '../types/contentCatalogue';
import type { TaskDefinition, TaskPack } from '../types/taskPack';
import type { ContentComplianceContext } from '../engine/complianceCommon';
import { INSTRUCTION_TEMPLATES } from '../content/instructionTemplates';
import { LANGUAGE_BEE_UI_LOCALES } from '../i18n/i18n';

/** Text in every UI locale (the test helper for LocalizedString coverage). */
export function allLocales(text: string, locales: readonly string[] = LANGUAGE_BEE_UI_LOCALES): LocalizedString {
  return Object.fromEntries(locales.map((l) => [l, `${text} (${l})`])) as unknown as LocalizedString;
}

export const fixtureCast: Cast = {
  targetLanguage: 'es',
  variety: 'es-ES',
  members: [
    { id: 'bee', name: 'Bee', role: 'guide', voiceAge: 'adult', voiceGender: 'female', personality: 'warm, curious' },
    { id: 'lucia', name: 'Lucía', role: 'classmate (9)', voiceAge: 'child', voiceGender: 'female', personality: 'chatty' },
  ],
};

export const fixtureCanDo: CanDoCatalogue = {
  targetLanguage: 'es',
  version: 1,
  statements: [
    {
      id: 'es.a1.listening.familiar-words', skill: 'listening', level: 'A1', ageBands: ['6-7', '8-10'],
      childTarget: 'Puedo entender palabras conocidas.',
      childSupport: allLocales('I can understand familiar words', LANGUAGE_BEE_UI_LOCALES.filter((l) => l !== 'es')),
      parent: allLocales('Understands familiar spoken words'),
      cefrScale: 'Overall oral comprehension',
    },
    {
      id: 'es.a1.writtenProduction.simple-phrases', skill: 'writtenProduction', level: 'A1', ageBands: ['8-10'],
      childTarget: 'Puedo escribir frases sencillas.',
      childSupport: allLocales('I can write simple phrases', LANGUAGE_BEE_UI_LOCALES.filter((l) => l !== 'es')),
      parent: allLocales('Writes simple phrases'),
      cefrScale: 'Overall written production',
    },
    {
      id: 'es.a1.mediatingTexts.relay-sign', skill: 'mediatingTexts', level: 'A1', ageBands: ['8-10'],
      childTarget: 'Puedo explicar un cartel sencillo.',
      childSupport: allLocales('I can explain a simple sign', LANGUAGE_BEE_UI_LOCALES.filter((l) => l !== 'es')),
      parent: allLocales('Relays the meaning of a simple sign'),
      cefrScale: 'Relaying specific information',
    },
  ],
};

export const fixtureContext: ContentComplianceContext = {
  supportLocales: LANGUAGE_BEE_UI_LOCALES,
  instructionTemplates: INSTRUCTION_TEMPLATES,
  canDo: fixtureCanDo,
  cast: fixtureCast,
};

export function listeningTask(overrides: Partial<TaskDefinition> = {}): TaskDefinition {
  return {
    id: 'es-a1-listen-1',
    contentId: 'colours-1',
    topic: 'colours',
    skill: 'listening',
    level: 'A1',
    ageBands: ['8-10'],
    bloomLevel: 'UNDERSTAND',
    canDoId: 'es.a1.listening.familiar-words',
    responseMode: 'tap',
    length: 'standard',
    prompt: {
      instructionKey: 'listen-and-choose',
      audioScript: [{ speakerId: 'lucia', text: 'Mi mochila es roja.' }],
      choices: [
        { id: 'red', text: 'roja', qualityRank: 0 },
        { id: 'blue', text: 'azul', qualityRank: 3 },
      ],
    },
    approval: { status: 'draft' },
    ...overrides,
  };
}

export const writingTask: TaskDefinition = listeningTask({
  id: 'es-a1-write-1',
  contentId: 'food-1',
  topic: 'food',
  skill: 'writtenProduction',
  bloomLevel: 'APPLY',
  canDoId: 'es.a1.writtenProduction.simple-phrases',
  responseMode: 'text',
  prompt: { instructionKey: 'write-it', situation: allLocales('Tell Bee what you want to eat', LANGUAGE_BEE_UI_LOCALES.filter((l) => l !== 'es')) },
  rubric: { keyIdeas: [{ accepted: ['pan'] }] },
});

export const fixturePack = (tasks: TaskDefinition[], version = 1): TaskPack => ({
  id: 'es-a1-core', version, targetLanguage: 'es', variety: 'es-ES', tasks,
});
