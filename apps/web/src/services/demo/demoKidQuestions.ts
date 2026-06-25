/**
 * DemoKidQuestions — curated question set for the DemoKid 3-question session.
 *
 * These are selected manually (not randomised) to guarantee the best demo experience:
 * - Q1: Regulation / mindfulness framing (always first per design doc)
 * - Q2: EQ question at emotionalProximity = 'stranger', lowest eligible Bloom level
 * - Q3: Reflection moment (age-appropriate)
 *
 * Lookup by ageGroup — returns the right 3 questions for that band.
 * All questions are pre-filtered from the canonical think-feel question bank.
 *
 * @see doc/ftue/01_demo_experience.md §Step 4
 * @module services/demo/demoKidQuestions
 */

import type { AgeGroup } from '@/services/storage/demoKidStore';

export interface SimpleDemoQuestion {
  /** Question ID (matches canonical bank) */
  id: string;
  /** Purpose: why this question is in the demo */
  purpose: 'regulation' | 'eq-stranger' | 'reflection';
  /** Age groups this question is eligible for */
  eligibleAgeGroups: AgeGroup[];
  /** Bloom level */
  bloomLevel: 'REMEMBER' | 'UNDERSTAND' | 'APPLY' | 'ANALYZE';
  /** Emotional proximity framing */
  emotionalProximity: 'self' | 'friend' | 'stranger' | 'community';
  /** Scenario text (en) */
  scenario: string;
  /** Question prompt (en) */
  prompt: string;
  /** Max choices to show for this age group */
  maxChoices: 2 | 3 | 4;
  /** Choices (id + label + helpfulness + thinkingPattern) */
  choices: Array<{
    id: string;
    label: string;
    helpfulness: 1 | 2 | 3 | 4 | 5;
    thinkingPattern: string;
    emoji: string;
  }>;
  /** Reflection / insight shown after answer */
  reflection: string;
}

// ─── Q1: Regulation / Mindfulness ────────────────────────────────────────────

const Q1_REGULATION: SimpleDemoQuestion = {
  id: 'demo-q1-regulation',
  purpose: 'regulation',
  eligibleAgeGroups: ['3-5', '6-7', '8-10', '11-13', '14-18'],
  bloomLevel: 'UNDERSTAND',
  emotionalProximity: 'self',
  maxChoices: 3,
  scenario: 'Before we start our thinking adventure, let\'s get our brain ready.',
  prompt: 'How are you feeling right now?',
  choices: [
    { id: 'calm', label: '😌 Calm and ready', helpfulness: 5, thinkingPattern: 'Self-awareness', emoji: '😌' },
    { id: 'excited', label: '😄 Excited and bouncy', helpfulness: 4, thinkingPattern: 'Emotional recognition', emoji: '😄' },
    { id: 'unsure', label: '🤔 A bit unsure', helpfulness: 4, thinkingPattern: 'Honest self-reflection', emoji: '🤔' },
  ],
  reflection: 'Noticing how we feel is the first superpower of a great thinker.',
};

// ─── Q2: EQ — Stranger proximity ─────────────────────────────────────────────

const Q2_EQ_STRANGER_3_7: SimpleDemoQuestion = {
  id: 'demo-q2-eq-stranger-3-7',
  purpose: 'eq-stranger',
  eligibleAgeGroups: ['3-5', '6-7'],
  bloomLevel: 'UNDERSTAND',
  emotionalProximity: 'stranger',
  maxChoices: 3,
  scenario: 'A child you don\'t know drops their lunchbox and everything spills out. They look like they might cry.',
  prompt: 'What do you do?',
  choices: [
    { id: 'help', label: '🤝 Help them pick it up and smile', helpfulness: 5, thinkingPattern: 'Active compassion', emoji: '🤝' },
    { id: 'walk', label: '🚶 Walk past — you don\'t know them', helpfulness: 2, thinkingPattern: 'Stranger hesitation', emoji: '🚶' },
    { id: 'tell', label: '💬 Tell a grown-up nearby', helpfulness: 4, thinkingPattern: 'Help-seeking', emoji: '💬' },
  ],
  reflection: 'You noticed someone needed help even when you didn\'t know them. That\'s empathy in action.',
};

const Q2_EQ_STRANGER_8_PLUS: SimpleDemoQuestion = {
  id: 'demo-q2-eq-stranger-8plus',
  purpose: 'eq-stranger',
  eligibleAgeGroups: ['8-10', '11-13', '14-18'],
  bloomLevel: 'APPLY',
  emotionalProximity: 'stranger',
  maxChoices: 4,
  scenario: 'A new student at school is sitting alone at lunch. Your friends say "don\'t bother — they\'re weird." You\'ve never spoken to them.',
  prompt: 'What do you do?',
  choices: [
    { id: 'sit', label: '🪑 Sit with them and introduce yourself', helpfulness: 5, thinkingPattern: 'Active compassion', emoji: '🪑' },
    { id: 'invite', label: '👋 Invite them to join your table', helpfulness: 5, thinkingPattern: 'Connector', emoji: '👋' },
    { id: 'wave', label: '😊 Make eye contact and smile — maybe tomorrow', helpfulness: 3, thinkingPattern: 'Gradual approach', emoji: '😊' },
    { id: 'ignore', label: '🙈 Stay with your friends — it\'s awkward', helpfulness: 2, thinkingPattern: 'Peer conformity', emoji: '🙈' },
  ],
  reflection: 'Choosing kindness toward a stranger takes more courage than choosing kindness for a friend.',
};

// ─── Q3: Reflection moment ────────────────────────────────────────────────────

const Q3_REFLECTION_3_7: SimpleDemoQuestion = {
  id: 'demo-q3-reflection-3-7',
  purpose: 'reflection',
  eligibleAgeGroups: ['3-5', '6-7'],
  bloomLevel: 'UNDERSTAND',
  emotionalProximity: 'self',
  maxChoices: 3,
  scenario: 'Think about a time you felt really happy.',
  prompt: 'What made that moment happy?',
  choices: [
    { id: 'people', label: '👫 Being with people I love', helpfulness: 5, thinkingPattern: 'Relational thinking', emoji: '👫' },
    { id: 'play', label: '🎮 Doing something fun', helpfulness: 4, thinkingPattern: 'Joy recognition', emoji: '🎮' },
    { id: 'help', label: '💕 Helping someone', helpfulness: 5, thinkingPattern: 'Prosocial motivation', emoji: '💕' },
  ],
  reflection: 'The things that make us happy often show us what matters most to us.',
};

const Q3_REFLECTION_8_PLUS: SimpleDemoQuestion = {
  id: 'demo-q3-reflection-8plus',
  purpose: 'reflection',
  eligibleAgeGroups: ['8-10', '11-13', '14-18'],
  bloomLevel: 'ANALYZE',
  emotionalProximity: 'self',
  maxChoices: 4,
  scenario: 'Think about the last time you made a decision you\'re not sure about.',
  prompt: 'What does that feeling of unsureness tell you?',
  choices: [
    { id: 'values', label: '⚖��� That I care about doing the right thing', helpfulness: 5, thinkingPattern: 'Ethical reasoning', emoji: '⚖️' },
    { id: 'learn', label: '📚 That I\'m still learning — and that\'s okay', helpfulness: 5, thinkingPattern: 'Growth mindset', emoji: '📚' },
    { id: 'others', label: '💭 That I\'m thinking about how it affects others', helpfulness: 5, thinkingPattern: 'Perspective-taking', emoji: '💭' },
    { id: 'focus', label: '🎯 That I need more information before deciding', helpfulness: 4, thinkingPattern: 'Analytical thinking', emoji: '🎯' },
  ],
  reflection: 'Feeling unsure is not a weakness — it\'s a sign of a careful thinker.',
};

// ─── Question set builder ─────────────────────────────────────────────────────

/**
 * Get the 3 demo questions appropriate for the given age group.
 * Returns [Q1 regulation, Q2 EQ stranger, Q3 reflection].
 */
export function getDemoKidQuestions(ageGroup: AgeGroup): SimpleDemoQuestion[] {
  const isYoung = ageGroup === '3-5' || ageGroup === '6-7';

  return [
    Q1_REGULATION,
    isYoung ? Q2_EQ_STRANGER_3_7 : Q2_EQ_STRANGER_8_PLUS,
    isYoung ? Q3_REFLECTION_3_7 : Q3_REFLECTION_8_PLUS,
  ];
}

/** Maximum number of choices to show for a given age group. */
export function getMaxChoicesForAge(ageGroup: AgeGroup): 2 | 3 | 4 {
  if (ageGroup === '3-5') return 3;  // MODULE_BIBLE: never >3 choices for 3-5
  if (ageGroup === '6-7') return 4;  // never >4 for 6-7
  return 4;
}

