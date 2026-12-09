import { describe, expect, it } from 'vitest';
import { A1_WORDS } from '../data/words/a1';
import { PILOT_CONFIG } from '../domain/pilotConfig';
import {
  getPilotWordPool,
  selectPilotDistractors,
  selectPilotSessionWords,
} from '../domain/pilotWordSelector';
import { formatWordForLanguage } from '../domain/wordFormatting';
import {
  SCENARIO_CONTEXT,
  selectScenarioPack,
} from '../content/beeCafeContent';

describe('LanguageBee pilot A1 word pool', () => {
  it('contains 24 unique authored A1 concepts for each direction', () => {
    expect(new Set(PILOT_CONFIG.a1ConceptIds).size).toBe(24);

    for (const language of PILOT_CONFIG.supportedLanguages) {
      const pool = getPilotWordPool(language);
      expect(pool).toHaveLength(24);
      expect(pool.every((word) => word.cefrLevel === 'A1' && word.language === language)).toBe(true);
    }
  });

  it('prioritizes eligible open garden words, filters other languages, and fills deterministically', () => {
    const pool = getPilotWordPool('es');
    const prioritized = [pool[8]!.id, pool[3]!.id];
    const selected = selectPilotSessionWords(
      'es',
      [...prioritized, prioritized[0]!, 'a1-food-water-en', 'outside-pool-es'],
      0,
    );

    expect(selected).toHaveLength(PILOT_CONFIG.sessionWordCount);
    expect(selected.slice(0, 2).map((word) => word.id)).toEqual(prioritized);
    expect(new Set(selected.map((word) => word.id)).size).toBe(selected.length);
    expect(selected.every((word) => word.language === 'es')).toBe(true);
    expect(selectPilotSessionWords('en', [], 0).map((word) => word.id))
      .not.toEqual(selectPilotSessionWords('en', [], 1).map((word) => word.id));
  });

  it('uses stable, in-pool distractors and article-aware Spanish terms in both directions', () => {
    const targetSpanish = A1_WORDS.find((word) => word.id === 'a1-food-apple-es')!;
    const targetEnglish = A1_WORDS.find((word) => word.id === 'a1-food-apple-en')!;
    const distractors = selectPilotDistractors('es', targetSpanish.id, 2, 3);

    expect(distractors).toHaveLength(2);
    expect(distractors.every((word) => word.id !== targetSpanish.id)).toBe(true);
    expect(selectPilotDistractors('es', targetSpanish.id, 2, 3).map((word) => word.id))
      .toEqual(distractors.map((word) => word.id));
    expect(formatWordForLanguage(targetSpanish, 'es')).toBe('la manzana');
    expect(formatWordForLanguage(targetEnglish, 'es')).toBe('la manzana');
    expect(formatWordForLanguage(targetSpanish, 'en')).toBe('apple');
  });
});

describe('LanguageBee pilot Bee Cafe contexts', () => {
  it('resolves only the approved A1 School and Cafe stories in either target language', () => {
    for (const language of PILOT_CONFIG.supportedLanguages) {
      const school = selectScenarioPack(language, {
        cefrLevel: 'A1',
        ageBand: '8-10',
        context: SCENARIO_CONTEXT.school,
      });
      const cafe = selectScenarioPack(language, {
        cefrLevel: 'A1',
        ageBand: '8-10',
        context: SCENARIO_CONTEXT.cafe,
      });

      expect(school?.id).toBe('school-pencil');
      expect(cafe?.id).toBe('cafe-order');
      expect(school?.id).not.toBe('birthday-gift');
      expect(cafe?.id).not.toBe('birthday-gift');
    }
  });
});
