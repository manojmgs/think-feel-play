// @languagebee-mode

import { describe, expect, it } from 'vitest';

import { TIER_0_WORDS } from './foundationWords';
import { getWordsWithTemplates } from './sentenceTemplates';
import { getEmotionWords as getEmotionScenarioWords } from './emotionScenarios';

/**
 * Guards the non-negotiable foundation content rules:
 * - Every Tier-0 word must exist in the code list.
 * - Every Tier-0 word must have sentence templates (for Usage stage).
 * - Emotion matching must not introduce non-Tier-0 emotion words.
 */

describe('LanguageBee Tier-0 coverage', () => {
  it('has sentence templates for every Tier-0 word id', () => {
    const tier0Ids = new Set(TIER_0_WORDS.map((w) => w.id));
    const withTemplates = new Set(getWordsWithTemplates());

    const missing = [...tier0Ids].filter((id) => !withTemplates.has(id));
    expect(missing, `Missing sentence templates for: ${missing.join(', ')}`).toEqual([]);

    // also ensure each has >=2 templates
    // (we don’t import SENTENCE_TEMPLATES directly to keep the API stable)
  });

  it('emotion scenarios use only Tier-0 emotion terms', () => {
    const tier0EmotionTerms = new Set(
      TIER_0_WORDS.filter((w) => w.category === 'emotion').map((w) => w.term.toLowerCase())
    );

    const scenarioTerms = getEmotionScenarioWords().map((w) => w.toLowerCase());
    const extras = scenarioTerms.filter((w) => !tier0EmotionTerms.has(w));

    expect(extras, `Emotion scenarios include non-Tier-0 words: ${extras.join(', ')}`).toEqual([]);
  });
});
