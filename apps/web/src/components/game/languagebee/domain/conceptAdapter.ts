// @languagebee-mode
/**
 * LangWord → Concept adapter.
 *
 * The Spaced-Repetition engine (SREngine / SRRepository) is built against the
 * language-neutral `Concept` model, but the live content is authored as
 * `LangWord` records. This pure adapter bridges the two so the Learn tab can
 * feed real words into `buildSessionQueue` without a separate concept dataset.
 *
 * Key invariant: `conceptId === LangWord.id`. The Play side already uses the
 * word id as the concept id (see LanguageBee mistake recording), so a repaired
 * mistake and an SR concept refer to the exact same key — no id translation.
 *
 * Pure + deterministic: no React, no browser APIs, no side effects.
 */
import { tField } from '@pequemente/shared/types/localizedString';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { Concept, ConceptLanguageEntry } from '../types/spacedRepetition';
import type { LangWord } from '../types/languageBeeLanguage';

/** Build the per-language entries, richest first (target language carries grammar). */
function buildLanguages(word: LangWord): Partial<Record<TargetLanguage, ConceptLanguageEntry>> {
  const languages: Partial<Record<TargetLanguage, ConceptLanguageEntry>> = {
    [word.language]: {
      word: word.target.word,
      definition: tField(word.definition, word.language),
      audioKey: word.target.audioKey,
      gender: word.target.gender,
      article: word.target.article,
      plural: word.target.plural,
      exampleSentence: word.target.exampleSentence
        ? tField(word.target.exampleSentence, word.language)
        : undefined,
    },
  };

  for (const [code, translation] of Object.entries(word.translations)) {
    const lang = code as TargetLanguage;
    if (!translation || languages[lang]) continue;
    languages[lang] = {
      word: translation.word,
      definition: tField(word.definition, lang),
      audioKey: translation.audioKey,
    };
  }

  return languages;
}

/** Map a single LangWord to its Concept representation. */
export function langWordToConcept(word: LangWord): Concept {
  return {
    conceptId: word.id,
    cefrLevel: word.cefrLevel,
    topicTag: word.topic,
    setIds: word.setId ? [word.setId] : [],
    languages: buildLanguages(word),
    emoji: word.emoji,
  };
}

/** Map a list of LangWords to Concepts (order preserved). */
export function langWordsToConcepts(words: readonly LangWord[]): Concept[] {
  return words.map(langWordToConcept);
}
