/**
 * Consequence-Based Question Types - Per MASTER_DESIGN_FRAMEWORK
 *
 * REPLACES: Binary isCorrect: boolean
 * WITH: Gradient helpfulness: 1-5 and visible consequences
 *
 * Framework Quote: "Decisions must have visible consequences, not right/wrong labels"
 * Framework Quote: "Consequence over Correction"
 */

import type { LocalizedString } from './localizedString';

/**
 * Text field that supports both LocalizedString (full i18n) and plain English strings.
 * ⚠️ TEMPORARY: This union allows backward compatibility during migration to full LocalizedString.
 * After i18n migration is complete, this should be removed in favor of strict LocalizedString.
 *
 * Target state (after migration): All fields use LocalizedString { en, hi, es }
 * Current state: Mixed - some files have LocalizedString, others have plain English strings
 */
export type TextContent = LocalizedString | string;

// Emotion types for character reactions
export type EmotionType =
  | 'happy'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'calm'
  | 'frustrated'
  | 'relieved'
  | 'worried'
  | 'proud'
  | 'confused'
  | 'conflicted'  // For complex moral/social dilemmas (ages 11+)
  | 'nervous'     // For anxiety-inducing situations
  | 'guilty'      // For ethical/moral conflicts
  | 'anxious'     // Similar to worried but more intense
  | 'determined'  // For goal-oriented, motivated states
  | 'regretful'   // For reflecting on poor choices
  | 'hurt'        // For emotional pain from social situations
  | 'overwhelmed'; // For too many commitments/stressors

// How the situation changes after a choice
export type SituationChange = 'improves' | 'stays-same' | 'worsens';

// Skill types (same as existing)
import type { SkillType } from './skillType';

// Age group for content targeting
export type AgeGroup = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

// Difficulty level
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

/**
 * A choice in a consequence-based question
 * REPLACES: { text, isCorrect, feedback, emoji }
 */
export interface ConsequenceChoice {
  /** Unique ID for this choice */
  id: string;

  /** What action the child chooses to take (verb-first language) */
  action: TextContent;

  /** What happens as a result of this choice */
  consequence: {
    /** Immediate outcome text */
    immediate: TextContent;

    /** How the character feels after */
    characterReaction: EmotionType;

    /** Whether the situation got better, worse, or stayed the same */
    situationChange: SituationChange;

    /** Optional: Long-term implication hint */
    longTermHint?: TextContent;
  };

  /** What cognitive pattern this choice demonstrates — internal, not shown to child */
  thinkingPattern: string;

  /**
   * Helpfulness gradient (1-5)
   * REPLACES: isCorrect: boolean
   *
   * 5 = Very helpful - situation improves significantly
   * 4 = Helpful - situation improves somewhat
   * 3 = Neutral - situation stays similar
   * 2 = Less helpful - situation may worsen
   * 1 = Unhelpful - situation worsens
   *
   * NOTE: No choice is "wrong" - just more or less helpful
   */
  helpfulness: 1 | 2 | 3 | 4 | 5;

  /** Emoji for visual representation (optional) */
  emoji?: string;
}

/**
 * Scenario setup for a consequence-based question
 */
export interface Scenario {
  /** The initial situation description */
  setup: TextContent;

  /** Main character's name — proper noun, no translation needed */
  character: string;

  /** Character's initial emotional state */
  emotion: EmotionType;

  /** Optional: Reference to animation/image asset */
  visualAsset?: string;

  /** Optional: Secondary characters involved */
  otherCharacters?: string[];
}

/**
 * Reflection prompt shown after the consequence
 * Per Framework: "Reflection over Repetition"
 */
export interface ReflectionPrompt {
  /** Question to prompt thinking */
  prompt: TextContent;

  /** Pattern or insight to reveal */
  insightToReveal: TextContent;
}

/**
 * Main Consequence-Based Question Structure
 * REPLACES: Question interface with isCorrect options
 */
export interface ConsequenceQuestion {
  /** Unique question ID */
  id: string;

  /** The scenario/story setup */
  scenario: Scenario;

  /** The challenge or decision point */
  challenge: TextContent;

  /** Available choices (typically 3-4) */
  choices: ConsequenceChoice[];

  /** Optional reflection prompt for ages 8+ */
  reflection?: ReflectionPrompt;

  /** Primary skill being practiced (legacy field) */
  skill: SkillType;

  /** Target age group */
  ageGroup: AgeGroup;

  /** Difficulty level */
  difficulty: Difficulty;

  /** Tags for content organization */
  tags?: string[];

  /** Optimal time for this scenario in seconds */
  optimalTimeSeconds?: number;

  // ============================================
  // NEW: Granular Skill Tagging (Phase 1)
  // @see SKILL_BASED_QUESTION_SYSTEM.md
  // ============================================

  /** Main skill category: EQ (Emotional Intelligence) or LOGIC (Logical Reasoning) */
  mainSkill?: 'EQ' | 'LOGIC';

  /** Specific sub-skill being tested (e.g., 'EQ_EMPATHY', 'LOGIC_CAUSE_EFFECT') */
  subSkill?: string;

  /** Competencies tested by this question */
  competencies?: string[];

  /** Question presentation type for this age group */
  questionType?: 'image-choice' | 'drag-drop' | 'yes-no' | 'emotion-face' |
    'scenario-choice' | 'sequence-ordering' | 'pattern-completion' | 'what-next' |
    'multi-step' | 'open-response' | 'strategy-game' | 'what-would-you-do' |
    'case-study' | 'debate' | 'system-diagram' | 'evidence-evaluation' |
    'ethical-dilemma' | 'multi-variable' | 'source-evaluation' | 'argument-construction';

  // ============================================
  // NEW: Translation Support
  // ============================================

  /** Original language this question was created in */
  originalLanguage?: string;

  /** Source of this question */
  source?: 'system' | 'teacher' | 'parent';

  /** Creator ID (for teacher/parent questions) */
  creatorId?: string;
}

/**
 * Result of a consequence-based choice
 */
export interface ConsequenceResult {
  questionId: string;
  choiceId: string;
  helpfulness: 1 | 2 | 3 | 4 | 5;
  thinkingPattern: string;
  decisionTimeMs: number;
  consequenceViewed: boolean;
  reflectionTriggered: boolean;
}

/**
 * Emoji map for character emotions
 */
export const EMOTION_EMOJIS: Record<EmotionType, string> = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  surprised: '😮',
  calm: '😌',
  frustrated: '😤',
  relieved: '😅',
  worried: '😟',
  proud: '🥹',
  confused: '😕',
  conflicted: '😔',  // Torn between options
  nervous: '😰',     // Anxious/uneasy
  guilty: '😞',      // Regretful/ashamed
  anxious: '😨',     // More intense worry
  determined: '😤',  // Resolute/focused
  regretful: '😔',   // Wishing things were different
  hurt: '💔',        // Emotionally wounded
  overwhelmed: '😵', // Too much to handle
};

/**
 * Situation change indicators
 */
export const SITUATION_INDICATORS: Record<SituationChange, { emoji: string; label: string; color: string }> = {
  improves: { emoji: '↗️', label: 'Improved', color: 'text-emerald-600' },
  'stays-same': { emoji: '➡️', label: 'Same', color: 'text-amber-600' },
  worsens: { emoji: '↘️', label: 'Harder', color: 'text-orange-600' },
};

/**
 * Helper: Convert helpfulness score to feedback category
 * Per Framework: "Information over Evaluation"
 */
export const getHelpfulnessCategory = (helpfulness: 1 | 2 | 3 | 4 | 5): {
  category: 'very-helpful' | 'helpful' | 'neutral' | 'less-helpful' | 'challenging';
  message: string;
} => {
  switch (helpfulness) {
    case 5:
      return { category: 'very-helpful', message: 'This choice helped a lot!' };
    case 4:
      return { category: 'helpful', message: 'This choice helped.' };
    case 3:
      return { category: 'neutral', message: 'The situation stayed similar.' };
    case 2:
      return { category: 'less-helpful', message: 'This made things a bit harder.' };
    case 1:
      return { category: 'challenging', message: 'This made things more difficult.' };
  }
};

/**
 * Helper: Check if a choice is "helpful enough" (replaces isCorrect)
 * Used for tracking progress, NOT for showing to child
 */
export const isHelpfulChoice = (helpfulness: 1 | 2 | 3 | 4 | 5): boolean => {
  return helpfulness >= 4;
};
