/**
 * Skills Configuration — Web App Layer
 *
 * UI-specific skill metadata: display names, icons, colors, game routes,
 * competency text, and age-band pre-computations.
 *
 * ID constants and pure taxonomy accessors are imported from the package:
 * @see @pequemente/config/skills
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 2: Skill Taxonomy
 */

import { AGE_GROUPS, type AgeGroupValue } from './questionConfig';

// Re-export taxonomy IDs + types so existing app imports keep working
// without touching the 9 files that import from this path.
export {
  MAIN_SKILLS,
  EQ_SUB_SKILLS,
  LOGIC_SUB_SKILLS,
  ALL_EQ_SUB_SKILLS,
  ALL_LOGIC_SUB_SKILLS,
  ALL_SUB_SKILLS,
  type MainSkillId,
  type EQSubSkillId,
  type LogicSubSkillId,
  type SubSkillId,
} from '@pequemente/config/skills';

import {
  MAIN_SKILLS,
  EQ_SUB_SKILLS,
  LOGIC_SUB_SKILLS,
  ALL_EQ_SUB_SKILLS,
  ALL_LOGIC_SUB_SKILLS,
  type MainSkillId,
  type EQSubSkillId,
  type LogicSubSkillId,
  type SubSkillId,
} from '@pequemente/config/skills';

// Re-export AgeBand from the canonical package so consumers keep working.
export {
  type AgeBand,
  AGE_BAND_INFO,
  getAgeBandFromAge,
} from '@pequemente/config/ageBands';

import { type AgeBand, getAgeBandFromAge as _getAgeBand, AGE_BAND_ORDER } from '@pequemente/config/ageBands';

/** Ordered AgeBand array (UI display order). */
/** Use canonical order exported by @pequemente/config */
export const AGE_BANDS: AgeBand[] = AGE_BAND_ORDER;

/** Human-readable labels for each age band. */
export const AGE_BAND_LABELS: Record<AgeBand, string> = {
  '3-5': 'Explorers (3-5)',
  '6-7': 'Causal Thinkers (5-7)',
  '8-10': 'Strategic Planners (8-10)',
  '11-13': 'Systems Thinkers (11-13)',
  '14-18': 'Mastery (14-17)',
};


// ============================================================================
// MAIN SKILL UI METADATA (display, colors, icons — app layer only)
// IDs are imported from @pequemente/config/skills above.
// ============================================================================

export const MAIN_SKILL_DISPLAY_NAMES: Record<MainSkillId, string> = {
  [MAIN_SKILLS.EQ]: 'Emotional Intelligence',
  [MAIN_SKILLS.LOGIC]: 'Logical Reasoning',
  [MAIN_SKILLS.CREATIVITY]: 'Creativity',
  [MAIN_SKILLS.EXEC]: 'Executive Function',
};

export const MAIN_SKILL_DESCRIPTIONS: Record<MainSkillId, string> = {
  [MAIN_SKILLS.EQ]: 'Social-emotional learning and empathy development',
  [MAIN_SKILLS.LOGIC]: 'Critical thinking, problem-solving, and reasoning',
  [MAIN_SKILLS.CREATIVITY]: 'Divergent thinking, imagination, and creative problem-solving',
  [MAIN_SKILLS.EXEC]: 'Task initiation, planning, focus, and follow-through',
};

export const MAIN_SKILL_GAME_MODES: Record<MainSkillId, string> = {
  [MAIN_SKILLS.EQ]: 'think-feel',
  [MAIN_SKILLS.LOGIC]: 'logic-detectives',
  [MAIN_SKILLS.CREATIVITY]: 'creative-lab',
  [MAIN_SKILLS.EXEC]: 'focus-arena',
};

export const MAIN_SKILL_COLORS: Record<MainSkillId, string> = {
  [MAIN_SKILLS.EQ]: 'bg-purple-500/10 text-purple-600',
  [MAIN_SKILLS.LOGIC]: 'bg-blue-500/10 text-blue-600',
  [MAIN_SKILLS.CREATIVITY]: 'bg-amber-500/10 text-amber-600',
  [MAIN_SKILLS.EXEC]: 'bg-emerald-500/10 text-emerald-600',
};

export const MAIN_SKILL_ICONS: Record<MainSkillId, string> = {
  [MAIN_SKILLS.EQ]: '💜',
  [MAIN_SKILLS.LOGIC]: '🧠',
  [MAIN_SKILLS.CREATIVITY]: '💡',
  [MAIN_SKILLS.EXEC]: '🎯',
};

// ============================================================================
// EQ SUB-SKILL UI DETAILS (display metadata — app layer only)
// IDs (EQ_SUB_SKILLS, EQSubSkillId) come from @pequemente/config/skills.
// ============================================================================


export const EQ_SUB_SKILL_DETAILS: Record<EQSubSkillId, {
  name: string;
  description: string;
  icon: string;
  minAge: number;
  maxAge: number;
  competencies: string[];
}> = {
  [EQ_SUB_SKILLS.MINDFULNESS]: {
    name: 'Mindfulness & Body Awareness',
    description: 'Noticing body signals and the present moment without judgement',
    icon: '🧘',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Notice physical sensations (tight chest, fast heartbeat)',
      'Use a simple breathing or grounding technique',
      'Pause before reacting to a trigger',
      'Observe thoughts without immediately acting on them',
    ],
  },
  [EQ_SUB_SKILLS.EMOTION_AWARENESS]: {
    name: 'Emotion Awareness/Vocabulary',
    description: 'Identify emotions, facial expressions, emotion words',
    icon: '😊',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Identify basic emotions (happy, sad, angry, scared)',
      'Recognize facial expressions',
      'Use emotion vocabulary',
      'Connect body sensations to emotions',
    ],
  },
  [EQ_SUB_SKILLS.SELF_AWARENESS]: {
    name: 'Self-Awareness',
    description: 'Personal feelings, triggers, strengths, identity',
    icon: '🪞',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Identify personal feelings',
      'Recognize personal triggers',
      'Understand personal strengths',
      'Develop sense of identity',
    ],
  },
  [EQ_SUB_SKILLS.EMOTION_UNDERSTANDING]: {
    name: 'Emotion Understanding',
    description: 'Cause-effect of emotions, predicting feelings',
    icon: '🎭',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Understand cause-effect of emotions',
      'Predict how situations affect feelings',
      'Recognize mixed emotions',
      'Understand emotion intensity',
    ],
  },
  [EQ_SUB_SKILLS.SELF_REGULATION]: {
    name: 'Self-Regulation',
    description: 'Calming strategies, coping, impulse control',
    icon: '🧘',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Use calming strategies',
      'Practice coping skills',
      'Control impulses',
      'Delay gratification',
    ],
  },
  [EQ_SUB_SKILLS.EMPATHY]: {
    name: 'Empathy & Perspective-Taking',
    description: 'Understanding others feelings, viewpoints',
    icon: '🤝',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Recognize others emotions',
      'Take others perspective',
      'Show compassion',
      'Respond to others needs',
    ],
  },
  [EQ_SUB_SKILLS.SOCIAL_SKILLS]: {
    name: 'Social Skills & Communication',
    description: 'Cooperation, sharing, I statements',
    icon: '💬',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Cooperate with others',
      'Share and take turns',
      'Use I statements',
      'Listen actively',
    ],
  },
  [EQ_SUB_SKILLS.CONFLICT_RESOLUTION]: {
    name: 'Conflict Resolution',
    description: 'Problem-solving in conflicts, repair',
    icon: '🕊️',
    minAge: 8,
    maxAge: 17,
    competencies: [
      'Identify conflict sources',
      'Generate solutions',
      'Negotiate and compromise',
      'Repair relationships',
    ],
  },
  [EQ_SUB_SKILLS.RELATIONSHIPS]: {
    name: 'Relationships & Boundaries',
    description: 'Healthy relationships, consent, boundaries',
    icon: '💕',
    minAge: 11,
    maxAge: 17,
    competencies: [
      'Build healthy relationships',
      'Set personal boundaries',
      'Understand consent',
      'Recognize unhealthy patterns',
    ],
  },
  [EQ_SUB_SKILLS.ETHICS]: {
    name: 'Ethics & Values',
    description: 'Moral dilemmas, social responsibility',
    icon: '⚖️',
    minAge: 11,
    maxAge: 17,
    competencies: [
      'Analyze moral dilemmas',
      'Consider social responsibility',
      'Evaluate ethical choices',
      'Develop personal values',
    ],
  },
  [EQ_SUB_SKILLS.RESILIENCE]: {
    name: 'Resilience & Mental Health',
    description: 'Stress management, seeking help, habits',
    icon: '💪',
    minAge: 11,
    maxAge: 17,
    competencies: [
      'Manage stress effectively',
      'Seek help when needed',
      'Build healthy habits',
      'Recover from setbacks',
    ],
  },
};

// ============================================================================
// LOGIC SUB-SKILL UI DETAILS (display metadata — app layer only)
// IDs (LOGIC_SUB_SKILLS, LogicSubSkillId) come from @pequemente/config/skills.
// NOTE: v1.1 taxonomy adds LOGIC_SORTING, LOGIC_SEQUENCING, LOGIC_PERSPECTIVE_SHIFT
//       — add UI detail records for those three when content is authored.
// ============================================================================


export const LOGIC_SUB_SKILL_DETAILS: Record<LogicSubSkillId, {
  name: string;
  description: string;
  icon: string;
  minAge: number;
  maxAge: number;
  competencies: string[];
}> = {
  [LOGIC_SUB_SKILLS.CLASSIFICATION]: {
    name: 'Classification & Categorization',
    description: 'Sorting, grouping, hierarchies',
    icon: '🗂️',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Sort objects by attributes',
      'Group similar items',
      'Understand hierarchies',
      'Create classification rules',
    ],
  },
  [LOGIC_SUB_SKILLS.PATTERNS]: {
    name: 'Patterns & Sequences',
    description: 'ABAB patterns, number patterns, rules',
    icon: '🔢',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Recognize simple patterns',
      'Complete sequences',
      'Identify pattern rules',
      'Create new patterns',
    ],
  },
  [LOGIC_SUB_SKILLS.COMPARING]: {
    name: 'Comparing & Ordering',
    description: 'Size, quantity, ordering items',
    icon: '📏',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Compare sizes and quantities',
      'Order items by attribute',
      'Use comparison vocabulary',
      'Make quantitative judgments',
    ],
  },
  [LOGIC_SUB_SKILLS.CAUSE_EFFECT]: {
    name: 'Cause & Effect',
    description: 'Predicting outcomes, consequences',
    icon: '🔗',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Identify cause-effect relationships',
      'Predict outcomes',
      'Understand consequences',
      'Chain multiple causes/effects',
    ],
  },
  [LOGIC_SUB_SKILLS.CONDITIONAL]: {
    name: 'If-Then & Conditional Reasoning',
    description: 'Conditional rules, predictions',
    icon: '🔀',
    minAge: 5,
    maxAge: 17,
    competencies: [
      'Understand if-then statements',
      'Apply conditional rules',
      'Make conditional predictions',
      'Identify rule exceptions',
    ],
  },
  [LOGIC_SUB_SKILLS.PROBLEM_SOLVING]: {
    name: 'Problem Solving',
    description: 'Multi-step, generate solutions',
    icon: '💡',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Break down problems',
      'Generate multiple solutions',
      'Evaluate solution effectiveness',
      'Apply step-by-step approach',
    ],
  },
  [LOGIC_SUB_SKILLS.DEDUCTIVE]: {
    name: 'Deductive Reasoning',
    description: 'General rules → specific cases',
    icon: '🎯',
    minAge: 8,
    maxAge: 17,
    competencies: [
      'Apply general rules to specifics',
      'Draw logical conclusions',
      'Identify valid deductions',
      'Test hypotheses against rules',
    ],
  },
  [LOGIC_SUB_SKILLS.INDUCTIVE]: {
    name: 'Inductive Reasoning',
    description: 'Examples → generalizations',
    icon: '🔍',
    minAge: 8,
    maxAge: 17,
    competencies: [
      'Generalize from examples',
      'Form hypotheses from data',
      'Identify trends',
      'Make probabilistic inferences',
    ],
  },
  [LOGIC_SUB_SKILLS.SYSTEMS]: {
    name: 'Systems Thinking',
    description: 'Interconnected parts, feedback loops',
    icon: '🔄',
    minAge: 11,
    maxAge: 17,
    competencies: [
      'Identify system components',
      'Understand feedback loops',
      'Predict system behavior',
      'Analyze interconnections',
    ],
  },
  [LOGIC_SUB_SKILLS.CRITICAL]: {
    name: 'Critical Thinking & Argument',
    description: 'Fact vs opinion, bias, evidence',
    icon: '🧐',
    minAge: 11,
    maxAge: 17,
    competencies: [
      'Distinguish fact from opinion',
      'Identify bias',
      'Evaluate evidence quality',
      'Analyze arguments',
    ],
  },
  [LOGIC_SUB_SKILLS.HYPOTHESIS]: {
    name: 'Hypothesis Testing & Scientific',
    description: 'Experiments, data interpretation',
    icon: '🔬',
    minAge: 11,
    maxAge: 17,
    competencies: [
      'Form testable hypotheses',
      'Design simple experiments',
      'Interpret data',
      'Draw evidence-based conclusions',
    ],
  },
  [LOGIC_SUB_SKILLS.STRATEGIC]: {
    name: 'Strategic Planning',
    description: 'Planning ahead, resource estimation',
    icon: '🗺️',
    minAge: 8,
    maxAge: 17,
    competencies: [
      'Plan multiple steps ahead',
      'Estimate resources needed',
      'Consider alternatives',
      'Optimize strategies',
    ],
  },
  [LOGIC_SUB_SKILLS.METACOGNITION]: {
    name: 'Meta-Cognition',
    description: 'Reflecting on thinking, evaluation',
    icon: '🤔',
    minAge: 14,
    maxAge: 17,
    competencies: [
      'Reflect on own thinking',
      'Monitor comprehension',
      'Evaluate learning strategies',
      'Self-correct errors',
    ],
  },
  [LOGIC_SUB_SKILLS.FORMAL]: {
    name: 'Formal Logic & Fallacies',
    description: 'Premises, conclusions, fallacies',
    icon: '📐',
    minAge: 14,
    maxAge: 17,
    competencies: [
      'Identify premises and conclusions',
      'Recognize logical fallacies',
      'Construct valid arguments',
      'Evaluate argument validity',
    ],
  },
  [LOGIC_SUB_SKILLS.NEXT_PATTERNS]: {
    name: 'Next Patterns & Sequences',
    description: 'Predict what comes next in visual, number, and letter patterns',
    icon: '➡️',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Recognize repeating and growing patterns',
      'Predict the next item in a sequence',
      'Find missing steps in a pattern',
    ],
  },
  [LOGIC_SUB_SKILLS.ODD_ONE_OUT]: {
    name: 'Odd One Out',
    description: 'Spot the item that does not belong in a group',
    icon: '🧩',
    minAge: 3,
    maxAge: 17,
    competencies: [
      'Identify a shared rule',
      'Spot the item that breaks the pattern',
      'Explain why one choice does not belong',
    ],
  },
  [LOGIC_SUB_SKILLS.ANALOGIES]: {
    name: 'Analogies',
    description: 'Reason about relationships between pairs',
    icon: '🔁',
    minAge: 5,
    maxAge: 17,
    competencies: [
      'Match relationships between pairs',
      'Recognize similar functional relationships',
      'Complete A is to B as C is to D patterns',
    ],
  },
  [LOGIC_SUB_SKILLS.BLOOD_RELATIONS]: {
    name: 'Blood Relations',
    description: 'Family relationship logic and family tree deduction',
    icon: '👨‍👩‍👧‍👦',
    minAge: 5,
    maxAge: 17,
    competencies: [
      'Interpret family relationship clues',
      'Build simple family trees',
      'Deduce relatives from multi-step descriptions',
    ],
  },
  [LOGIC_SUB_SKILLS.SYLLOGISM]: {
    name: 'Syllogism',
    description: 'Two-premise deduction with categorical logic',
    icon: '📏',
    minAge: 11,
    maxAge: 17,
    competencies: [
      'Follow two-premise logical chains',
      'Draw categorical conclusions',
      'Check whether a conclusion follows from both premises',
    ],
  },
  [LOGIC_SUB_SKILLS.SPATIAL]: {
    name: 'Spatial Logic',
    description: 'Rotation, mirrors, directions, and visual transformations',
    icon: '🧭',
    minAge: 5,
    maxAge: 17,
    competencies: [
      'Reason about left/right and turns',
      'Predict rotated or mirrored shapes',
      'Track position through steps in space',
    ],
  },
  [LOGIC_SUB_SKILLS.CODING_LOGIC]: {
    name: 'Coding Logic',
    description: 'If-then commands, loops, and simple algorithm thinking',
    icon: '👾',
    minAge: 5,
    maxAge: 17,
    competencies: [
      'Follow step-by-step instructions',
      'Understand if-then and loop ideas',
      'Predict outcomes of a simple algorithm',
    ],
  },
  [LOGIC_SUB_SKILLS.DATA_READING]: {
    name: 'Data & Graph Reading',
    description: 'Read simple charts and compare information',
    icon: '📊',
    minAge: 8,
    maxAge: 17,
    competencies: [
      'Read values from charts and graphs',
      'Compare categories using data',
      'Identify trends in simple visual data',
    ],
  },
  [LOGIC_SUB_SKILLS.DECISION_TREE]: {
    name: 'Decision Trees',
    description: 'Choose a path based on a chain of conditions',
    icon: '🌳',
    minAge: 8,
    maxAge: 17,
    competencies: [
      'Follow branches in a decision tree',
      'Apply conditions in order',
      'Predict the final result of branching choices',
    ],
  },
  // ── v1.1 additions — UI detail records pending content authoring ──
  // TODO: add full detail records for these three sub-skills when content ready
  [LOGIC_SUB_SKILLS.SORTING]: {
    name: 'Sorting',
    description: 'Grouping objects by one visible rule (colour, shape, size)',
    icon: '🗂️',
    minAge: 3,
    maxAge: 17,
    competencies: ['Group by a single observable property', 'Separate items that fit vs do not fit a rule'],
  },
  [LOGIC_SUB_SKILLS.SEQUENCING]: {
    name: 'Sequencing',
    description: 'Ordering events or steps into their correct sequence',
    icon: '📋',
    minAge: 4,
    maxAge: 17,
    competencies: ['Order 3 steps of a familiar routine', 'Identify what step is missing from a sequence'],
  },
  [LOGIC_SUB_SKILLS.PERSPECTIVE_SHIFT]: {
    name: 'Perspective Shift',
    description: 'Recognising that the same situation looks different from a different vantage point',
    icon: '🔭',
    minAge: 8,
    maxAge: 17,
    competencies: ['Argue a position opposite to your own belief', 'Recognise that different information leads to different valid conclusions'],
  },
  [LOGIC_SUB_SKILLS.ARGUMENTATION]: {
    name: 'Argumentation',
    description: 'Constructing structured persuasive arguments: claim → evidence → warrant',
    icon: '🗣️',
    minAge: 9,
    maxAge: 17,
    competencies: [
      'State a clear claim',
      'Provide evidence to support a claim',
      'Connect evidence to claim with a warrant (because/since)',
      'Argue both sides of an issue',
    ],
  },
};

// SubSkillId, ALL_EQ_SUB_SKILLS, ALL_LOGIC_SUB_SKILLS, ALL_SUB_SKILLS
// are imported from @pequemente/config/skills and re-exported at the top of this file.

// ============================================================================
// SUB-SKILLS BY AGE BAND
// ============================================================================

/**
 * Get applicable EQ sub-skills for a specific age
 */
export function getEQSubSkillsForAge(age: number): EQSubSkillId[] {
  return ALL_EQ_SUB_SKILLS.filter(skillId => {
    const details = EQ_SUB_SKILL_DETAILS[skillId];
    return age >= details.minAge && age <= details.maxAge;
  });
}

/**
 * Get applicable Logic sub-skills for a specific age
 */
export function getLogicSubSkillsForAge(age: number): LogicSubSkillId[] {
  return ALL_LOGIC_SUB_SKILLS.filter(skillId => {
    const details = LOGIC_SUB_SKILL_DETAILS[skillId];
    return age >= details.minAge && age <= details.maxAge;
  });
}

/**
 * Get all applicable sub-skills for an age, optionally filtered by main skill
 */
export function getSubSkillsForAge(age: number, mainSkill?: MainSkillId): SubSkillId[] {
  if (mainSkill === MAIN_SKILLS.EQ) {
    return getEQSubSkillsForAge(age);
  }
  if (mainSkill === MAIN_SKILLS.LOGIC) {
    return getLogicSubSkillsForAge(age);
  }
  return [...getEQSubSkillsForAge(age), ...getLogicSubSkillsForAge(age)];
}

/**
 * Get sub-skills for a specific age group
 */
export function getSubSkillsForAgeGroup(ageGroup: AgeGroupValue, mainSkill?: MainSkillId): SubSkillId[] {
  // Use middle of age range for filtering
  const ageMap: Record<AgeGroupValue, number> = {
    [AGE_GROUPS.TINY_EXPLORERS]: 4,
    [AGE_GROUPS.EARLY_EXPLORERS]: 6,
    [AGE_GROUPS.YOUNG_THINKERS]: 9,
    [AGE_GROUPS.PRETEENS]: 12,
    [AGE_GROUPS.TEENS]: 15,
  };

  return getSubSkillsForAge(ageMap[ageGroup], mainSkill);
}

/**
 * Pre-computed sub-skills by age band for quick access
 */
export const SUB_SKILLS_BY_AGE_BAND: Record<AgeGroupValue, {
  EQ: EQSubSkillId[];
  LOGIC: LogicSubSkillId[];
  total: number;
}> = {
  [AGE_GROUPS.TINY_EXPLORERS]: {
    EQ: [
      EQ_SUB_SKILLS.EMOTION_AWARENESS,
      EQ_SUB_SKILLS.SELF_AWARENESS,
      EQ_SUB_SKILLS.EMOTION_UNDERSTANDING,
      EQ_SUB_SKILLS.SELF_REGULATION,
      EQ_SUB_SKILLS.EMPATHY,
      EQ_SUB_SKILLS.SOCIAL_SKILLS,
    ],
    LOGIC: [
      LOGIC_SUB_SKILLS.CLASSIFICATION,
      LOGIC_SUB_SKILLS.PATTERNS,
      LOGIC_SUB_SKILLS.COMPARING,
      LOGIC_SUB_SKILLS.CAUSE_EFFECT,
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
    ],
    total: 11,
  },
  [AGE_GROUPS.EARLY_EXPLORERS]: {
    EQ: [
      EQ_SUB_SKILLS.EMOTION_AWARENESS,
      EQ_SUB_SKILLS.SELF_AWARENESS,
      EQ_SUB_SKILLS.EMOTION_UNDERSTANDING,
      EQ_SUB_SKILLS.SELF_REGULATION,
      EQ_SUB_SKILLS.EMPATHY,
      EQ_SUB_SKILLS.SOCIAL_SKILLS,
    ],
    LOGIC: [
      LOGIC_SUB_SKILLS.CLASSIFICATION,
      LOGIC_SUB_SKILLS.PATTERNS,
      LOGIC_SUB_SKILLS.COMPARING,
      LOGIC_SUB_SKILLS.CAUSE_EFFECT,
      LOGIC_SUB_SKILLS.CONDITIONAL,
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
    ],
    total: 12,
  },
  [AGE_GROUPS.YOUNG_THINKERS]: {
    EQ: [
      EQ_SUB_SKILLS.EMOTION_AWARENESS,
      EQ_SUB_SKILLS.SELF_AWARENESS,
      EQ_SUB_SKILLS.EMOTION_UNDERSTANDING,
      EQ_SUB_SKILLS.SELF_REGULATION,
      EQ_SUB_SKILLS.EMPATHY,
      EQ_SUB_SKILLS.SOCIAL_SKILLS,
      EQ_SUB_SKILLS.CONFLICT_RESOLUTION,
    ],
    LOGIC: [
      LOGIC_SUB_SKILLS.CLASSIFICATION,
      LOGIC_SUB_SKILLS.PATTERNS,
      LOGIC_SUB_SKILLS.CAUSE_EFFECT,
      LOGIC_SUB_SKILLS.CONDITIONAL,
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      LOGIC_SUB_SKILLS.DEDUCTIVE,
      LOGIC_SUB_SKILLS.INDUCTIVE,
      LOGIC_SUB_SKILLS.STRATEGIC,
    ],
    total: 15,
  },
  [AGE_GROUPS.PRETEENS]: {
    EQ: [
      EQ_SUB_SKILLS.SELF_AWARENESS,
      EQ_SUB_SKILLS.EMOTION_UNDERSTANDING,
      EQ_SUB_SKILLS.SELF_REGULATION,
      EQ_SUB_SKILLS.EMPATHY,
      EQ_SUB_SKILLS.SOCIAL_SKILLS,
      EQ_SUB_SKILLS.CONFLICT_RESOLUTION,
      EQ_SUB_SKILLS.RELATIONSHIPS,
      EQ_SUB_SKILLS.ETHICS,
      EQ_SUB_SKILLS.RESILIENCE,
    ],
    LOGIC: [
      LOGIC_SUB_SKILLS.PATTERNS,
      LOGIC_SUB_SKILLS.CAUSE_EFFECT,
      LOGIC_SUB_SKILLS.CONDITIONAL,
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      LOGIC_SUB_SKILLS.DEDUCTIVE,
      LOGIC_SUB_SKILLS.INDUCTIVE,
      LOGIC_SUB_SKILLS.SYSTEMS,
      LOGIC_SUB_SKILLS.CRITICAL,
      LOGIC_SUB_SKILLS.HYPOTHESIS,
      LOGIC_SUB_SKILLS.STRATEGIC,
    ],
    total: 19,
  },
  [AGE_GROUPS.TEENS]: {
    EQ: [
      EQ_SUB_SKILLS.SELF_AWARENESS,
      EQ_SUB_SKILLS.SELF_REGULATION,
      EQ_SUB_SKILLS.EMPATHY,
      EQ_SUB_SKILLS.SOCIAL_SKILLS,
      EQ_SUB_SKILLS.CONFLICT_RESOLUTION,
      EQ_SUB_SKILLS.RELATIONSHIPS,
      EQ_SUB_SKILLS.ETHICS,
      EQ_SUB_SKILLS.RESILIENCE,
    ],
    LOGIC: [
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      LOGIC_SUB_SKILLS.DEDUCTIVE,
      LOGIC_SUB_SKILLS.INDUCTIVE,
      LOGIC_SUB_SKILLS.SYSTEMS,
      LOGIC_SUB_SKILLS.CRITICAL,
      LOGIC_SUB_SKILLS.HYPOTHESIS,
      LOGIC_SUB_SKILLS.STRATEGIC,
      LOGIC_SUB_SKILLS.METACOGNITION,
      LOGIC_SUB_SKILLS.FORMAL,
    ],
    total: 17,
  },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get sub-skill details by ID
 */
export function getSubSkillDetails(subSkillId: SubSkillId): {
  name: string;
  description: string;
  icon: string;
  minAge: number;
  maxAge: number;
  competencies: string[];
  mainSkill: MainSkillId;
} {
  if (subSkillId.startsWith('EQ_')) {
    return {
      ...EQ_SUB_SKILL_DETAILS[subSkillId as EQSubSkillId],
      mainSkill: MAIN_SKILLS.EQ,
    };
  }
  return {
    ...LOGIC_SUB_SKILL_DETAILS[subSkillId as LogicSubSkillId],
    mainSkill: MAIN_SKILLS.LOGIC,
  };
}

/**
 * Get the main skill for a sub-skill
 */
export function getMainSkillForSubSkill(subSkillId: SubSkillId): MainSkillId {
  return subSkillId.startsWith('EQ_') ? MAIN_SKILLS.EQ : MAIN_SKILLS.LOGIC;
}

/**
 * Check if a sub-skill is applicable for an age
 */
export function isSubSkillApplicableForAge(subSkillId: SubSkillId, age: number): boolean {
  const details = getSubSkillDetails(subSkillId);
  return age >= details.minAge && age <= details.maxAge;
}

/**
 * Get display name for a sub-skill
 */
export function getSubSkillDisplayName(subSkillId: SubSkillId): string {
  return getSubSkillDetails(subSkillId).name;
}

/**
 * Get competencies for a sub-skill at a specific age level
 */
export function getCompetenciesForSubSkill(
  subSkillId: SubSkillId,
  _ageGroup?: AgeGroupValue
): string[] {
  const details = getSubSkillDetails(subSkillId);
  // Future: Can return age-appropriate subset of competencies
  return details.competencies;
}

// ============================================================================
// GAME SELECTION HELPERS (for Parental Controls)
// ============================================================================

/**
 * Get all valid game IDs from GAME_DEFINITIONS
 */
export function getAllGameIds(): GameTypeId[] {
  return Object.keys(GAME_DEFINITIONS) as GameTypeId[];
}

/**
 * Check if a game ID is valid (exists in GAME_DEFINITIONS)
 */
export function isValidGameId(id: string): id is GameTypeId {
  return id in GAME_DEFINITIONS;
}

/**
 * Get primary skill display names for a game
 */
export function getGamePrimarySkillNames(gameId: GameTypeId): string[] {
  const game = GAME_DEFINITIONS[gameId];
  if (!game) return [];
  return game.primarySkills.map((subSkillId) => getSubSkillDisplayName(subSkillId));
}

/**
 * Get games grouped by UI category for parental controls
 */
export function getGamesGroupedByCategory(): Record<GameDefinition['category'], GameDefinition[]> {
  const groups: Record<GameDefinition['category'], GameDefinition[]> = {
    eq: [],
    logic: [],
    language: [],
    strategy: [],
    creativity: [],
    executive: [],
  };

  for (const game of Object.values(GAME_DEFINITIONS)) {
    groups[game.category].push(game);
  }

  return groups;
}

/**
 * UI category labels for display
 */
export const GAME_CATEGORY_LABELS: Record<GameDefinition['category'], { name: string; emoji: string }> = {
  eq: { name: 'Emotional Intelligence', emoji: '❤️' },
  logic: { name: 'Logic & Reasoning', emoji: '🧩' },
  language: { name: 'Language & Learning', emoji: '📚' },
  strategy: { name: 'Strategy & Planning', emoji: '🎯' },
  creativity: { name: 'Creativity', emoji: '💡' },
  executive: { name: 'Executive Function', emoji: '🎯' },
};

// ============================================================================
// SET SIZE CONFIGURATION
// ============================================================================

/**
 * Recommended set sizes by age band
 * Configurable by teacher/parent
 */
export const SET_SIZE_BY_AGE: Record<AgeGroupValue, {
  fullSetSize: { min: number; max: number; default: number };
  partialSetSize: { min: number; max: number; default: number };
  sessionDurationMinutes: { min: number; max: number; default: number };
}> = {
  [AGE_GROUPS.TINY_EXPLORERS]: {
    fullSetSize: { min: 4, max: 8, default: 6 },
    partialSetSize: { min: 2, max: 4, default: 3 },
    sessionDurationMinutes: { min: 5, max: 15, default: 10 },
  },
  [AGE_GROUPS.EARLY_EXPLORERS]: {
    fullSetSize: { min: 6, max: 10, default: 8 },
    partialSetSize: { min: 3, max: 5, default: 4 },
    sessionDurationMinutes: { min: 10, max: 20, default: 15 },
  },
  [AGE_GROUPS.YOUNG_THINKERS]: {
    fullSetSize: { min: 8, max: 12, default: 10 },
    partialSetSize: { min: 4, max: 6, default: 5 },
    sessionDurationMinutes: { min: 15, max: 25, default: 20 },
  },
  [AGE_GROUPS.PRETEENS]: {
    fullSetSize: { min: 10, max: 14, default: 12 },
    partialSetSize: { min: 5, max: 7, default: 6 },
    sessionDurationMinutes: { min: 20, max: 30, default: 25 },
  },
  [AGE_GROUPS.TEENS]: {
    fullSetSize: { min: 12, max: 16, default: 14 },
    partialSetSize: { min: 6, max: 8, default: 7 },
    sessionDurationMinutes: { min: 25, max: 40, default: 30 },
  },
};

/**
 * Get recommended set size for age and set type
 */
export function getRecommendedSetSize(
  ageGroup: AgeGroupValue,
  setType: 'full' | 'partial'
): number {
  const config = SET_SIZE_BY_AGE[ageGroup];
  return setType === 'full'
    ? config.fullSetSize.default
    : config.partialSetSize.default;
}

// ============================================================================
// MASTERY THRESHOLDS
// ============================================================================

export const MASTERY_THRESHOLDS = {
  NOT_STARTED: { min: 0, max: 39, label: 'Not Started', color: 'text-gray-500' },
  DEVELOPING: { min: 40, max: 59, label: 'Developing', color: 'text-yellow-600' },
  PROFICIENT: { min: 60, max: 79, label: 'Proficient', color: 'text-blue-600' },
  MASTERED: { min: 80, max: 100, label: 'Mastered', color: 'text-green-600' },
} as const;

export type MasteryLevel = keyof typeof MASTERY_THRESHOLDS;

/**
 * Get mastery level from score
 */
export function getMasteryLevel(score: number): MasteryLevel {
  if (score >= MASTERY_THRESHOLDS.MASTERED.min) return 'MASTERED';
  if (score >= MASTERY_THRESHOLDS.PROFICIENT.min) return 'PROFICIENT';
  if (score >= MASTERY_THRESHOLDS.DEVELOPING.min) return 'DEVELOPING';
  return 'NOT_STARTED';
}

/**
 * Get mastery display info
 */
export function getMasteryDisplayInfo(score: number): {
  level: MasteryLevel;
  label: string;
  color: string;
} {
  const level = getMasteryLevel(score);
  const info = MASTERY_THRESHOLDS[level];
  return {
    level,
    label: info.label,
    color: info.color,
  };
}

// ============================================================================
// PRIORITY CONFIGURATION (Defaults, can be overridden by teacher/parent)
// ============================================================================

export const DEFAULT_PRIORITY_CONFIG = {
  teacherAssignmentWeight: 1.0,
  parentQuestionWeight: 0.9,
  neverSeenWeight: 0.8,
  leastRecentWeight: 0.5,
  allowFallback: true,
} as const;

export const PRIORITY_SCORES = {
  TEACHER_ASSIGNED: 100,
  PARENT_CREATED: 90,
  SYSTEM_NEVER_SEEN: 80,
  SYSTEM_LEAST_RECENT: 50,
} as const;

// ============================================================================
// GAME DEFINITIONS & SKILL MAPPINGS
// ============================================================================

/**
 * All supported game types in the system
 */
export const GAME_TYPES = {
  // EQ Games
  THINK_FEEL: 'think-feel',
  EQ_SCENARIO: 'eq-scenario',

  // Logic Games
  LOGIC_DETECTIVES: 'logic-detectives',
  LOGIC_PUZZLE: 'logic-puzzle',
  PATTERN_RECOGNITION: 'pattern-recognition',
  TOWER_OF_HANOI: 'tower-of-hanoi',

  // Language/Learning Games
  SPANISH_SUDOKU: 'spanish-sudoku',
  LANGUAGE_GAMES: 'language-games',

  // Creativity Games
  CREATIVE_LAB: 'creative-lab',

  // Executive Function Games
  FOCUS_ARENA: 'focus-arena',

  // Strategy Games
  SANTA_DELIVERY: 'santa-delivery',
} as const;

export type GameTypeId = typeof GAME_TYPES[keyof typeof GAME_TYPES];

/**
 * Complete game definitions with metadata and skill mappings
 */
export interface GameDefinition {
  id: GameTypeId;
  name: string;
  emoji: string;
  description: string;
  category: 'eq' | 'logic' | 'language' | 'strategy' | 'creativity' | 'executive';
  minAge: number;
  maxAge: number;
  difficulties: ('easy' | 'medium' | 'hard' | 'expert')[];
  /** Primary skills this game develops */
  primarySkills: (EQSubSkillId | LogicSubSkillId)[];
  /** Secondary skills this game touches */
  secondarySkills: (EQSubSkillId | LogicSubSkillId)[];
  /** Skill weights for analytics (0-1) */
  skillWeights: Record<string, number>;
}

export const GAME_DEFINITIONS: Record<GameTypeId, GameDefinition> = {
  // ========== EQ GAMES ==========
  [GAME_TYPES.THINK_FEEL]: {
    id: 'think-feel',
    name: 'Think & Feel',
    emoji: '❤️',
    description: 'Explore emotions through scenarios and develop empathy',
    category: 'eq',
    minAge: 3,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard'],
    primarySkills: [
      EQ_SUB_SKILLS.EMOTION_AWARENESS,
      EQ_SUB_SKILLS.EMPATHY,
      EQ_SUB_SKILLS.EMOTION_UNDERSTANDING,
    ],
    secondarySkills: [
      EQ_SUB_SKILLS.SELF_REGULATION,
      EQ_SUB_SKILLS.SOCIAL_SKILLS,
    ],
    skillWeights: {
      [EQ_SUB_SKILLS.EMOTION_AWARENESS]: 0.35,
      [EQ_SUB_SKILLS.EMPATHY]: 0.30,
      [EQ_SUB_SKILLS.EMOTION_UNDERSTANDING]: 0.20,
      [EQ_SUB_SKILLS.SELF_REGULATION]: 0.10,
      [EQ_SUB_SKILLS.SOCIAL_SKILLS]: 0.05,
    },
  },

  [GAME_TYPES.EQ_SCENARIO]: {
    id: 'eq-scenario',
    name: 'Emotion Scenarios',
    emoji: '🎭',
    description: 'Navigate social situations and practice emotional responses',
    category: 'eq',
    minAge: 5,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard'],
    primarySkills: [
      EQ_SUB_SKILLS.EMOTION_UNDERSTANDING,
      EQ_SUB_SKILLS.SELF_REGULATION,
      EQ_SUB_SKILLS.CONFLICT_RESOLUTION,
    ],
    secondarySkills: [
      EQ_SUB_SKILLS.EMPATHY,
      EQ_SUB_SKILLS.SOCIAL_SKILLS,
    ],
    skillWeights: {
      [EQ_SUB_SKILLS.EMOTION_UNDERSTANDING]: 0.30,
      [EQ_SUB_SKILLS.SELF_REGULATION]: 0.25,
      [EQ_SUB_SKILLS.CONFLICT_RESOLUTION]: 0.25,
      [EQ_SUB_SKILLS.EMPATHY]: 0.15,
      [EQ_SUB_SKILLS.SOCIAL_SKILLS]: 0.05,
    },
  },

  // ========== LOGIC GAMES ==========
  [GAME_TYPES.LOGIC_DETECTIVES]: {
    id: 'logic-detectives',
    name: 'Logic Detectives',
    emoji: '🔍',
    description: 'Solve mysteries using deductive reasoning',
    category: 'logic',
    minAge: 5,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
    primarySkills: [
      LOGIC_SUB_SKILLS.DEDUCTIVE,
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      LOGIC_SUB_SKILLS.CAUSE_EFFECT,
    ],
    secondarySkills: [
      LOGIC_SUB_SKILLS.CONDITIONAL,
      LOGIC_SUB_SKILLS.CRITICAL,
    ],
    skillWeights: {
      [LOGIC_SUB_SKILLS.DEDUCTIVE]: 0.30,
      [LOGIC_SUB_SKILLS.PROBLEM_SOLVING]: 0.25,
      [LOGIC_SUB_SKILLS.CAUSE_EFFECT]: 0.15,
      [LOGIC_SUB_SKILLS.CONDITIONAL]: 0.10,
      [LOGIC_SUB_SKILLS.CRITICAL]: 0.10,
      [LOGIC_SUB_SKILLS.ARGUMENTATION]: 0.10,
    },
  },

  [GAME_TYPES.LOGIC_PUZZLE]: {
    id: 'logic-puzzle',
    name: 'Logic Puzzles',
    emoji: '🧩',
    description: 'Solve puzzles that require logical thinking',
    category: 'logic',
    minAge: 5,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
    primarySkills: [
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      LOGIC_SUB_SKILLS.DEDUCTIVE,
      LOGIC_SUB_SKILLS.STRATEGIC,
    ],
    secondarySkills: [
      LOGIC_SUB_SKILLS.PATTERNS,
      LOGIC_SUB_SKILLS.CONDITIONAL,
    ],
    skillWeights: {
      [LOGIC_SUB_SKILLS.PROBLEM_SOLVING]: 0.35,
      [LOGIC_SUB_SKILLS.DEDUCTIVE]: 0.25,
      [LOGIC_SUB_SKILLS.STRATEGIC]: 0.25,
      [LOGIC_SUB_SKILLS.PATTERNS]: 0.10,
      [LOGIC_SUB_SKILLS.CONDITIONAL]: 0.05,
    },
  },

  [GAME_TYPES.PATTERN_RECOGNITION]: {
    id: 'pattern-recognition',
    name: 'Pattern Master',
    emoji: '🔢',
    description: 'Find and complete patterns',
    category: 'logic',
    minAge: 3,
    maxAge: 13,
    difficulties: ['easy', 'medium', 'hard'],
    primarySkills: [
      LOGIC_SUB_SKILLS.PATTERNS,
      LOGIC_SUB_SKILLS.CLASSIFICATION,
      LOGIC_SUB_SKILLS.COMPARING,
    ],
    secondarySkills: [
      LOGIC_SUB_SKILLS.INDUCTIVE,
    ],
    skillWeights: {
      [LOGIC_SUB_SKILLS.PATTERNS]: 0.50,
      [LOGIC_SUB_SKILLS.CLASSIFICATION]: 0.25,
      [LOGIC_SUB_SKILLS.COMPARING]: 0.15,
      [LOGIC_SUB_SKILLS.INDUCTIVE]: 0.10,
    },
  },

  // ========== TOWER OF HANOI ==========
  [GAME_TYPES.TOWER_OF_HANOI]: {
    id: 'tower-of-hanoi',
    name: 'Tower of Hanoi',
    emoji: '🗼',
    description: 'Move disks to solve this classic puzzle using strategic thinking',
    category: 'logic',
    minAge: 5,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
    primarySkills: [
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      LOGIC_SUB_SKILLS.STRATEGIC,
      LOGIC_SUB_SKILLS.CONDITIONAL,
    ],
    secondarySkills: [
      LOGIC_SUB_SKILLS.METACOGNITION,
      LOGIC_SUB_SKILLS.PATTERNS,
    ],
    skillWeights: {
      [LOGIC_SUB_SKILLS.PROBLEM_SOLVING]: 0.30,
      [LOGIC_SUB_SKILLS.STRATEGIC]: 0.30,
      [LOGIC_SUB_SKILLS.CONDITIONAL]: 0.20,
      [LOGIC_SUB_SKILLS.METACOGNITION]: 0.10,
      [LOGIC_SUB_SKILLS.PATTERNS]: 0.10,
    },
  },

  // ========== SPANISH SUDOKU (Language + Logic) ==========
  [GAME_TYPES.SPANISH_SUDOKU]: {
    id: 'spanish-sudoku',
    name: 'Language Sudoku',
    emoji: '🌍',
    description: 'Learn vocabulary while solving Sudoku puzzles',
    category: 'language',
    minAge: 5,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
    primarySkills: [
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      LOGIC_SUB_SKILLS.PATTERNS,
      LOGIC_SUB_SKILLS.CLASSIFICATION,
    ],
    secondarySkills: [
      LOGIC_SUB_SKILLS.DEDUCTIVE,
      LOGIC_SUB_SKILLS.STRATEGIC,
    ],
    skillWeights: {
      [LOGIC_SUB_SKILLS.PROBLEM_SOLVING]: 0.30,
      [LOGIC_SUB_SKILLS.PATTERNS]: 0.25,
      [LOGIC_SUB_SKILLS.CLASSIFICATION]: 0.20,
      [LOGIC_SUB_SKILLS.DEDUCTIVE]: 0.15,
      [LOGIC_SUB_SKILLS.STRATEGIC]: 0.10,
    },
  },

  [GAME_TYPES.LANGUAGE_GAMES]: {
    id: 'language-games',
    name: 'Language Games',
    emoji: '📚',
    description: 'Learn new languages through fun activities',
    category: 'language',
    minAge: 3,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard'],
    primarySkills: [
      LOGIC_SUB_SKILLS.CLASSIFICATION,
      LOGIC_SUB_SKILLS.PATTERNS,
    ],
    secondarySkills: [
      LOGIC_SUB_SKILLS.COMPARING,
    ],
    skillWeights: {
      [LOGIC_SUB_SKILLS.CLASSIFICATION]: 0.50,
      [LOGIC_SUB_SKILLS.PATTERNS]: 0.30,
      [LOGIC_SUB_SKILLS.COMPARING]: 0.20,
    },
  },

  // ========== CREATIVE LAB (Creativity pillar) ==========
  [GAME_TYPES.CREATIVE_LAB]: {
    id: 'creative-lab',
    name: 'Creative Lab',
    emoji: '💡',
    description: 'Divergent thinking, reframing, storytelling, and creative problem-solving',
    category: 'creativity',
    minAge: 3,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard'],
    primarySkills: [
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING, // nearest EQSubSkillId | LogicSubSkillId proxy
    ],
    secondarySkills: [],
    skillWeights: {
      [LOGIC_SUB_SKILLS.PROBLEM_SOLVING]: 1.0,
    },
  },

  // ========== FOCUS ARENA (Executive Function pillar) ==========
  [GAME_TYPES.FOCUS_ARENA]: {
    id: 'focus-arena',
    name: 'Focus Arena',
    emoji: '🎯',
    description: 'Task initiation, planning, sustained attention, impulse control, and follow-through',
    category: 'executive',
    minAge: 4,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard'],
    primarySkills: [
      LOGIC_SUB_SKILLS.STRATEGIC,
    ],
    secondarySkills: [],
    skillWeights: {
      [LOGIC_SUB_SKILLS.STRATEGIC]: 1.0,
    },
  },

  // ========== SANTA DELIVERY (Strategy + Planning) ==========
  [GAME_TYPES.SANTA_DELIVERY]: {
    id: 'santa-delivery',
    name: "Santa's Delivery",
    emoji: '🎅',
    description: 'Plan optimal routes to deliver presents efficiently',
    category: 'strategy',
    minAge: 5,
    maxAge: 17,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
    primarySkills: [
      LOGIC_SUB_SKILLS.STRATEGIC,
      LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      LOGIC_SUB_SKILLS.SYSTEMS,
    ],
    secondarySkills: [
      LOGIC_SUB_SKILLS.CAUSE_EFFECT,
      LOGIC_SUB_SKILLS.CONDITIONAL,
      EQ_SUB_SKILLS.EMPATHY, // Delivering to make others happy
    ],
    skillWeights: {
      [LOGIC_SUB_SKILLS.STRATEGIC]: 0.35,
      [LOGIC_SUB_SKILLS.PROBLEM_SOLVING]: 0.25,
      [LOGIC_SUB_SKILLS.SYSTEMS]: 0.15,
      [LOGIC_SUB_SKILLS.CAUSE_EFFECT]: 0.10,
      [LOGIC_SUB_SKILLS.CONDITIONAL]: 0.10,
      [EQ_SUB_SKILLS.EMPATHY]: 0.05,
    },
  },
};

// ============================================================================
// GAME HELPERS
// ============================================================================

/**
 * Get games appropriate for a child's age
 */
export function getGamesForAge(age: number): GameDefinition[] {
  return Object.values(GAME_DEFINITIONS).filter(
    game => age >= game.minAge && age <= game.maxAge
  );
}

/**
 * Get games that develop a specific skill
 */
export function getGamesForSkill(skillId: EQSubSkillId | LogicSubSkillId): GameDefinition[] {
  return Object.values(GAME_DEFINITIONS).filter(
    game => game.primarySkills.includes(skillId) || game.secondarySkills.includes(skillId)
  );
}

/**
 * Get games by category
 */
export function getGamesByCategory(category: GameDefinition['category']): GameDefinition[] {
  return Object.values(GAME_DEFINITIONS).filter(game => game.category === category);
}

/**
 * Calculate skill scores from game session
 */
export function calculateSkillScoresFromGame(
  gameType: GameTypeId,
  sessionScore: number
): Record<string, number> {
  const game = GAME_DEFINITIONS[gameType];
  if (!game) return {};

  const skillScores: Record<string, number> = {};

  for (const [skillId, weight] of Object.entries(game.skillWeights)) {
    skillScores[skillId] = Math.round(sessionScore * weight);
  }

  return skillScores;
}

/**
 * Get primary skill category for a game (for dashboard grouping)
 */
export function getGameSkillCategory(gameType: GameTypeId): 'eq' | 'logic' {
  const game = GAME_DEFINITIONS[gameType];
  if (!game) return 'logic';

  // Check if primary skills are mostly EQ or Logic
  const eqCount = game.primarySkills.filter(s => s.startsWith('EQ_')).length;
  const logicCount = game.primarySkills.filter(s => s.startsWith('LOGIC_')).length;

  return eqCount > logicCount ? 'eq' : 'logic';
}

