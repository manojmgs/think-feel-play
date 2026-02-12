/*
 * LanguageBee Tier-0 Coverage Audit
 *
 * Contract:
 * - Input: none (reads in-repo Tier-0 words + sentence templates)
 * - Output: console report
 * - Success: identifies missing words and words missing sentence templates
 */

import { TIER_0_WORDS } from '@/data/languagebee/foundationWords';
import { getWordsWithTemplates } from '@/data/languagebee/sentenceTemplates';

function main() {
  const tier0Ids = new Set(TIER_0_WORDS.map((w) => w.id));
  const tier0Terms = new Set(TIER_0_WORDS.map((w) => w.term.toLowerCase()));

  const templates = new Set(getWordsWithTemplates());

  const idsMissingTemplates = [...tier0Ids].filter((id) => !templates.has(id));

  const emotionIds = TIER_0_WORDS.filter((w) => w.category === 'emotion').map((w) => w.id);
  const emotionTermSet = new Set(emotionIds.map((id) => id.toLowerCase()));

  console.log('=== LanguageBee Tier-0 Audit ===');
  console.log('Tier-0 word count:', TIER_0_WORDS.length);
  console.log('Unique terms:', tier0Terms.size);

  console.log('\nSentence templates coverage:');
  console.log('Words with templates:', templates.size);
  console.log('Words missing templates:', idsMissingTemplates.length);
  if (idsMissingTemplates.length) {
    console.log('Missing templates for:', idsMissingTemplates.join(', '));
  }

  console.log('\nEmotion words in Tier-0 (foundationWords.ts):', emotionIds.length);
  console.log('Emotion ids:', emotionIds.join(', '));

  // Note: emotionScenarios.ts currently includes additional emotion words beyond Tier-0.
  // We only report it here so devs can align it to WORD_PRIORITY_INSTRUCTIONS.md.
  console.log('\nNOTE: Ensure EmotionMatchingGame uses ONLY Tier-0 emotion words.');
  console.log('Tier-0 emotion set:', [...emotionTermSet].join(', '));
}

main();
