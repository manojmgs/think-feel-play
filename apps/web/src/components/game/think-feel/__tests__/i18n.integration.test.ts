import { describe, expect, it } from 'vitest';
import { allConsequenceQuestions } from '../data';
import {
  getLocalizedThinkFeelConsequenceQuestion,
  getThinkFeelTranslationCoverage,
  hasThinkFeelTranslation,
} from '../i18n';

describe('Think-Feel module i18n', () => {
  const inlineLocalizedQuestion = allConsequenceQuestions.find((question) => question.id === 'empathy-001');
  const packLocalizedQuestion = allConsequenceQuestions.find((question) => question.id === 'consequence-easy-3');

  it('uses embedded LocalizedString content for regional Spanish locale requests', () => {
    expect(inlineLocalizedQuestion).toBeDefined();
    const localized = getLocalizedThinkFeelConsequenceQuestion(inlineLocalizedQuestion!, 'es-MX');
    expect(localized.challenge).toBe('Max siente que su cara se calienta. ¿Qué hace Max a continuación?');
  });

  it('uses module translation packs for regional French locale requests', () => {
    expect(packLocalizedQuestion).toBeDefined();
    const localized = getLocalizedThinkFeelConsequenceQuestion(packLocalizedQuestion!, 'fr-CA');
    expect(localized.challenge).toBe('Que fait Sam ?');
    expect(localized.scenario.setup).toContain('bus scolaire');
  });

  it('falls back to English when the locale is not yet supported', () => {
    expect(inlineLocalizedQuestion).toBeDefined();
    const localized = getLocalizedThinkFeelConsequenceQuestion(inlineLocalizedQuestion!, 'pt-BR');
    expect(localized.challenge).toBe("Max feels his face getting hot. What does Max do next?");
  });

  it('reports translation coverage per supported base language', () => {
    const coverage = getThinkFeelTranslationCoverage();
    expect(coverage.en).toBe(allConsequenceQuestions.length);
    expect(coverage.es).toBeGreaterThan(0);
    expect(coverage.fr).toBeGreaterThan(0);
  });

  it('checks translation availability using base-language resolution', () => {
    expect(hasThinkFeelTranslation('empathy-001', 'es-ES')).toBe(true);
    expect(hasThinkFeelTranslation('consequence-easy-3', 'fr-CA')).toBe(true);
    expect(hasThinkFeelTranslation('empathy-001', 'pt-BR')).toBe(false);
  });
});

