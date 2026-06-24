// @languagebee-mode
import { describe, it, expect } from 'vitest';
import { langWordToConcept, langWordsToConcepts } from '../domain/conceptAdapter';
import { getWordsByTarget } from '../data/words';
import type { LangWord } from '../types/languageBeeLanguage';

const sampleWord: LangWord = {
  id: 'concept-ocho',
  language: 'es',
  cefrLevel: 'A1',
  ageBands: ['8-10'],
  topic: 'numbers',
  emoji: '8️⃣',
  setId: 'a1-set1',
  definition: { en: 'the number eight', es: 'el número ocho', hi: 'आठ', fr: 'le nombre huit' },
  translations: {
    es: { word: 'ocho', audioKey: 'es_ocho' },
    en: { word: 'eight', audioKey: 'en_eight' },
  },
  target: {
    word: 'ocho',
    definition: { en: 'the number eight', es: 'el número ocho', hi: 'आठ', fr: 'le nombre huit' },
    audioKey: 'es_ocho',
  },
  english: { word: 'eight', definition: { en: 'the number eight' }, audioKey: 'en_eight' },
};

describe('langWordToConcept', () => {
  it('uses the word id as the concept id (Play/SR shared key)', () => {
    expect(langWordToConcept(sampleWord).conceptId).toBe('concept-ocho');
  });

  it('maps cefr, topic and emoji straight through', () => {
    const concept = langWordToConcept(sampleWord);
    expect(concept.cefrLevel).toBe('A1');
    expect(concept.topicTag).toBe('numbers');
    expect(concept.emoji).toBe('8️⃣');
  });

  it('wraps a present setId into setIds, empty when absent', () => {
    expect(langWordToConcept(sampleWord).setIds).toEqual(['a1-set1']);
    const noSet = langWordToConcept({ ...sampleWord, setId: undefined });
    expect(noSet.setIds).toEqual([]);
  });

  it('builds the target-language entry with grammar fields', () => {
    const gendered: LangWord = {
      ...sampleWord,
      language: 'es',
      target: { ...sampleWord.target, gender: 'M', article: 'el' },
    };
    const entry = langWordToConcept(gendered).languages.es;
    expect(entry).toMatchObject({ word: 'ocho', audioKey: 'es_ocho', gender: 'M', article: 'el' });
  });

  it('localises each language definition from the shared LocalizedString', () => {
    const { languages } = langWordToConcept(sampleWord);
    expect(languages.es?.definition).toBe('el número ocho');
    expect(languages.en?.definition).toBe('the number eight');
  });

  it('includes translation languages with their own word + audio', () => {
    const { languages } = langWordToConcept(sampleWord);
    expect(languages.en).toMatchObject({ word: 'eight', audioKey: 'en_eight' });
  });
});

describe('langWordsToConcepts', () => {
  it('preserves order', () => {
    const second: LangWord = { ...sampleWord, id: 'concept-nueve' };
    const concepts = langWordsToConcepts([sampleWord, second]);
    expect(concepts.map(c => c.conceptId)).toEqual(['concept-ocho', 'concept-nueve']);
  });

  it('maps real authored content into valid concepts (integration)', () => {
    const words = getWordsByTarget('es', 'A1', '8-10');
    expect(words.length).toBeGreaterThan(0);

    const concepts = langWordsToConcepts(words);
    const ids = concepts.map(c => c.conceptId);

    // conceptId mirrors the source word id, with no duplicates
    expect(ids).toEqual(words.map(w => w.id));
    expect(new Set(ids).size).toBe(ids.length);

    // every concept exposes its target language with a non-empty word
    for (const concept of concepts) {
      expect(concept.languages.es?.word).toBeTruthy();
    }
  });
});
