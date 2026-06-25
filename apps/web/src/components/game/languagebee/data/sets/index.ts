// @languagebee-mode
/**
 * LanguageBee — Question Set Definitions
 *
 * LanguageBee sets are WORD-BASED, not scenario-based like Logic/EQ modules.
 * Each set = 5 words from a topic, forming a themed vocabulary mini-session.
 *
 * ── HOW LANGUAGEBEE SETS WORK ──────────────────────────────────────────────
 *
 * Structure:
 *   CEFR Level (A1/A2/B1/B2/C1) × Topic (colours/animals/...) × Age Band × Set Index
 *
 * Example:
 *   languagebee:LANG_VOCAB_A1:3-5:0  →  "Colours Discovery" (5 colour words)
 *   languagebee:LANG_VOCAB_A1:3-5:1  →  "Animal Friends" (5 animal words)
 *   languagebee:LANG_VOCAB_A1:3-5:2  →  "My Family" (5 family words)
 *
 * Each set contains 5 word IDs. The game engine uses these to:
 * - Present flashcard → match → quiz sequences
 * - Track which words the child has seen (non-repetition)
 * - Progress through topics within a CEFR level
 *
 * ── CUSTOM WORD SETS (Parent/Teacher) ──────────────────────────────────────
 *
 * Parents/teachers can provide 200-300 custom words.
 * The system auto-generates sets of 5 from those words:
 * - Groups words by topic (or creates "custom" topic)
 * - Creates QuestionSetDefinition entries with source='parent'|'teacher'
 * - These sets are merged via SetRegistry at session start
 * - Custom sets take priority over system sets (kids learn family-relevant words first)
 *
 * ── AGE-BAND PROGRESSION ───────────────────────────────────────────────────
 *
 * Forward: All A1 topics done for 3-5 → advance to A1 topics for 5-7 age band
 *          (same CEFR level, harder game mechanics for older kids)
 *          All A1 done across bands → unlock A2
 *
 * Backward: Struggling at A2 → fall back to A1 'hard' difficulty
 *           (same words but with harder game: immersion mode, timed)
 *
 * This mirrors AgeBandAdvisor logic already in the system.
 *
 * @see MODULE_BIBLE §Content Coverage Golden Rule
 * @see copilot-instructions.md §5-Sets-Per-Sub-Skill Rule
 * @see QuestionSetSelector.selectWithProgression for advance/fallback
 */

import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';
import { generateSetId } from '@pequemente/pedagogy/question-set/types';

const MODULE_ID = 'languagebee';

// ── Sub-Skill IDs for LanguageBee ─────────────────────────────────────────────
// These map CEFR levels to the set system's subSkillId concept.
// Each CEFR level is treated as a "sub-skill" for set management purposes.

/**
 * LanguageBee sub-skill IDs (one per CEFR level).
 * Used in set definitions and age-gating.
 */
export const LANG_SUB_SKILLS = {
  LANG_VOCAB_A1: 'LANG_VOCAB_A1',
  LANG_VOCAB_A2: 'LANG_VOCAB_A2',
  LANG_VOCAB_B1: 'LANG_VOCAB_B1',
  LANG_VOCAB_B2: 'LANG_VOCAB_B2',
  LANG_VOCAB_C1: 'LANG_VOCAB_C1',
} as const;

/**
 * Minimum age for each LanguageBee sub-skill (CEFR level).
 * Aligned with CEFR age recommendations and AGE_COGNITIVE_PROFILES.
 */
export const LANG_SUBSKILL_MIN_AGE: Record<string, number> = {
  LANG_VOCAB_A1: 3,   // Basic vocabulary — all ages
  LANG_VOCAB_A2: 5,   // Extended vocabulary — age 5+
  LANG_VOCAB_B1: 8,   // Intermediate — age 8+
  LANG_VOCAB_B2: 11,  // Upper intermediate — age 11+
  LANG_VOCAB_C1: 14,  // Advanced — age 14+
};

// ── A1 Sets — Ages 3+ ────────────────────────────────────────────────────────

export const a1Sets: QuestionSetDefinition[] = [
  // Set 0: Colours (3-5)
  {
    id: generateSetId(MODULE_ID, 'LANG_VOCAB_A1', '3-5', 0),
    moduleId: MODULE_ID,
    subSkillId: 'LANG_VOCAB_A1',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 0,
    theme: { en: 'Rainbow World — Colours Discovery' },
    cognitiveObjective: { en: 'Learn basic colour words in target language with visual association' },
    questionIds: [
      // 5 colour word IDs from A1_COLOURS_WORDS
      // TODO: Q1-Q5 — map to actual LangWord IDs from colours.ts
      'lb-a1-colours-001', 'lb-a1-colours-002', 'lb-a1-colours-003',
      'lb-a1-colours-004', 'lb-a1-colours-005',
    ],
    pedagogyTags: ['visual-vocabulary', 'colour-association', 'concrete-object'],
  },
  // Set 1: Animals (3-5)
  {
    id: generateSetId(MODULE_ID, 'LANG_VOCAB_A1', '3-5', 1),
    moduleId: MODULE_ID,
    subSkillId: 'LANG_VOCAB_A1',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 1,
    theme: { en: 'Animal Friends — Farm & Jungle' },
    cognitiveObjective: { en: 'Learn animal names with sound and emoji associations' },
    questionIds: [
      'lb-a1-animals-001', 'lb-a1-animals-002', 'lb-a1-animals-003',
      'lb-a1-animals-004', 'lb-a1-animals-005',
    ],
    pedagogyTags: ['visual-vocabulary', 'animal-sounds', 'multisensory'],
  },
  // Set 2: Family (3-5)
  {
    id: generateSetId(MODULE_ID, 'LANG_VOCAB_A1', '3-5', 2),
    moduleId: MODULE_ID,
    subSkillId: 'LANG_VOCAB_A1',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 2,
    theme: { en: 'My Family — People Around Me' },
    cognitiveObjective: { en: 'Learn family member words with personal connection' },
    questionIds: [
      'lb-a1-family-001', 'lb-a1-family-002', 'lb-a1-family-003',
      'lb-a1-family-004', 'lb-a1-family-005',
    ],
    pedagogyTags: ['personal-relevance', 'relationship-vocabulary', 'emotional-connection'],
  },
  // Set 3: Numbers (3-5)
  {
    id: generateSetId(MODULE_ID, 'LANG_VOCAB_A1', '3-5', 3),
    moduleId: MODULE_ID,
    subSkillId: 'LANG_VOCAB_A1',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 3,
    theme: { en: 'Counting Fun — Numbers 1-5' },
    cognitiveObjective: { en: 'Learn numbers 1-5 in target language with counting activities' },
    questionIds: [
      'lb-a1-numbers-001', 'lb-a1-numbers-002', 'lb-a1-numbers-003',
      'lb-a1-numbers-004', 'lb-a1-numbers-005',
    ],
    pedagogyTags: ['number-vocabulary', 'counting', 'sequential-learning'],
  },
  // Set 4: Greetings (3-5)
  {
    id: generateSetId(MODULE_ID, 'LANG_VOCAB_A1', '3-5', 4),
    moduleId: MODULE_ID,
    subSkillId: 'LANG_VOCAB_A1',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 4,
    theme: { en: 'Hello & Goodbye — Social Words' },
    cognitiveObjective: { en: 'Learn basic greetings and polite expressions' },
    questionIds: [
      'lb-a1-greetings-001', 'lb-a1-greetings-002', 'lb-a1-greetings-003',
      'lb-a1-greetings-004', 'lb-a1-greetings-005',
    ],
    pedagogyTags: ['social-vocabulary', 'greetings', 'cultural-awareness'],
  },

  // ── A1 for 5-7 age band (same words, harder game mechanics) ──
  {
    id: generateSetId(MODULE_ID, 'LANG_VOCAB_A1', '6-7', 0),
    moduleId: MODULE_ID,
    subSkillId: 'LANG_VOCAB_A1',
    ageBand: '6-7',
    difficulty: 'medium',
    setIndex: 0,
    theme: { en: 'Colour Master — Shades & Tones' },
    cognitiveObjective: { en: 'Reinforce colour vocabulary with matching and spelling activities' },
    questionIds: [
      'lb-a1-colours-006', 'lb-a1-colours-007', 'lb-a1-colours-008',
      'lb-a1-colours-009', 'lb-a1-colours-010',
    ],
    pedagogyTags: ['visual-vocabulary', 'spelling-support', 'colour-extension'],
  },
  // TODO: Sets 1-4 for LANG_VOCAB_A1:5-7 (body, classroom, food-basics, mixed review)

  // TODO: A1 for 8-10 (review level with compare mode)
];

// ── A2 Sets — Ages 5+ ────────────────────────────────────────────────────────

export const a2Sets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'LANG_VOCAB_A2', '6-7', 0),
    moduleId: MODULE_ID,
    subSkillId: 'LANG_VOCAB_A2',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 0,
    theme: { en: 'Daily Routines — My Day' },
    cognitiveObjective: { en: 'Learn daily routine words: wake up, eat, sleep, play, study' },
    questionIds: [
      'lb-a2-routines-001', 'lb-a2-routines-002', 'lb-a2-routines-003',
      'lb-a2-routines-004', 'lb-a2-routines-005',
    ],
    pedagogyTags: ['routine-vocabulary', 'temporal-sequence', 'daily-life'],
  },
  // TODO: Sets 1-4 for A2:5-7 (feelings, school, home, weather)
  // TODO: A2 for 8-10 (extended topics with harder games)
];

// ── B1 Sets — Ages 8+ ────────────────────────────────────────────────────────

export const b1Sets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'LANG_VOCAB_B1', '8-10', 0),
    moduleId: MODULE_ID,
    subSkillId: 'LANG_VOCAB_B1',
    ageBand: '8-10',
    difficulty: 'medium',
    setIndex: 0,
    theme: { en: 'World Traveller — Places & Transport' },
    cognitiveObjective: { en: 'Learn travel vocabulary: countries, transport, directions' },
    questionIds: [
      'lb-b1-travel-001', 'lb-b1-travel-002', 'lb-b1-travel-003',
      'lb-b1-travel-004', 'lb-b1-travel-005',
    ],
    pedagogyTags: ['travel-vocabulary', 'cultural-context', 'compare-mode'],
  },
  // TODO: Sets 1-4 for B1:8-10 (technology, environment, community, health)
  // TODO: B1 for 11-13 (culture + abstract extensions)
];

// ── B2 Sets — Ages 11+ ───────────────────────────────────────────────────────
// TODO: B2 sets for 11-13 and 14-17

// ── C1 Sets — Ages 14+ ───────────────────────────────────────────────────────
// TODO: C1 sets for 14-17

// ── Combined Export ───────────────────────────────────────────────────────────

/**
 * All system-authored question set definitions for LanguageBee.
 *
 * @compliance MODULE_BIBLE — every module MUST export QUESTION_SET_DEFINITIONS
 */
export const QUESTION_SET_DEFINITIONS: readonly QuestionSetDefinition[] = [
  ...a1Sets,
  ...a2Sets,
  ...b1Sets,
];

/**
 * Get all complete sets (with exactly 5 questions).
 */
export function getCompleteSets(): QuestionSetDefinition[] {
  const REQUIRED_QUESTIONS = 5;
  return QUESTION_SET_DEFINITIONS.filter(s => s.questionIds.length >= REQUIRED_QUESTIONS);
}

/**
 * Coverage audit: count sets per sub-skill per age-band.
 */
export function getSetCoverageAudit(): Record<string, Record<string, number>> {
  const audit: Record<string, Record<string, number>> = {};
  for (const set of QUESTION_SET_DEFINITIONS) {
    if (!audit[set.subSkillId]) audit[set.subSkillId] = {};
    audit[set.subSkillId][set.ageBand] = (audit[set.subSkillId][set.ageBand] || 0) + 1;
  }
  return audit;
}

// ── Custom Word Set Generator ─────────────────────────────────────────────────

/**
 * Generate QuestionSetDefinitions from a parent/teacher's custom word list.
 *
 * Takes 200-300 raw words and creates sets of 5, grouped by topic.
 * Each generated set follows the same QuestionSetDefinition contract.
 *
 * @param wordIds - Array of LangWord IDs provided by parent/teacher
 * @param creatorId - Profile ID of the parent/teacher
 * @param source - 'teacher' or 'parent'
 * @param ageBand - Target age band for the child
 * @param cefrLevel - CEFR level these words belong to
 * @returns Generated QuestionSetDefinition array (one per 5 words)
 *
 * @example
 * ```typescript
 * const customSets = generateCustomWordSets(
 *   parentWordIds,       // 200 word IDs
 *   'parent-abc123',
 *   'parent',
 *   '6-7',
 *   'A1',
 * );
 * // Returns 40 sets of 5 words each
 * registry.registerCustomSets(customSets);
 * ```
 */
export function generateCustomWordSets(
  wordIds: readonly string[],
  creatorId: string,
  source: 'teacher' | 'parent',
  ageBand: string,
  cefrLevel: string,
): QuestionSetDefinition[] {
  const WORDS_PER_SET = 5;
  const subSkillId = `LANG_VOCAB_${cefrLevel}`;
  const sets: QuestionSetDefinition[] = [];

  for (let i = 0; i < wordIds.length; i += WORDS_PER_SET) {
    const chunk = wordIds.slice(i, i + WORDS_PER_SET);
    if (chunk.length < WORDS_PER_SET) break; // Don't create partial sets

    const setIndex = Math.floor(i / WORDS_PER_SET);
    const setId = `custom:${creatorId}:${MODULE_ID}:${subSkillId}:${ageBand}:${setIndex}`;

    sets.push({
      id: setId,
      moduleId: MODULE_ID,
      subSkillId,
      ageBand,
      difficulty: 'easy',
      setIndex: 1000 + setIndex, // High setIndex so system sets come first
      theme: { en: `Custom Words — Set ${setIndex + 1}` },
      cognitiveObjective: { en: `Practice vocabulary selected by ${source}` },
      questionIds: chunk,
      pedagogyTags: ['custom-vocabulary', `${source}-authored`],
      source,
      createdBy: creatorId,
      priority: source === 'teacher' ? 1 : 2,
    });
  }

  return sets;
}

