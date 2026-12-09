import { describe, expect, it } from 'vitest';
import { A1_WORDS } from '../data/words/a1';
import {
  getPilotStoryId,
  getPilotSupportLanguage,
  isPilotLanguagePair,
  isPilotLanguage,
  isPilotWorld,
  PILOT_CONFIG,
} from '../domain/pilotConfig';

const hasWholeTargetWord = (definition: string, target: string): boolean => {
  const escapedTarget = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(
    `(?<![\\p{L}\\p{M}\\p{N}_])${escapedTarget}(?![\\p{L}\\p{M}\\p{N}_])`,
    'iu',
  ).test(definition);
};

describe('LanguageBee pilot configuration', () => {
  it('limits the pilot to the approved language directions and worlds', () => {
    expect(PILOT_CONFIG.supportedLanguages).toEqual(['en', 'es']);
    expect(PILOT_CONFIG.worlds).toEqual(['flashcard', 'meaning-to-word', 'bee-cafe']);
    expect(PILOT_CONFIG.placementEnabled).toBe(false);
    expect(PILOT_CONFIG.showCefrBadges).toBe(false);
    expect(PILOT_CONFIG.showComingSoonWorlds).toBe(false);
    expect(PILOT_CONFIG.a1ConceptIds).toHaveLength(24);
    expect(PILOT_CONFIG.sessionWordCount).toBe(5);
    expect(PILOT_CONFIG.beeCafeStoryIds).toEqual(['SCHOOL_PENCIL_A1', 'CAFE_ORDER_A1']);
  });

  it('keeps exact English and Spanish target words out of all pilot definitions', () => {
    const pilotWords = A1_WORDS.filter(({ id }) =>
      PILOT_CONFIG.a1ConceptIds.some((conceptId) => id === `${conceptId}-en`),
    );
    expect(pilotWords).toHaveLength(24);

    for (const word of pilotWords) {
      const englishTarget = word.translations.en?.word;
      const spanishTarget = word.translations.es?.word;
      if (!englishTarget || !spanishTarget) {
        throw new Error(`Missing bilingual target words for ${word.id}`);
      }

      const targetWords = [
        { locale: 'en', target: englishTarget },
        { locale: 'es', target: spanishTarget },
      ] as const;
      for (const { locale, target } of targetWords) {
        const definition = word.definition[locale];
        expect(
          hasWholeTargetWord(definition, target),
          `${word.id} ${locale} definition contains target word "${target}"`,
        ).toBe(false);
      }
    }
  });

  it('resolves the opposite language as support in either direction', () => {
    expect(getPilotSupportLanguage('es')).toBe('en');
    expect(getPilotSupportLanguage('en')).toBe('es');
    expect(isPilotLanguage('fr')).toBe(false);
    expect(isPilotWorld('pronunciation')).toBe(false);
    expect(isPilotLanguagePair('en', 'es')).toBe(true);
    expect(isPilotLanguagePair('es', 'en')).toBe(true);
    expect(isPilotLanguagePair('en', 'en')).toBe(false);
    expect(isPilotLanguagePair('fr', 'en')).toBe(false);
  });

  it('alternates approved Bee Cafe stories from the completed-session count', () => {
    expect([0, 1, 2, 3].map(getPilotStoryId)).toEqual([
      'SCHOOL_PENCIL_A1',
      'CAFE_ORDER_A1',
      'SCHOOL_PENCIL_A1',
      'CAFE_ORDER_A1',
    ]);
    expect(getPilotStoryId(Number.NaN)).toBe('SCHOOL_PENCIL_A1');
  });
});
