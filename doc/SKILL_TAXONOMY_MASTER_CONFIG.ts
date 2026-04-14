/**
 * SKILL TAXONOMY MASTER CONFIGURATION
 * Think-Feel-Play — Single Source of Truth for All Skill Definitions
 * 
 * @version 1.0
 * @created February 1, 2026
 * @status Active — Binding Configuration
 * @authors Co-Founder Team + Child Psychologist + Education Specialist
 * @part_of 18-Document Architecture (Layer 2 — Doc #7)
 * 
 * PURPOSE:
 * This file is the ONLY place where skill IDs, age bands, difficulty levels,
 * and pillar assignments are defined. All game code, question selectors,
 * coverage trackers, and dashboards import from this file.
 * 
 * CRITICAL RULES:
 * 1. NEVER hard-code a skill ID anywhere else in the codebase
 * 2. ALWAYS import from this file: import { SKILLS, SKILL_PILLARS } from '@/config/skillTaxonomy'
 * 3. If you add a new sub-skill, add it here FIRST, then create content
 * 4. Age ranges MUST align with AGE_GROUPS constants
 * 5. Premium pillars (FIN, LIFE, TECH, CIVIC) MUST have tier: 'premium'
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Main skill pillars
 * Free: EQ, LOGIC
 * Premium: FIN, LIFE, TECH, CIVIC
 */
export type SkillPillar = 'EQ' | 'LOGIC' | 'FIN' | 'LIFE' | 'TECH' | 'CIVIC';

/**
 * Age group bands (matches MASTER_DESIGN_FRAMEWORK.md)
 */
export type AgeGroup = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

/**
 * Difficulty levels for questions
 */
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

/**
 * Monetization tiers
 */
export type Tier = 'free' | 'premium';

/**
 * Question types allowed per pillar
 */
export type QuestionType =
  | 'image-choice'           // Ages 3-7: Tap an image
  | 'drag-drop'              // Ages 3-10: Drag items to categories
  | 'scenario-choice'        // Ages 5-17: Choose from 2-4 options in a scenario
  | 'sequence-ordering'      // Ages 5-14: Arrange steps in correct order
  | 'timeline-planning'      // Ages 7-17: Drag tasks onto a timeline
  | 'slider-allocation'      // Ages 8-17: Allocate resources with sliders
  | 'chat-simulation'        // Ages 8-17: Respond to online messages
  | 'multi-step-consequence' // Ages 8-17: Decision tree with 3-step outcomes
  | 'case-study'             // Ages 11-17: Analyze a scenario, provide reasoning
  | 'goal-tracker'           // Ages 10-17: Set goals, track daily progress
  | 'yes-no'                 // Ages 3-7: Binary choice
  | 'emotion-face'           // Ages 3-7: Tap emotion face for reflection
  | 'what-would-you-do'      // Ages 8-17: Open response to ethical dilemma
  | 'pattern-completion'     // Ages 5-10: Complete a pattern
  | 'what-next'              // Ages 5-10: Predict next step
  | 'open-response'          // Ages 8-17: Type a reflection
  | 'strategy-game'          // Ages 8-17: Interactive game with strategy
  | 'debate'                 // Ages 11-17: Argue both sides
  | 'system-diagram'         // Ages 11-17: Draw connections
  | 'evidence-evaluation'    // Ages 11-17: Rate evidence quality
  | 'ethical-dilemma'        // Ages 14-17: Complex moral reasoning
  | 'multi-variable'         // Ages 14-17: Optimize across multiple factors
  | 'source-evaluation'      // Ages 14-17: Judge credibility
  | 'argument-construction'; // Ages 14-17: Build a logical argument

/**
 * Sub-skill metadata interface
 */
export interface SubSkillDefinition {
  id: string;
  name: string;
  pillar: SkillPillar;
  minAge: number;
  maxAge: number;
  description: string;
  coreCompetencies: string[];
  allowedQuestionTypes: QuestionType[];
  difficulties: {
    easy?: { ages: number[]; complexity: string };
    medium?: { ages: number[]; complexity: string };
    hard?: { ages: number[]; complexity: string };
    expert?: { ages: number[]; complexity: string };
  };
  tier: Tier;
  gameMode: string;
}

/**
 * Pillar metadata interface
 */
export interface PillarDefinition {
  id: SkillPillar;
  name: string;
  gameMode: string;
  description: string;
  tier: Tier;
  minAge: number;
  subSkillIds: string[];
  color: string;
  icon: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Age group definitions (matches MASTER_DESIGN_FRAMEWORK.md)
 */
export const AGE_GROUPS: Record<AgeGroup, { min: number; max: number; label: string }> = {
  '3-5': { min: 3, max: 5, label: 'Tiny Explorers' },
  '5-7': { min: 5, max: 7, label: 'Early Explorers' },
  '8-10': { min: 8, max: 10, label: 'Young Thinkers' },
  '11-13': { min: 11, max: 13, label: 'Preteens' },
  '14-17': { min: 14, max: 17, label: 'Teens' },
};

/**
 * Helper: Get age group from age number
 */
export function getAgeGroup(age: number): AgeGroup {
  if (age < 5) return '3-5';
  if (age < 8) return '5-7';
  if (age < 11) return '8-10';
  if (age < 14) return '11-13';
  return '14-17';
}

// ============================================================================
// PILLAR DEFINITIONS
// ============================================================================

export const SKILL_PILLARS: Record<SkillPillar, PillarDefinition> = {
  EQ: {
    id: 'EQ',
    name: 'Emotional Intelligence',
    gameMode: 'Think & Feel',
    description: 'Social-emotional learning: emotions, empathy, relationships, ethics',
    tier: 'free',
    minAge: 3,
    subSkillIds: [
      'EQ_EMOTION_AWARENESS',
      'EQ_SELF_AWARENESS',
      'EQ_EMOTION_UNDERSTANDING',
      'EQ_SELF_REGULATION',
      'EQ_EMPATHY',
      'EQ_SOCIAL_SKILLS',
      'EQ_CONFLICT_RESOLUTION',
      'EQ_RELATIONSHIPS',
      'EQ_ETHICS',
      'EQ_RESILIENCE',
    ],
    color: '#9333EA', // Purple
    icon: '💜',
  },

  LOGIC: {
    id: 'LOGIC',
    name: 'Logical Reasoning',
    gameMode: 'Logic Detectives',
    description: 'Critical thinking and problem-solving: sorting, patterns, cause-effect, conditional reasoning, deduction, induction, systems thinking, metacognition',
    tier: 'free',
    minAge: 3,
    subSkillIds: [
      'LOGIC_SORTING',
      'LOGIC_PATTERNS',
      'LOGIC_COMPARING',
      'LOGIC_SEQUENCING',
      'LOGIC_CAUSE_EFFECT',
      'LOGIC_CLASSIFICATION',
      'LOGIC_CONDITIONAL',
      'LOGIC_PROBLEM_SOLVING',
      'LOGIC_PERSPECTIVE_SHIFT',
      'LOGIC_HYPOTHESIS',
      'LOGIC_SYSTEMS',
      'LOGIC_DEDUCTIVE',
      'LOGIC_INDUCTIVE',
      'LOGIC_CRITICAL',
      'LOGIC_STRATEGIC',
      'LOGIC_METACOGNITION',
      'LOGIC_FORMAL',
    ],
    color: '#3B82F6', // Blue
    icon: '🧩',
  },

  FIN: {
    id: 'FIN',
    name: 'Financial Literacy',
    gameMode: 'Money Matters',
    description: 'Earning, saving, spending, budgeting, trade-offs, investment basics',
    tier: 'premium',
    minAge: 3,
    subSkillIds: [
      'FIN_COUNTING_MONEY',
      'FIN_EARNING_CONCEPT',
      'FIN_SAVING_VS_SPENDING',
      'FIN_BUDGETING',
      'FIN_TRADE_OFFS',
      'FIN_NEEDS_VS_WANTS',
      'FIN_GIVING_SHARING',
      'FIN_BASIC_INVESTMENT',
    ],
    color: '#10B981', // Green
    icon: '💰',
  },

  LIFE: {
    id: 'LIFE',
    name: 'Life Mastery',
    gameMode: 'Real World',
    description: 'Daily planning, cooking, time management, safety, health, goal-setting',
    tier: 'premium',
    minAge: 3,
    subSkillIds: [
      'LIFE_DAILY_PLANNING',
      'LIFE_SIMPLE_COOKING',
      'LIFE_TIME_MANAGEMENT',
      'LIFE_SAFETY_AWARENESS',
      'LIFE_HEALTH_DECISIONS',
      'LIFE_HOUSEHOLD_TASKS',
      'LIFE_GOAL_SETTING',
      'LIFE_PROBLEM_SOLVING_REAL',
    ],
    color: '#F59E0B', // Orange
    icon: '🏠',
  },

  TECH: {
    id: 'TECH',
    name: 'Digital & Tech Thinking',
    gameMode: 'Tech Detectives',
    description: 'Online safety, how tech works, data privacy, fake news, AI literacy',
    tier: 'premium',
    minAge: 5, // TECH unlocks at age 5 (earlier online exposure)
    subSkillIds: [
      'TECH_ONLINE_SAFETY',
      'TECH_STRANGER_DANGER',
      'TECH_SCREEN_TIME',
      'TECH_HOW_APPS_WORK',
      'TECH_DATA_PRIVACY',
      'TECH_FAKE_NEWS',
      'TECH_CODING_THINKING',
      'TECH_AI_LITERACY',
    ],
    color: '#8B5CF6', // Violet
    icon: '💻',
  },

  CIVIC: {
    id: 'CIVIC',
    name: 'Social & Civic Responsibility',
    gameMode: 'Community Builder',
    description: 'Fairness, teamwork, helping others, environment, cultural respect, leadership',
    tier: 'premium',
    minAge: 3,
    subSkillIds: [
      'CIVIC_FAIRNESS',
      'CIVIC_TEAMWORK',
      'CIVIC_HELPING_OTHERS',
      'CIVIC_ENVIRONMENT',
      'CIVIC_CULTURAL_RESPECT',
      'CIVIC_LEADERSHIP',
      'CIVIC_VOTING_DECISIONS',
      'CIVIC_GLOBAL_AWARENESS',
    ],
    color: '#EC4899', // Pink
    icon: '🤝',
  },
};

// ============================================================================
// SUB-SKILL DEFINITIONS — ALL 56 SUB-SKILLS
// ============================================================================

export const SKILLS: Record<string, SubSkillDefinition> = {
  // =========================================================================
  // PILLAR 1: EMOTIONAL INTELLIGENCE (EQ) — 10 SUB-SKILLS — FREE
  // =========================================================================

  EQ_EMOTION_AWARENESS: {
    id: 'EQ_EMOTION_AWARENESS',
    name: 'Emotion Awareness & Vocabulary',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    description: 'Identify and name emotions in self and others',
    coreCompetencies: ['Identify emotions', 'Facial expressions', 'Emotion words', 'Body language'],
    allowedQuestionTypes: ['image-choice', 'emotion-face', 'scenario-choice', 'what-would-you-do'],
    difficulties: {
      easy: { ages: [3, 4, 5], complexity: 'Basic emotions: happy, sad, angry, scared' },
      medium: { ages: [6, 7, 8, 9, 10], complexity: 'Complex emotions: frustrated, anxious, proud, embarrassed' },
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'Nuanced emotions: ambivalent, nostalgic, conflicted' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_SELF_AWARENESS: {
    id: 'EQ_SELF_AWARENESS',
    name: 'Self-Awareness',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    description: 'Understand own feelings, triggers, strengths, and identity',
    coreCompetencies: ['Personal feelings', 'Emotional triggers', 'Strengths/weaknesses', 'Self-identity'],
    allowedQuestionTypes: ['scenario-choice', 'open-response', 'what-would-you-do', 'emotion-face'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'What makes you happy/sad?' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'When do you feel most confident? Why?' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'How do your values shape your identity?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_EMOTION_UNDERSTANDING: {
    id: 'EQ_EMOTION_UNDERSTANDING',
    name: 'Emotion Understanding',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    description: 'Understand cause-effect of emotions and predict feelings',
    coreCompetencies: ['Cause-effect of emotions', 'Predicting feelings', 'Emotional context'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-next'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'If you lose your toy, how will you feel?' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Why might your friend feel jealous?' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'How can the same event cause different emotions in different people?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_SELF_REGULATION: {
    id: 'EQ_SELF_REGULATION',
    name: 'Self-Regulation',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    description: 'Manage emotions, use calming strategies, control impulses',
    coreCompetencies: ['Calming strategies', 'Coping skills', 'Impulse control', 'Delayed gratification'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-would-you-do', 'strategy-game'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'You're angry. Take 3 deep breaths or yell?' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'You want to buy candy, but you're saving. What do you do?' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Your friend betrayed you. How do you respond without regret?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_EMPATHY: {
    id: 'EQ_EMPATHY',
    name: 'Empathy & Perspective-Taking',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    description: "Understand and share others' feelings, see their viewpoint",
    coreCompetencies: ["Understanding others' feelings", 'Perspective-taking', 'Compassion', 'Active listening'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-would-you-do', 'case-study'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'Your friend is crying. What do you do?' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'How does your teammate feel when they lose the game?' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Your parent is stressed. How can you help, even if they don't ask?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_SOCIAL_SKILLS: {
    id: 'EQ_SOCIAL_SKILLS',
    name: 'Social Skills & Communication',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    description: 'Cooperation, sharing, effective communication, "I" statements',
    coreCompetencies: ['Cooperation', 'Sharing', 'Communication', 'Active listening', 'Assertiveness'],
    allowedQuestionTypes: ['scenario-choice', 'chat-simulation', 'what-would-you-do', 'drag-drop'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'Your friend wants your toy. What do you say?' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Your group disagrees. How do you share your idea?' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'You disagree with authority. How do you express it respectfully?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_CONFLICT_RESOLUTION: {
    id: 'EQ_CONFLICT_RESOLUTION',
    name: 'Conflict Resolution',
    pillar: 'EQ',
    minAge: 8,
    maxAge: 17,
    description: 'Solve interpersonal conflicts constructively, repair relationships',
    coreCompetencies: ['Problem-solving in conflicts', 'Compromise', 'Apology', 'Repair', 'Mediation'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'debate', 'what-would-you-do'],
    difficulties: {
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'You and your friend both want the same toy. How do you solve it?' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Two friends are fighting. How do you mediate without taking sides?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_RELATIONSHIPS: {
    id: 'EQ_RELATIONSHIPS',
    name: 'Relationships & Boundaries',
    pillar: 'EQ',
    minAge: 11,
    maxAge: 17,
    description: 'Healthy relationships, consent, personal boundaries, trust',
    coreCompetencies: ['Healthy relationships', 'Consent', 'Boundaries', 'Trust', 'Red flags'],
    allowedQuestionTypes: ['scenario-choice', 'case-study', 'ethical-dilemma', 'what-would-you-do'],
    difficulties: {
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'Your friend keeps borrowing money and not paying back. What do you do?' },
      expert: { ages: [14, 15, 16, 17], complexity: 'Someone pressures you to share personal info. How do you assert boundaries?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_ETHICS: {
    id: 'EQ_ETHICS',
    name: 'Ethics & Values',
    pillar: 'EQ',
    minAge: 11,
    maxAge: 17,
    description: 'Moral reasoning, ethical dilemmas, social responsibility',
    coreCompetencies: ['Moral dilemmas', 'Values clarification', 'Social responsibility', 'Justice'],
    allowedQuestionTypes: ['ethical-dilemma', 'case-study', 'debate', 'argument-construction'],
    difficulties: {
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'Is it OK to lie to protect someone's feelings?' },
      expert: { ages: [14, 15, 16, 17], complexity: 'Should a company prioritize profit or environmental protection?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_RESILIENCE: {
    id: 'EQ_RESILIENCE',
    name: 'Resilience & Mental Health',
    pillar: 'EQ',
    minAge: 11,
    maxAge: 17,
    description: 'Stress management, seeking help, building healthy habits',
    coreCompetencies: ['Stress management', 'Seeking help', 'Growth mindset', 'Mental health awareness'],
    allowedQuestionTypes: ['scenario-choice', 'goal-tracker', 'what-would-you-do', 'open-response'],
    difficulties: {
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'You failed a test. How do you bounce back?' },
      expert: { ages: [14, 15, 16, 17], complexity: 'You're overwhelmed. What steps help you build resilience?' },
    },
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  // =========================================================================
  // PILLAR 2: LOGICAL REASONING (LOGIC) — 17 SUB-SKILLS — FREE
  // =========================================================================

  LOGIC_SORTING: {
    id: 'LOGIC_SORTING',
    name: 'Sorting',
    pillar: 'LOGIC',
    minAge: 3,
    maxAge: 17,
    description: 'Grouping objects or ideas by one visible rule (colour, shape, size, type). Entry point to all logic. Prerequisite for LOGIC_CLASSIFICATION.',
    coreCompetencies: [
      'Group by a single observable property',
      'Recognise that things can belong to a category',
      'Separate items that do and do not fit a rule',
    ],
    allowedQuestionTypes: ['drag-drop', 'image-choice', 'tap_to_select'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: '2 groups, 1 rule, concrete visible items' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Two-rule sorting with exceptions' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Abstract category sorting with edge cases' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_CLASSIFICATION: {
    id: 'LOGIC_CLASSIFICATION',
    name: 'Classification',
    pillar: 'LOGIC',
    minAge: 7,
    maxAge: 17,
    description: 'Grouping by two or more rules simultaneously and handling exceptions. Cognitively distinct from LOGIC_SORTING.',
    coreCompetencies: ['Apply two classification rules simultaneously', 'Handle exceptions to a classification rule', 'Use class inclusion', 'Apply three rules simultaneously (age 10+)'],
    allowedQuestionTypes: ['drag-drop', 'image-choice', 'scenario-choice', 'system-diagram'],
    difficulties: {
      medium: { ages: [7, 8, 9, 10, 11, 12], complexity: 'Two rules + exceptions (e.g. whale is a mammal not a fish)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Abstract symbolic categories, three rules' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_PATTERNS: {
    id: 'LOGIC_PATTERNS',
    name: 'Patterns & Sequences',
    pillar: 'LOGIC',
    minAge: 3,
    maxAge: 17,
    description: 'Identify, extend, and create patterns',
    coreCompetencies: ['ABAB patterns', 'Number patterns', 'Visual patterns', 'Rules', 'Prediction'],
    allowedQuestionTypes: ['pattern-completion', 'what-next', 'drag-drop', 'sequence-ordering'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'ABAB color patterns' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Growing patterns (1, 2, 4, 8...)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Complex sequences (Fibonacci, prime numbers)' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_COMPARING: {
    id: 'LOGIC_COMPARING',
    name: 'Comparing & Ordering',
    pillar: 'LOGIC',
    minAge: 3,
    maxAge: 17,
    description: 'Compare sizes, quantities; order items by criteria. Logically prior to cause-effect.',
    coreCompetencies: ['Size comparison', 'Quantity comparison', 'Ordering', 'Greater/less than', 'Multi-dimensional comparison (age 7+)'],
    allowedQuestionTypes: ['drag-drop', 'sequence-ordering', 'image-choice', 'slider-allocation'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'One dimension only: bigger, smaller, more, less' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Two dimensions simultaneously (size AND speed)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Multi-attribute comparison with trade-offs' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_SEQUENCING: {
    id: 'LOGIC_SEQUENCING',
    name: 'Sequencing',
    pillar: 'LOGIC',
    minAge: 4,
    maxAge: 17,
    description: 'Ordering events or steps into the correct sequence. Cognitive prerequisite for cause-effect and conditional thinking.',
    coreCompetencies: [
      'Order 3 steps of a familiar routine (first, then, last)',
      'Order 4 steps of a simple process',
      'Identify what step is missing from a sequence',
      'Explain why the order matters',
    ],
    allowedQuestionTypes: ['drag-drop', 'sequence-ordering', 'scenario-choice'],
    difficulties: {
      easy: { ages: [4, 5, 6, 7], complexity: '3-step familiar routines (make toast, wash hands)' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: '5-step procedural tasks with missing step' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Complex multi-step planning with branching' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_CAUSE_EFFECT: {
    id: 'LOGIC_CAUSE_EFFECT',
    name: 'Cause & Effect',
    pillar: 'LOGIC',
    minAge: 3,
    maxAge: 17,
    description: 'Understand causation, predict outcomes, trace consequences. Min age 5 — immediate visible causation only.',
    coreCompetencies: [
      'Identify the cause of an immediate, visible event',
      'Identify the effect of a known cause',
      'Distinguish cause from effect (not reverse them)',
      'Identify multiple possible causes (age 9+)',
    ],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-next', 'what-would-you-do'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Immediate visible cause: ice cream melts in sun' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Slightly delayed cause, chain of causes' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Complex causal chains with feedback loops' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_CONDITIONAL: {
    id: 'LOGIC_CONDITIONAL',
    name: 'If-Then & Conditional Reasoning',
    pillar: 'LOGIC',
    minAge: 7,
    maxAge: 17,
    description: 'Understanding if-then-else rules. Foundation of planning and rule-following.',
    coreCompetencies: ['Apply a single if-then rule', 'Apply if-then-else', 'Double conditionals (age 9+)', 'Nested conditionals (age 11+)'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'strategy-game', 'sequence-ordering'],
    difficulties: {
      easy: { ages: [7, 8], complexity: 'Single if-then: park is open if not raining' },
      medium: { ages: [9, 10, 11, 12], complexity: 'Double conditionals (if A AND B, then C)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Nested conditionals with branching else-clauses' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_PROBLEM_SOLVING: {
    id: 'LOGIC_PROBLEM_SOLVING',
    name: 'Problem Solving',
    pillar: 'LOGIC',
    minAge: 7,
    maxAge: 17,
    description: 'Naming the problem, generating solutions, choosing the best one.',
    coreCompetencies: ['Name the problem clearly', 'Generate ≥2 solutions', 'Evaluate against criteria', 'Select and justify best solution'],
    allowedQuestionTypes: ['strategy-game', 'multi-step-consequence', 'scenario-choice', 'what-would-you-do'],
    difficulties: {
      easy: { ages: [7, 8, 9], complexity: '2-step problems with options provided' },
      medium: { ages: [10, 11, 12], complexity: '3-step, child generates options' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Branching plans with consequences' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_PERSPECTIVE_SHIFT: {
    id: 'LOGIC_PERSPECTIVE_SHIFT',
    name: 'Perspective Shift',
    pillar: 'LOGIC',
    minAge: 8,
    maxAge: 17,
    description: 'Recognising the same situation can look different from another person\'s view. Bridge to deductive, inductive, and critical thinking.',
    coreCompetencies: [
      'Two people with different information reach different valid conclusions',
      'Argue a position opposite to your own belief',
      'Identify what information someone would need to agree with you',
      'Evaluate whose reasoning is stronger (age 11+)',
    ],
    allowedQuestionTypes: ['scenario-choice', 'case-study', 'debate'],
    difficulties: {
      medium: { ages: [8, 9, 10], complexity: 'Two people saw different things — both making sense' },
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'Argue both sides; identify information asymmetry' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_DEDUCTIVE: {
    id: 'LOGIC_DEDUCTIVE',
    name: 'Deductive Reasoning',
    pillar: 'LOGIC',
    minAge: 11,
    maxAge: 17,
    description: 'Applying a general rule to a specific case. Conclusion is guaranteed, not probable.',
    coreCompetencies: ['Apply stated rule to new case', 'Distinguish must-be-true from probably-true', 'Handle two-premise syllogisms', 'Three-premise syllogisms (age 14+)'],
    allowedQuestionTypes: ['scenario-choice', 'case-study', 'what-would-you-do', 'argument-construction'],
    difficulties: {
      medium: { ages: [11, 12, 13], complexity: 'Two-premise syllogisms' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Three-premise syllogisms conflicting with world knowledge' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_INDUCTIVE: {
    id: 'LOGIC_INDUCTIVE',
    name: 'Inductive Reasoning',
    pillar: 'LOGIC',
    minAge: 11,
    maxAge: 17,
    description: 'From specific cases to a general rule — always uncertain.',
    coreCompetencies: ['Observe cases and draw a general rule', 'State rule as probably true', 'Identify counter-examples', 'Distinguish strong vs weak inductive arguments'],
    allowedQuestionTypes: ['pattern-completion', 'case-study', 'what-next', 'evidence-evaluation'],
    difficulties: {
      medium: { ages: [11, 12, 13], complexity: '4 cases → probable rule; what would prove it wrong?' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Weak vs strong inductive arguments' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_SYSTEMS: {
    id: 'LOGIC_SYSTEMS',
    name: 'Systems Thinking',
    pillar: 'LOGIC',
    minAge: 8,
    maxAge: 17,
    description: 'Understanding how changing one part affects the whole system.',
    coreCompetencies: ['Identify how one change affects another part', 'Trace a chain of effects through 2-3 parts', 'Recognise feedback loops (age 11+)'],
    allowedQuestionTypes: ['system-diagram', 'multi-step-consequence', 'case-study', 'multi-variable'],
    difficulties: {
      easy: { ages: [8, 9, 10], complexity: 'Simple 2-part system: relay race, family routine' },
      medium: { ages: [11, 12, 13], complexity: '3-part systems with semi-abstract scenarios' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Abstract systems with feedback loops' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_CRITICAL: {
    id: 'LOGIC_CRITICAL',
    name: 'Critical Thinking',
    pillar: 'LOGIC',
    minAge: 11,
    maxAge: 17,
    description: 'Evaluating whether an argument is well-reasoned. Cognitive defence against misinformation.',
    coreCompetencies: ['Is the evidence real?', 'Does evidence prove or just suggest the conclusion?', 'Who benefits from me believing this?', 'Identify logical fallacies (age 13+)'],
    allowedQuestionTypes: ['case-study', 'evidence-evaluation', 'debate', 'source-evaluation', 'argument-construction'],
    difficulties: {
      medium: { ages: [11, 12], complexity: 'Unsupported claims in adverts' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Logical fallacies and complex opposing arguments' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_HYPOTHESIS: {
    id: 'LOGIC_HYPOTHESIS',
    name: 'Hypothesis and Prediction',
    pillar: 'LOGIC',
    minAge: 8,
    maxAge: 17,
    description: 'Making a prediction with a reason and evaluating evidence. Scientific reasoning loop: predict → observe → conclude.',
    coreCompetencies: ['Make a prediction and state a reason', 'Evaluate whether evidence supports the hypothesis', 'Design a simple test (age 10+)', 'Recognise confirmation bias (age 11+)'],
    allowedQuestionTypes: ['case-study', 'multi-step-consequence', 'evidence-evaluation', 'strategy-game'],
    difficulties: {
      medium: { ages: [8, 9, 10], complexity: 'Hypothesis provided, evaluate with given evidence' },
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'Child generates hypothesis; seeks counter-evidence' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_STRATEGIC: {
    id: 'LOGIC_STRATEGIC',
    name: 'Strategic Thinking',
    pillar: 'LOGIC',
    minAge: 11,
    maxAge: 17,
    description: 'Planning multiple moves ahead and anticipating others\' responses.',
    coreCompetencies: ['Plan a 2-move sequence anticipating one agent', 'Identify goal of opponent', 'Plan 3-move sequence with contingency', 'Adapt plan when situation changes (age 13+)'],
    allowedQuestionTypes: ['strategy-game', 'timeline-planning', 'multi-variable', 'slider-allocation'],
    difficulties: {
      medium: { ages: [11, 12], complexity: '2-move sequences with 2 agents' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: '3-move plans with contingency, multiple agents' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_METACOGNITION: {
    id: 'LOGIC_METACOGNITION',
    name: 'Meta-Cognition',
    pillar: 'LOGIC',
    minAge: 14,
    maxAge: 17,
    description: 'Reflect on own thinking, evaluate strategies, self-correction',
    coreCompetencies: ['Thinking about thinking', 'Strategy evaluation', 'Self-correction', 'Learning how to learn'],
    allowedQuestionTypes: ['open-response', 'what-would-you-do', 'goal-tracker', 'case-study'],
    difficulties: {
      expert: { ages: [14, 15, 16, 17], complexity: 'Analyze own problem-solving approach, identify cognitive biases' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  LOGIC_FORMAL: {
    id: 'LOGIC_FORMAL',
    name: 'Formal Logic & Fallacies',
    pillar: 'LOGIC',
    minAge: 14,
    maxAge: 17,
    description: 'Understand logical structures, identify fallacies',
    coreCompetencies: ['Premises & conclusions', 'Logical validity', 'Fallacies', 'Symbolic logic'],
    allowedQuestionTypes: ['argument-construction', 'evidence-evaluation', 'case-study', 'debate'],
    difficulties: {
      expert: { ages: [14, 15, 16, 17], complexity: 'Identify ad hominem, straw man, false dichotomy, slippery slope' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
  },

  // =========================================================================
  // PILLAR 3: FINANCIAL LITERACY (FIN) — 8 SUB-SKILLS — PREMIUM
  // =========================================================================

  FIN_COUNTING_MONEY: {
    id: 'FIN_COUNTING_MONEY',
    name: 'Counting & Recognizing Money',
    pillar: 'FIN',
    minAge: 3,
    maxAge: 7,
    description: 'Identify coins/notes, count money, make simple purchases',
    coreCompetencies: ['Coin recognition', 'Counting', 'Simple transactions', 'Value comparison'],
    allowedQuestionTypes: ['image-choice', 'drag-drop', 'scenario-choice', 'slider-allocation'],
    difficulties: {
      easy: { ages: [3, 4, 5], complexity: '2-3 items, prices ≤ 5 coins, always enough money' },
      medium: { ages: [5, 6, 7], complexity: '4-5 items, prices ≤ 10 coins, introduces scarcity' },
      hard: { ages: [7, 8, 9, 10], complexity: '6+ items, mixed coins + notes, calculate change' },
    },
    tier: 'premium',
    gameMode: 'Money Matters',
  },

  FIN_EARNING_CONCEPT: {
    id: 'FIN_EARNING_CONCEPT',
    name: 'Understanding Earning',
    pillar: 'FIN',
    minAge: 5,
    maxAge: 10,
    description: 'Connect work → money → spending',
    coreCompetencies: ['Work = money', 'Value of labor', 'Trade-offs in earning'],
    allowedQuestionTypes: ['scenario-choice', 'sequence-ordering', 'multi-step-consequence', 'timeline-planning'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Do chore → earn coins → buy item' },
      medium: { ages: [8, 9, 10], complexity: 'Choose between tasks (more time vs more money)' },
    },
    tier: 'premium',
    gameMode: 'Money Matters',
  },

  FIN_SAVING_VS_SPENDING: {
    id: 'FIN_SAVING_VS_SPENDING',
    name: 'Save or Spend?',
    pillar: 'FIN',
    minAge: 5,
    maxAge: 12,
    description: 'Delayed gratification, saving for goals',
    coreCompetencies: ['Delayed gratification', 'Goal-setting', 'Opportunity cost'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'timeline-planning', 'goal-tracker'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Buy now vs wait for bigger reward' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Save for emergency vs planned purchase' },
    },
    tier: 'premium',
    gameMode: 'Money Matters',
  },

  FIN_BUDGETING: {
    id: 'FIN_BUDGETING',
    name: 'Simple Budgeting',
    pillar: 'FIN',
    minAge: 8,
    maxAge: 14,
    description: 'Plan spending across categories with fixed amount',
    coreCompetencies: ['Allocating resources', 'Prioritization', 'Tracking expenses'],
    allowedQuestionTypes: ['slider-allocation', 'timeline-planning', 'multi-step-consequence', 'scenario-choice'],
    difficulties: {
      medium: { ages: [8, 9, 10, 11], complexity: 'Weekly budget, 3-4 categories, some fixed expenses' },
      hard: { ages: [12, 13, 14], complexity: 'Monthly budget, 6+ categories, variable expenses' },
    },
    tier: 'premium',
    gameMode: 'Money Matters',
  },

  FIN_TRADE_OFFS: {
    id: 'FIN_TRADE_OFFS',
    name: 'Trade-off Decisions',
    pillar: 'FIN',
    minAge: 8,
    maxAge: 17,
    description: 'Evaluate options, understand opportunity cost',
    coreCompetencies: ['Opportunity cost', 'Cost-benefit analysis', 'Value judgment'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'case-study', 'multi-variable'],
    difficulties: {
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Choose between 2-3 options with clear pros/cons' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Multi-variable trade-offs (quality vs price vs time)' },
    },
    tier: 'premium',
    gameMode: 'Money Matters',
  },

  FIN_NEEDS_VS_WANTS: {
    id: 'FIN_NEEDS_VS_WANTS',
    name: 'Needs vs Wants',
    pillar: 'FIN',
    minAge: 5,
    maxAge: 13,
    description: 'Distinguish essential from optional purchases',
    coreCompetencies: ['Essential vs optional', 'Prioritization', 'Resource scarcity'],
    allowedQuestionTypes: ['drag-drop', 'scenario-choice', 'slider-allocation', 'multi-step-consequence'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Sort items: food vs toys' },
      medium: { ages: [8, 9, 10, 11, 12, 13], complexity: 'Fixed budget, cover needs first, allocate wants' },
    },
    tier: 'premium',
    gameMode: 'Money Matters',
  },

  FIN_GIVING_SHARING: {
    id: 'FIN_GIVING_SHARING',
    name: 'Giving & Sharing Money',
    pillar: 'FIN',
    minAge: 8,
    maxAge: 17,
    description: 'Allocate money in group contexts, fairness, generosity',
    coreCompetencies: ['Fairness', 'Generosity', 'Group decisions', 'Social responsibility'],
    allowedQuestionTypes: ['scenario-choice', 'slider-allocation', 'multi-step-consequence', 'case-study'],
    difficulties: {
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Split group gift money fairly' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Donation decisions, weighing personal vs collective benefit' },
    },
    tier: 'premium',
    gameMode: 'Money Matters',
  },

  FIN_BASIC_INVESTMENT: {
    id: 'FIN_BASIC_INVESTMENT',
    name: 'Where Money Grows',
    pillar: 'FIN',
    minAge: 11,
    maxAge: 17,
    description: 'Understand interest, risk, and investment basics',
    coreCompetencies: ['Interest', 'Risk vs reward', 'Inflation', 'Long-term growth'],
    allowedQuestionTypes: ['multi-step-consequence', 'slider-allocation', 'case-study', 'multi-variable'],
    difficulties: {
      hard: { ages: [11, 12, 13], complexity: 'Savings account vs piggy bank, simple interest' },
      expert: { ages: [14, 15, 16, 17], complexity: 'Risk allocation, inflation impact, compound interest' },
    },
    tier: 'premium',
    gameMode: 'Money Matters',
  },

  // =========================================================================
  // PILLAR 4: LIFE MASTERY (LIFE) — 8 SUB-SKILLS — PREMIUM
  // =========================================================================

  LIFE_DAILY_PLANNING: {
    id: 'LIFE_DAILY_PLANNING',
    name: 'Planning Your Day',
    pillar: 'LIFE',
    minAge: 5,
    maxAge: 14,
    description: 'Arrange activities in realistic schedules with time limits',
    coreCompetencies: ['Time management', 'Prioritization', 'Scheduling', 'Task sequencing'],
    allowedQuestionTypes: ['timeline-planning', 'sequence-ordering', 'drag-drop', 'multi-step-consequence'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: '3-4 tasks, no time pressure, all fit in day' },
      medium: { ages: [8, 9, 10, 11], complexity: '5-6 tasks, 30-min windows, some conflicts' },
      hard: { ages: [12, 13, 14], complexity: '7-8 tasks, tight 15-min windows, fixed appointments' },
    },
    tier: 'premium',
    gameMode: 'Real World',
  },

  LIFE_SIMPLE_COOKING: {
    id: 'LIFE_SIMPLE_COOKING',
    name: 'Cooking & Nutrition',
    pillar: 'LIFE',
    minAge: 5,
    maxAge: 17,
    description: 'Follow recipes, understand healthy choices',
    coreCompetencies: ['Recipe following', 'Sequence', 'Nutrition', 'Safety'],
    allowedQuestionTypes: ['sequence-ordering', 'scenario-choice', 'drag-drop', 'multi-step-consequence'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: '3-4 step recipes (sandwich)' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: '5-7 step recipes, ingredient substitutions' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Multi-dish meals, nutrition optimization' },
    },
    tier: 'premium',
    gameMode: 'Real World',
  },

  LIFE_TIME_MANAGEMENT: {
    id: 'LIFE_TIME_MANAGEMENT',
    name: 'Time Management',
    pillar: 'LIFE',
    minAge: 7,
    maxAge: 17,
    description: 'Estimate task durations, calibrate planning',
    coreCompetencies: ['Time estimation', 'Calibration', 'Buffer planning', 'Productivity'],
    allowedQuestionTypes: ['slider-allocation', 'timeline-planning', 'multi-step-consequence', 'goal-tracker'],
    difficulties: {
      medium: { ages: [7, 8, 9, 10, 11], complexity: 'Estimate 3-5 tasks, compare to actual' },
      hard: { ages: [12, 13, 14, 15, 16, 17], complexity: 'Multi-day planning, deadline management' },
    },
    tier: 'premium',
    gameMode: 'Real World',
  },

  LIFE_SAFETY_AWARENESS: {
    id: 'LIFE_SAFETY_AWARENESS',
    name: 'Safety & Emergencies',
    pillar: 'LIFE',
    minAge: 5,
    maxAge: 14,
    description: 'Respond to emergencies (fire, lost, injury)',
    coreCompetencies: ['Emergency response', 'Risk assessment', 'Seeking help', 'Prevention'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-would-you-do', 'case-study'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Fire, getting lost — basic responses' },
      medium: { ages: [8, 9, 10, 11], complexity: 'Multiple options, evaluate best choice' },
      hard: { ages: [12, 13, 14], complexity: 'Complex emergencies, triage, resource constraints' },
    },
    tier: 'premium',
    gameMode: 'Real World',
  },

  LIFE_HEALTH_DECISIONS: {
    id: 'LIFE_HEALTH_DECISIONS',
    name: 'Health & Wellbeing',
    pillar: 'LIFE',
    minAge: 8,
    maxAge: 17,
    description: 'Make health choices (sleep, exercise, screen time, food)',
    coreCompetencies: ['Sleep hygiene', 'Exercise', 'Screen time', 'Nutrition', 'Habit formation'],
    allowedQuestionTypes: ['timeline-planning', 'multi-step-consequence', 'goal-tracker', 'slider-allocation'],
    difficulties: {
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Daily choices, see weekly cumulative effect' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Long-term habit formation, stress management' },
    },
    tier: 'premium',
    gameMode: 'Real World',
  },

  LIFE_HOUSEHOLD_TASKS: {
    id: 'LIFE_HOUSEHOLD_TASKS',
    name: 'Helping at Home',
    pillar: 'LIFE',
    minAge: 3,
    maxAge: 10,
    description: 'Sequence household tasks (laundry, table-setting, cleaning)',
    coreCompetencies: ['Task sequencing', 'Responsibility', 'Contribution', 'Organization'],
    allowedQuestionTypes: ['sequence-ordering', 'drag-drop', 'timeline-planning', 'scenario-choice'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'Simple sequences (get dressed, set table)' },
      medium: { ages: [8, 9, 10], complexity: 'Multi-task cleaning with time limits' },
    },
    tier: 'premium',
    gameMode: 'Real World',
  },

  LIFE_GOAL_SETTING: {
    id: 'LIFE_GOAL_SETTING',
    name: 'Setting & Tracking Goals',
    pillar: 'LIFE',
    minAge: 10,
    maxAge: 17,
    description: 'Set 2-week goals, break into steps, track progress',
    coreCompetencies: ['Goal-setting', 'Milestone planning', 'Progress tracking', 'Adaptation'],
    allowedQuestionTypes: ['goal-tracker', 'timeline-planning', 'multi-step-consequence', 'open-response'],
    difficulties: {
      medium: { ages: [10, 11, 12, 13], complexity: '2-week goals, daily checkboxes' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Multi-month goals, adaptive planning' },
    },
    tier: 'premium',
    gameMode: 'Real World',
  },

  LIFE_PROBLEM_SOLVING_REAL: {
    id: 'LIFE_PROBLEM_SOLVING_REAL',
    name: 'Real-World Problem Solving',
    pillar: 'LIFE',
    minAge: 8,
    maxAge: 17,
    description: 'Solve realistic problems with constraints (time, resources, people)',
    coreCompetencies: ['Constraint navigation', 'Improvisation', 'Prioritization', 'Decision under pressure'],
    allowedQuestionTypes: ['multi-step-consequence', 'scenario-choice', 'case-study', 'strategy-game'],
    difficulties: {
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Single constraint (time OR money)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Multiple constraints, trade-offs, creativity required' },
    },
    tier: 'premium',
    gameMode: 'Real World',
  },

  // =========================================================================
  // PILLAR 5: DIGITAL & TECH THINKING (TECH) — 8 SUB-SKILLS — PREMIUM
  // =========================================================================

  TECH_ONLINE_SAFETY: {
    id: 'TECH_ONLINE_SAFETY',
    name: 'Online Safety',
    pillar: 'TECH',
    minAge: 5,
    maxAge: 14,
    description: 'Identify safe vs unsafe online situations',
    coreCompetencies: ['Scam recognition', 'Privacy protection', 'Reporting', 'Trusted adults'],
    allowedQuestionTypes: ['scenario-choice', 'chat-simulation', 'multi-step-consequence', 'what-would-you-do'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Obvious scams (FREE PRIZE!)' },
      medium: { ages: [8, 9, 10, 11], complexity: 'Subtle dangers (friendly stranger)' },
      hard: { ages: [12, 13, 14], complexity: 'Complex scenarios (hacked friend account)' },
    },
    tier: 'premium',
    gameMode: 'Tech Detectives',
  },

  TECH_STRANGER_DANGER: {
    id: 'TECH_STRANGER_DANGER',
    name: 'Talking to Strangers Online',
    pillar: 'TECH',
    minAge: 5,
    maxAge: 12,
    description: 'Protect personal info, recognize grooming attempts',
    coreCompetencies: ['Privacy boundaries', 'Stranger recognition', 'Info protection', 'Reporting'],
    allowedQuestionTypes: ['chat-simulation', 'scenario-choice', 'multi-step-consequence', 'what-would-you-do'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Never share address/school' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Recognize manipulation tactics' },
    },
    tier: 'premium',
    gameMode: 'Tech Detectives',
  },

  TECH_SCREEN_TIME: {
    id: 'TECH_SCREEN_TIME',
    name: 'Screen Time Awareness',
    pillar: 'TECH',
    minAge: 7,
    maxAge: 14,
    description: 'Balance screen vs non-screen activities',
    coreCompetencies: ['Time awareness', 'Balance', 'Self-regulation', 'Consequences'],
    allowedQuestionTypes: ['timeline-planning', 'slider-allocation', 'multi-step-consequence', 'goal-tracker'],
    difficulties: {
      medium: { ages: [7, 8, 9, 10], complexity: 'Plan daily balance, see mood impact' },
      hard: { ages: [11, 12, 13, 14], complexity: 'Weekly patterns, habit formation' },
    },
    tier: 'premium',
    gameMode: 'Tech Detectives',
  },

  TECH_HOW_APPS_WORK: {
    id: 'TECH_HOW_APPS_WORK',
    name: 'How Apps & Websites Work',
    pillar: 'TECH',
    minAge: 8,
    maxAge: 14,
    description: 'Understand input → processing → output',
    coreCompetencies: ['Mental model of tech', 'Input/output', 'Data flow', 'Debugging'],
    allowedQuestionTypes: ['sequence-ordering', 'scenario-choice', 'drag-drop', 'strategy-game'],
    difficulties: {
      medium: { ages: [8, 9, 10, 11], complexity: 'Simple app logic (button → action)' },
      hard: { ages: [12, 13, 14], complexity: 'Conditional logic, loops, data storage' },
    },
    tier: 'premium',
    gameMode: 'Tech Detectives',
  },

  TECH_DATA_PRIVACY: {
    id: 'TECH_DATA_PRIVACY',
    name: 'My Data, My Choice',
    pillar: 'TECH',
    minAge: 10,
    maxAge: 17,
    description: 'Evaluate app permissions, protect personal data',
    coreCompetencies: ['Data collection awareness', 'Permission evaluation', 'Privacy settings', 'Risk assessment'],
    allowedQuestionTypes: ['scenario-choice', 'case-study', 'multi-step-consequence', 'what-would-you-do'],
    difficulties: {
      medium: { ages: [10, 11, 12], complexity: 'Evaluate 3-4 permissions (location, photos, contacts)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Complex privacy trade-offs, terms of service' },
    },
    tier: 'premium',
    gameMode: 'Tech Detectives',
  },

  TECH_FAKE_NEWS: {
    id: 'TECH_FAKE_NEWS',
    name: 'Real vs Fake Information',
    pillar: 'TECH',
    minAge: 10,
    maxAge: 17,
    description: 'Evaluate credibility, spot fake news and clickbait',
    coreCompetencies: ['Source evaluation', 'Clickbait recognition', 'Cross-checking', 'Credibility judgment'],
    allowedQuestionTypes: ['case-study', 'source-evaluation', 'evidence-evaluation', 'scenario-choice'],
    difficulties: {
      medium: { ages: [10, 11, 12, 13], complexity: 'Obvious fake news (DINOSAURS ALIVE!)' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Subtle misinformation, deepfakes, propaganda' },
    },
    tier: 'premium',
    gameMode: 'Tech Detectives',
  },

  TECH_CODING_THINKING: {
    id: 'TECH_CODING_THINKING',
    name: 'Computational Thinking',
    pillar: 'TECH',
    minAge: 8,
    maxAge: 17,
    description: 'Break problems into steps, create algorithms',
    coreCompetencies: ['Decomposition', 'Pattern recognition', 'Abstraction', 'Algorithm design'],
    allowedQuestionTypes: ['sequence-ordering', 'strategy-game', 'scenario-choice', 'drag-drop'],
    difficulties: {
      medium: { ages: [8, 9, 10, 11], complexity: 'Step-by-step instructions (robot sandwich)' },
      hard: { ages: [12, 13, 14, 15, 16, 17], complexity: 'Loops, conditionals, optimization' },
    },
    tier: 'premium',
    gameMode: 'Tech Detectives',
  },

  TECH_AI_LITERACY: {
    id: 'TECH_AI_LITERACY',
    name: 'Understanding AI',
    pillar: 'TECH',
    minAge: 11,
    maxAge: 17,
    description: 'Understand how AI works, when to trust it, its limitations',
    coreCompetencies: ['AI basics', 'Pattern recognition', 'Bias awareness', 'Limitations', 'Ethics'],
    allowedQuestionTypes: ['case-study', 'scenario-choice', 'ethical-dilemma', 'evidence-evaluation'],
    difficulties: {
      hard: { ages: [11, 12, 13, 14], complexity: 'AI makes mistakes, detect AI-generated content' },
      expert: { ages: [15, 16, 17], complexity: 'Bias in AI, ethical dilemmas, AI + human collaboration' },
    },
    tier: 'premium',
    gameMode: 'Tech Detectives',
  },

  // =========================================================================
  // PILLAR 6: SOCIAL & CIVIC RESPONSIBILITY (CIVIC) — 8 SUB-SKILLS — PREMIUM
  // =========================================================================

  CIVIC_FAIRNESS: {
    id: 'CIVIC_FAIRNESS',
    name: 'Understanding Fairness',
    pillar: 'CIVIC',
    minAge: 3,
    maxAge: 10,
    description: 'Evaluate resource distribution, understand equity vs equality',
    coreCompetencies: ['Resource distribution', 'Equity vs equality', 'Justice', 'Perspective-taking'],
    allowedQuestionTypes: ['scenario-choice', 'drag-drop', 'multi-step-consequence', 'what-would-you-do'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'Equal split vs need-based' },
      medium: { ages: [8, 9, 10], complexity: 'Context-dependent fairness (effort, need, contribution)' },
    },
    tier: 'premium',
    gameMode: 'Community Builder',
  },

  CIVIC_TEAMWORK: {
    id: 'CIVIC_TEAMWORK',
    name: 'Working as a Team',
    pillar: 'CIVIC',
    minAge: 5,
    maxAge: 14,
    description: 'Collaborate to solve problems, understand interdependence',
    coreCompetencies: ['Collaboration', 'Interdependence', 'Role assignment', 'Communication'],
    allowedQuestionTypes: ['multi-step-consequence', 'strategy-game', 'scenario-choice', 'drag-drop'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Simple collaboration puzzles' },
      medium: { ages: [8, 9, 10, 11], complexity: 'Role specialization, coordination' },
      hard: { ages: [12, 13, 14], complexity: 'Complex projects, conflict resolution in teams' },
    },
    tier: 'premium',
    gameMode: 'Community Builder',
  },

  CIVIC_HELPING_OTHERS: {
    id: 'CIVIC_HELPING_OTHERS',
    name: 'Helping & Volunteering',
    pillar: 'CIVIC',
    minAge: 5,
    maxAge: 13,
    description: 'Choose how to help, understand impact',
    coreCompetencies: ['Empathy', 'Service', 'Impact awareness', 'Contribution'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-would-you-do', 'case-study'],
    difficulties: {
      easy: { ages: [5, 6, 7], complexity: 'Simple helping scenarios (walk dog, make card)' },
      medium: { ages: [8, 9, 10, 11, 12, 13], complexity: 'Evaluate most impactful help, trade-offs' },
    },
    tier: 'premium',
    gameMode: 'Community Builder',
  },

  CIVIC_ENVIRONMENT: {
    id: 'CIVIC_ENVIRONMENT',
    name: 'Caring for the Environment',
    pillar: 'CIVIC',
    minAge: 7,
    maxAge: 17,
    description: 'Understand long-term impact of daily choices',
    coreCompetencies: ['Sustainability', 'Impact awareness', 'Habit formation', 'Climate literacy'],
    allowedQuestionTypes: ['timeline-planning', 'multi-step-consequence', 'case-study', 'goal-tracker'],
    difficulties: {
      medium: { ages: [7, 8, 9, 10, 11, 12], complexity: 'Daily choices, weekly cumulative impact' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Systemic change, policy impact, activism' },
    },
    tier: 'premium',
    gameMode: 'Community Builder',
  },

  CIVIC_CULTURAL_RESPECT: {
    id: 'CIVIC_CULTURAL_RESPECT',
    name: 'Respecting Differences',
    pillar: 'CIVIC',
    minAge: 7,
    maxAge: 17,
    description: 'Practice perspective-taking with diverse characters',
    coreCompetencies: ['Perspective-taking', 'Inclusion', 'Cultural awareness', 'Anti-bias'],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'case-study', 'what-would-you-do'],
    difficulties: {
      medium: { ages: [7, 8, 9, 10, 11, 12], complexity: 'Multi-faith/culture scenarios, inclusion decisions' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Systemic bias, allyship, advocacy' },
    },
    tier: 'premium',
    gameMode: 'Community Builder',
  },

  CIVIC_LEADERSHIP: {
    id: 'CIVIC_LEADERSHIP',
    name: 'Simple Leadership',
    pillar: 'CIVIC',
    minAge: 10,
    maxAge: 17,
    description: 'Lead a group, make decisions, handle conflict',
    coreCompetencies: ['Decision-making', 'Delegation', 'Conflict resolution', 'Responsibility'],
    allowedQuestionTypes: ['multi-step-consequence', 'scenario-choice', 'case-study', 'strategy-game'],
    difficulties: {
      medium: { ages: [10, 11, 12, 13], complexity: 'Team captain scenarios, delegate tasks' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Handle slackers, mediate conflicts, tough calls' },
    },
    tier: 'premium',
    gameMode: 'Community Builder',
  },

  CIVIC_VOTING_DECISIONS: {
    id: 'CIVIC_VOTING_DECISIONS',
    name: 'How Decisions Are Made Together',
    pillar: 'CIVIC',
    minAge: 11,
    maxAge: 17,
    description: 'Understand voting, consensus, compromise',
    coreCompetencies: ['Majority rule', 'Consensus', 'Compromise', 'Minority rights'],
    allowedQuestionTypes: ['case-study', 'scenario-choice', 'multi-step-consequence', 'debate'],
    difficulties: {
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'Majority vs consensus vs compromise, evaluate fairness' },
    },
    tier: 'premium',
    gameMode: 'Community Builder',
  },

  CIVIC_GLOBAL_AWARENESS: {
    id: 'CIVIC_GLOBAL_AWARENESS',
    name: 'Understanding the World',
    pillar: 'CIVIC',
    minAge: 11,
    maxAge: 17,
    description: 'Connect global events to local impact',
    coreCompetencies: ['Global connections', 'Cause-effect chains', 'Interdependence', 'Systems thinking'],
    allowedQuestionTypes: ['case-study', 'multi-step-consequence', 'system-diagram', 'scenario-choice'],
    difficulties: {
      hard: { ages: [11, 12, 13, 14], complexity: 'Trace global event → local impact (drought → food prices)' },
      expert: { ages: [15, 16, 17], complexity: 'Complex systems (trade, climate, migration)' },
    },
    tier: 'premium',
    gameMode: 'Community Builder',
  },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get all sub-skills for a pillar
 */
export function getSubSkillsForPillar(pillar: SkillPillar): SubSkillDefinition[] {
  return Object.values(SKILLS).filter((skill) => skill.pillar === pillar);
}

/**
 * Get all applicable sub-skills for a child's age
 */
export function getApplicableSubSkills(age: number, pillars?: SkillPillar[]): SubSkillDefinition[] {
  return Object.values(SKILLS).filter(
    (skill) =>
      age >= skill.minAge &&
      age <= skill.maxAge &&
      (!pillars || pillars.includes(skill.pillar))
  );
}

/**
 * Get all free sub-skills
 */
export function getFreeSubSkills(): SubSkillDefinition[] {
  return Object.values(SKILLS).filter((skill) => skill.tier === 'free');
}

/**
 * Get all premium sub-skills
 */
export function getPremiumSubSkills(): SubSkillDefinition[] {
  return Object.values(SKILLS).filter((skill) => skill.tier === 'premium');
}

/**
 * Check if a sub-skill is available for a child (age + tier)
 */
export function isSubSkillAvailable(
  subSkillId: string,
  age: number,
  hasPremium: boolean
): boolean {
  const skill = SKILLS[subSkillId];
  if (!skill) return false;

  const ageOk = age >= skill.minAge && age <= skill.maxAge;
  const tierOk = skill.tier === 'free' || hasPremium;

  return ageOk && tierOk;
}

/**
 * Get difficulty level for a sub-skill at a given age
 */
export function getDifficultyForAge(subSkillId: string, age: number): DifficultyLevel | null {
  const skill = SKILLS[subSkillId];
  if (!skill) return null;

  // Check each difficulty level to see if age is in range
  if (skill.difficulties.easy?.ages.includes(age)) return 'easy';
  if (skill.difficulties.medium?.ages.includes(age)) return 'medium';
  if (skill.difficulties.hard?.ages.includes(age)) return 'hard';
  if (skill.difficulties.expert?.ages.includes(age)) return 'expert';

  return null;
}

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validate that a question references a valid sub-skill
 */
export function validateQuestionSkillId(subSkillId: string): boolean {
  return subSkillId in SKILLS;
}

/**
 * Validate that a question type is allowed for a sub-skill
 */
export function validateQuestionType(subSkillId: string, questionType: QuestionType): boolean {
  const skill = SKILLS[subSkillId];
  if (!skill) return false;
  return skill.allowedQuestionTypes.includes(questionType);
}

/**
 * Get total sub-skill count
 */
export function getTotalSubSkillCount(): number {
  return Object.keys(SKILLS).length;
}

/**
 * Get counts by pillar
 */
export function getSubSkillCountByPillar(): Record<SkillPillar, number> {
  return {
    EQ: getSubSkillsForPillar('EQ').length,
    LOGIC: getSubSkillsForPillar('LOGIC').length,
    FIN: getSubSkillsForPillar('FIN').length,
    LIFE: getSubSkillsForPillar('LIFE').length,
    TECH: getSubSkillsForPillar('TECH').length,
    CIVIC: getSubSkillsForPillar('CIVIC').length,
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  SKILLS,
  SKILL_PILLARS,
  AGE_GROUPS,
  getAgeGroup,
  getSubSkillsForPillar,
  getApplicableSubSkills,
  getFreeSubSkills,
  getPremiumSubSkills,
  isSubSkillAvailable,
  getDifficultyForAge,
  validateQuestionSkillId,
  validateQuestionType,
  getTotalSubSkillCount,
  getSubSkillCountByPillar,
};
