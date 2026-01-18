/**
 * Consequence-Based Question Types - Per MASTER_DESIGN_FRAMEWORK
 *
 * REPLACES: Binary isCorrect: boolean
 * WITH: Gradient helpfulness: 1-5 and visible consequences
 *
 * Framework Quote: "Decisions must have visible consequences, not right/wrong labels"
 * Framework Quote: "Consequence over Correction"
 */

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
  | 'confused';

// How the situation changes after a choice
export type SituationChange = 'improves' | 'stays-same' | 'worsens';

// Skill types (same as existing)
export type SkillType = 'emotion' | 'logic' | 'empathy' | 'problem-solving';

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
  action: string;

  /** What happens as a result of this choice */
  consequence: {
    /** Immediate outcome text */
    immediate: string;

    /** How the character feels after */
    characterReaction: EmotionType;

    /** Whether the situation got better, worse, or stayed the same */
    situationChange: SituationChange;

    /** Optional: Long-term implication hint */
    longTermHint?: string;
  };

  /** What cognitive pattern this choice demonstrates */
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
  setup: string;

  /** Main character's name */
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
  prompt: string;

  /** Pattern or insight to reveal */
  insightToReveal: string;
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
  challenge: string;

  /** Available choices (typically 3-4) */
  choices: ConsequenceChoice[];

  /** Optional reflection prompt for ages 8+ */
  reflection?: ReflectionPrompt;

  /** Primary skill being practiced */
  skill: SkillType;

  /** Target age group */
  ageGroup: AgeGroup;

  /** Difficulty level */
  difficulty: Difficulty;

  /** Tags for content organization */
  tags?: string[];

  /** Optimal time for this scenario in seconds */
  optimalTimeSeconds?: number;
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
