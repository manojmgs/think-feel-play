/**
 * SKILL TAXONOMY MASTER CONFIGURATION
 * Think-Feel-Play — Single Source of Truth for All Skill Definitions
 * 
 * @version 1.1
 * @created February 1, 2026
 * @updated April 21, 2026 — Logic taxonomy enrichment (examplePrompts, teacherNote, psychologistNote, brainTrainerNote; minAge fixes for METACOGNITION→12 and FORMAL→13)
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
  /** Primary-teacher perspective note for content authors */
  teacherNote?: string;
  /** Child-psychologist developmental constraint note */
  psychologistNote?: string;
  /** Brain-trainer cognitive-load note */
  brainTrainerNote?: string;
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
    cognitiveStage: 'concrete',
    developmentalTier: 1,
    workingMemoryLoad: 1,
    prerequisiteSkills: [],
    unlocksSkills: ['EQ_EMOTION_UNDERSTANDING', 'EQ_SELF_AWARENESS'],
    description: 'The ability to identify, name, and express emotions in oneself and others. Beginning with the four core feelings, children progressively build a richer emotional vocabulary. Topics: feelings recognition + emotion expression (3-5); emotion words with reasons (5-7); complex and mixed emotions (8-10); nuanced vocabulary (11-17).',
    coreCompetencies: [
      'Identify and name basic emotions (happy, sad, angry, scared)',
      'Read facial expressions and body language cues',
      'Use emotion vocabulary in context',
      'Distinguish between emotions of different intensity',
      'Describe simultaneous or mixed emotions (ages 8+)',
    ],
    allowedQuestionTypes: ['image-choice', 'emotion-face', 'scenario-choice', 'what-would-you-do', 'tap-to-select'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "Mia just got a puppy! Look at her face. Is she happy, sad, or angry?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "Dev fell off his bicycle and hurt his knee. His friends laughed. How do you think Dev feels right now?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "Priya worked hard on her drawing but it was not selected for the art show. She feels proud but also disappointed. What are these two feelings called together?" },
      '11-13': { choicesMax: 5, scenarioType: 'interpersonal', examplePrompt: "Raj achieved something he worked hard for, but his best friend did not. He feels happy yet awkward. Which emotion word best describes this mix?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "You feel happy that summer has started but also sad because you will miss your friends. This simultaneous feeling is called what, and how does naming it help you?" },
    },
    teacherNote: "Start with only 4 core emotions. Add vocabulary gradually. Never correct an emotion label — explore it: 'Tell me more about that feeling.'",
    psychologistNote: "Ages 3-5 cannot hold two emotions simultaneously — mixed feelings develop from age 6. Do not test mixed emotions before age 6.",
    brainTrainerNote: "Keep choices at 3 max for ages 3-5. Working memory load of 1 means one emotion, one context cue, one question.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_SELF_AWARENESS: {
    id: 'EQ_SELF_AWARENESS',
    name: 'Self-Awareness & Identity',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 2,
    workingMemoryLoad: 2,
    prerequisiteSkills: ['EQ_EMOTION_AWARENESS'],
    unlocksSkills: ['EQ_SELF_REGULATION', 'EQ_RESILIENCE'],
    description: 'Understanding one's own feelings, triggers, strengths, and emerging identity. Topics: gentle self-talk (3-5); confidence-building (5-7); managing comparison and self-image (8-10); forming identity (11-13); integrating self-worth and values (14-17).',
    coreCompetencies: [
      'Describe personal feelings and what causes them',
      'Use kind self-talk instead of harsh inner criticism',
      'Identify personal strengths and areas for growth',
      'Manage social comparison and self-image pressure',
      'Build a coherent sense of identity and personal values',
    ],
    allowedQuestionTypes: ['scenario-choice', 'what-would-you-do', 'emotion-face', 'open-response'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "You drew a picture but it didn't look the way you wanted. What could you say to yourself to feel better?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "Aisha is nervous about speaking in class. She thinks 'I can't do this.' What could she say to herself instead?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "Your classmate always gets higher grades. You're starting to feel like you're not smart enough. What is a helpful way to think about this?" },
      '11-13': { choicesMax: 4, scenarioType: 'interpersonal', examplePrompt: "Your friends all like football but you prefer painting. They tease you. How do you stay confident in who you are?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "You've changed your opinion on something you used to believe strongly. Does this mean you were wrong before, or does it mean you're growing?" },
    },
    teacherNote: "Children build self-concept from how adults reflect them. Avoid comparisons with peers. Focus on 'I notice you…' language to strengthen self-perception accurately and kindly.",
    psychologistNote: "Social comparison peaks at ages 8-12 and creates significant identity disruption. Self-awareness work must actively counter comparison pressure before it becomes internalised negative self-talk.",
    brainTrainerNote: "Self-awareness requires a metacognitive loop: observe feeling → name it → trace its cause. Each step is separate. For ages 3-7 only ask the first step; add layers progressively.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_EMOTION_UNDERSTANDING: {
    id: 'EQ_EMOTION_UNDERSTANDING',
    name: 'Emotion Understanding & Cause-Effect',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 2,
    workingMemoryLoad: 2,
    prerequisiteSkills: ['EQ_EMOTION_AWARENESS'],
    unlocksSkills: ['EQ_EMPATHY', 'EQ_CONFLICT_RESOLUTION'],
    description: 'Understanding why emotions arise, how they change, and how the same event can produce different feelings in different people. Topics: basic cause-effect of feelings (3-5); mixed feelings and emotion words with reasons (5-7); predicting emotional reactions (8-10); identifying triggers and emotional contagion (11-13); long-term emotional consequences (14-17).',
    coreCompetencies: [
      'Connect events to the emotions they cause',
      'Understand that emotions have reasons',
      'Predict how another person might feel in a given situation',
      'Recognise mixed or contradictory feelings',
      'Trace long-term emotional consequences of choices',
    ],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-next', 'what-would-you-do'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "Sam's ice cream fell on the floor. How do you think Sam feels? Why?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "Lena got invited to a party but her best friend was not. How might Lena feel about going now?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "The team won the match, but one player who made a mistake is not celebrating. Why might that player feel differently from the rest?" },
      '11-13': { choicesMax: 5, scenarioType: 'interpersonal', examplePrompt: "Your friend gets angry whenever homework is mentioned. What might be the deeper reason behind this trigger, and how could understanding it change how you talk to them?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "You chose to end a friendship to protect your mental health but now feel guilty. Trace the chain of feelings: what caused the guilt, and what does that tell you about what you value?" },
    },
    teacherNote: "Ask 'Why do you think they feel that way?' after every emotion identification. The 'because' is the whole point. Never give the reason — let children reason it themselves.",
    psychologistNote: "Theory of Mind (understanding others have different inner states) develops between ages 4-6. Before age 4, children expect everyone feels what they feel. Do not test perspective-emotion prediction before age 5.",
    brainTrainerNote: "Cause-effect reasoning requires holding two things in working memory: the event AND the emotion. For ages 3-5, present one clue at a time. For 8+, introduce multiple actors with different emotional states.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_SELF_REGULATION: {
    id: 'EQ_SELF_REGULATION',
    name: 'Self-Regulation & Impulse Control',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 2,
    workingMemoryLoad: 2,
    prerequisiteSkills: ['EQ_EMOTION_AWARENESS'],
    unlocksSkills: ['EQ_CONFLICT_RESOLUTION', 'EQ_RESILIENCE'],
    description: 'Managing emotions and impulses through calming strategies, delayed gratification, and coping techniques. Topics: calm-down skills and waiting/patience (3-5); basic self-control and simple strategies (5-7); frustration tolerance (8-10); identifying and coping with triggers (11-13); stress regulation under pressure (14-17).',
    coreCompetencies: [
      'Use calming strategies (deep breaths, counting, body scan)',
      'Tolerate waiting and manage frustration',
      'Choose a thoughtful response over an impulsive one',
      'Identify personal triggers before reacting',
      'Apply stress-regulation techniques under pressure',
    ],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-would-you-do', 'strategy-game'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "You really want the red crayon but your friend is using it. Your hands want to grab it. What is a calmer thing to do?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "Mia is very angry because her brother broke her toy. She wants to shout. What are two things she could do to calm down first?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "You are losing a board game and feel really frustrated. You want to flip the board. What does that feeling tell you, and what would you do instead?" },
      '11-13': { choicesMax: 4, scenarioType: 'interpersonal', examplePrompt: "Every time a certain classmate speaks, you feel your jaw tighten. You realise this is a trigger. What is the first step to managing your response before it becomes a reaction?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "You have exams, a friendship problem, and a family disagreement all at once. Your body feels tight and your mind is scattered. Design a personal stress-regulation sequence — what are the steps?" },
    },
    teacherNote: "Never say 'calm down' — model the strategy first. Validate the emotion before offering the strategy: 'I can see you are really frustrated. Let's try…'",
    psychologistNote: "Impulse control is neurological, not moral. The prefrontal cortex is not fully developed until age 25. Treat dysregulation as a skill gap, not a character flaw. Ages 3-5 need physical strategies; ages 11+ benefit from cognitive reappraisal.",
    brainTrainerNote: "Self-regulation is the highest-load EQ task — it requires simultaneously noticing the feeling, recalling the strategy, and suppressing the impulse. Reduce load by automating strategies through practice scenarios.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_EMPATHY: {
    id: 'EQ_EMPATHY',
    name: 'Empathy & Perspective-Taking',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 2,
    workingMemoryLoad: 2,
    prerequisiteSkills: ['EQ_EMOTION_AWARENESS'],
    unlocksSkills: ['EQ_SOCIAL_SKILLS', 'EQ_CONFLICT_RESOLUTION'],
    description: "The ability to understand and share another person's feelings, and to see situations from their viewpoint. Topics: kindness and inclusion (3-5); perspective-taking in friendships (5-7); deeper empathy under peer pressure and digital contexts (8-10); social inclusion and leadership empathy (11-13); empathic reasoning across cultural differences (14-17).",
    coreCompetencies: [
      "Identify and share in another person's emotional experience",
      'Take another perspective in a conflict or disagreement',
      'Act with kindness and inclusion towards others',
      'Recognise when someone is excluded and respond',
      'Extend empathy across cultural and digital contexts',
    ],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-would-you-do', 'case-study'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "A new child at school is sitting alone at lunch and looks sad. What is a kind thing you could do?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "Your friend wanted to play with you but you chose another game. Now your friend looks upset. How do you think they feel, and what could you do?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "Someone in your class is being left out of the group chat. They haven't said anything but you've noticed. How might they be feeling, and what could you do?" },
      '11-13': { choicesMax: 5, scenarioType: 'interpersonal', examplePrompt: "A classmate from another culture celebrates differently. Some people are making jokes. What does this feel like from the classmate's perspective, and what would a leader do?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "You strongly disagree with a classmate's opinion on a social issue. Before you respond, you try to genuinely understand why they hold that view. What questions would you ask yourself?" },
    },
    teacherNote: "Empathy is taught through modelling and role-play. Ask 'How do you think THEY felt?' not 'How would YOU feel?' — the distinction builds genuine other-focused perspective-taking.",
    psychologistNote: "True empathy (cognitive + affective) is distinct from sympathy. Ages 3-5 show emotional contagion but not yet perspective-taking. Cognitive empathy develops from age 7-8. Both must be nurtured.",
    brainTrainerNote: "Perspective-taking is dual-load: hold your own view AND simultaneously model another's. Ages 3-5 can only do one. Design 3-5 questions to identify another's emotion from a clue only.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_SOCIAL_SKILLS: {
    id: 'EQ_SOCIAL_SKILLS',
    name: 'Social Skills & Communication',
    pillar: 'EQ',
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 2,
    workingMemoryLoad: 2,
    prerequisiteSkills: ['EQ_EMPATHY'],
    unlocksSkills: ['EQ_CONFLICT_RESOLUTION', 'EQ_RELATIONSHIPS'],
    description: 'The practical skills of positive social interaction: sharing, turn-taking, helping, listening, gratitude, cooperating in groups, and communicating assertively. Topics: sharing and turn-taking (3-5); gratitude and friend group dynamics (5-7); peer pressure and team cooperation (8-10); leadership and digital social behaviour (11-13); social pressure and advocacy (14-17).',
    coreCompetencies: [
      'Share materials and take turns without conflict',
      'Listen actively and respond with care',
      'Express gratitude and kindness in everyday interactions',
      'Cooperate in team settings under rules',
      'Navigate peer pressure and social dynamics assertively',
    ],
    allowedQuestionTypes: ['scenario-choice', 'chat-simulation', 'what-would-you-do', 'drag-drop'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "There is only one ball and two children want to play with it. What is a fair thing to do?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "Your teacher helped you when you were stuck. What is a good way to show you are thankful?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "Your group project team disagrees. Two people are louder than the others. What is the fairest way to make a decision together?" },
      '11-13': { choicesMax: 4, scenarioType: 'interpersonal', examplePrompt: "Your friend group wants you to post something online that you think is unkind. Everyone is doing it. What do you say, and how do you say it without losing the friendship?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "You are selected as team leader. Two teammates clash constantly and won't cooperate. What is your approach to make the team function well without taking sides?" },
    },
    teacherNote: "Social skills are practised, not taught through instruction. Design scenarios that require cooperation, not just knowledge of it. Role-play and pair activities are more effective than talking about social skills.",
    psychologistNote: "Peer relationships become the primary developmental context from age 7-8. Social skills failures at this stage can cause lasting rejection sensitivity. Build assertiveness (distinct from aggression or passivity) explicitly from age 8.",
    brainTrainerNote: "Social cognition is high-load: read the room, manage your own response, and model others' states simultaneously. Ages 3-5: focus on one social act at a time. Ages 8+: introduce multi-person social dynamics.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_CONFLICT_RESOLUTION: {
    id: 'EQ_CONFLICT_RESOLUTION',
    name: 'Conflict Resolution & Repair',
    pillar: 'EQ',
    // Corrected: apology and repair begin at age 3, not 8
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 3,
    workingMemoryLoad: 3,
    prerequisiteSkills: ['EQ_SOCIAL_SKILLS', 'EQ_EMPATHY'],
    unlocksSkills: ['EQ_RELATIONSHIPS', 'EQ_ETHICS'],
    description: 'Resolving interpersonal disagreements constructively, apologising sincerely, repairing broken trust, and negotiating compromise. Topics: apology and simple repair (3-5); structured conflict resolution and problem-solving (5-7); peer disagreements and fairness disputes (8-10); mediation and negotiation (11-13); repairing serious relationship breaks (14-17).',
    coreCompetencies: [
      'Offer a sincere apology and understand its purpose',
      'Identify what went wrong in a conflict without blame',
      'Negotiate a compromise that both parties can accept',
      'Mediate between others without taking sides',
      'Repair serious relationship breaks after significant harm',
    ],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'what-would-you-do', 'debate'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "You accidentally knocked over your friend's tower of blocks. They look upset. What should you do first?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "You and your friend both want to be the leader in the game. What is one fair way you could solve this problem together?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "Your friend told a secret you shared and now others know. You feel betrayed. What are the steps you should take to have a conversation that could fix things?" },
      '11-13': { choicesMax: 5, scenarioType: 'interpersonal', examplePrompt: "Two of your close friends are in a serious fight and both want you to take their side. What is the approach that helps them both without sacrificing any friendship?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "A close friendship was damaged because of something serious you said in anger. A simple 'sorry' doesn't feel like enough. Design a full repair process — what does genuine repair look like step by step?" },
    },
    teacherNote: "Teach the difference between an apology (acknowledging impact) and an excuse (explaining cause). 'I'm sorry I hurt you' is repair. 'I'm sorry you felt hurt' is deflection.",
    psychologistNote: "Children under 5 cannot yet take full responsibility in conflict — egocentrism makes it hard to see their contribution. Frame conflict resolution at 3-5 as repair (fixing the broken thing), not blame or fault-finding.",
    brainTrainerNote: "Conflict resolution is the highest-load EQ task: it requires emotional regulation, perspective-taking, and collaborative problem-solving simultaneously. Design scenarios for 3-5 that only require one repair action.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_RELATIONSHIPS: {
    id: 'EQ_RELATIONSHIPS',
    name: 'Relationships & Boundaries',
    pillar: 'EQ',
    // Corrected: friendship and basic boundaries begin at age 3, not 11
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 3,
    workingMemoryLoad: 2,
    prerequisiteSkills: ['EQ_SOCIAL_SKILLS', 'EQ_EMPATHY'],
    unlocksSkills: ['EQ_ETHICS'],
    description: 'Building, maintaining, and protecting healthy relationships — from early friendship through to romantic relationships and consent. Topics: friendship and basic boundaries (3-5); friend group dynamics (5-7); trust and belonging in peer groups (8-10); identity within relationships and healthy digital boundaries (11-13); romantic relationships, consent, and serious relational repair (14-17).',
    coreCompetencies: [
      'Recognise what makes a friendship feel safe and good',
      'Understand and assert personal boundaries',
      'Identify signs of healthy and unhealthy friendships',
      'Navigate trust, belonging, and loyalty in peer groups',
      'Understand consent and healthy romantic boundaries',
    ],
    allowedQuestionTypes: ['scenario-choice', 'case-study', 'ethical-dilemma', 'what-would-you-do'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "A child at the park keeps taking your hat without asking. You don't like it. What could you say to them?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "Your best friend now wants to play only with another child and keeps leaving you out. How does this make you feel, and what is one thing you could say?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "A friend group has an unspoken rule: you must always agree with the leader or risk being excluded. You don't agree this time. What does belonging in a healthy group look like?" },
      '11-13': { choicesMax: 5, scenarioType: 'interpersonal', examplePrompt: "Your best friend shares your private messages with others 'as a joke.' Your trust feels broken. How do you decide whether to repair the friendship or step back?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "Someone you are romantically interested in keeps asking for things that make you uncomfortable, but they say everyone does it. What does this situation tell you about consent and healthy boundaries?" },
    },
    teacherNote: "Teach boundary language explicitly from age 3. Do not wait until relationships are complicated to introduce boundaries. At 14-17, do not avoid romantic relationships in SEL — absence of education creates vulnerability.",
    psychologistNote: "Peer acceptance is the dominant psychological need from age 8-13. Rejection in this period has measurable long-term effects. Build a growth identity around values, not peer approval. At 14-17, adolescents transfer attachment needs from parents to peers/partners — developmentally normal.",
    brainTrainerNote: "Boundary-setting requires simultaneous self-assertion and social risk assessment — a dual load. Ages 3-5: focus on simple scripts. For 14-17, romantic boundaries require abstract value reasoning combined with social pressure tolerance.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_ETHICS: {
    id: 'EQ_ETHICS',
    name: 'Ethics, Fairness & Values',
    pillar: 'EQ',
    // Corrected: fairness begins at age 3, not 11
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 3,
    workingMemoryLoad: 3,
    prerequisiteSkills: ['EQ_EMOTION_UNDERSTANDING', 'EQ_SOCIAL_SKILLS'],
    unlocksSkills: [],
    description: 'Developing moral reasoning — from basic fairness to complex ethical decision-making. Topics: fairness (3-5); responsibility and honesty (5-7 and 8-10); shame vs responsibility and digital ethics (11-13); values clarification, consent as an ethical act, online reputation, and advocacy (14-17). Ethics is not rules — it is the habit of choosing based on values when no one is watching.',
    coreCompetencies: [
      'Distinguish what is fair from what is merely convenient',
      'Take responsibility for actions without shame spiralling',
      'Apply honesty as a value in difficult social situations',
      'Navigate fairness vs equality (same vs equitable treatment)',
      'Make ethical decisions under social pressure and in digital contexts',
    ],
    allowedQuestionTypes: ['ethical-dilemma', 'case-study', 'scenario-choice', 'debate', 'argument-construction'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "There are 3 cookies and 4 children. Is it fair if one child takes two? What would be a fairer way to share?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "You broke a classroom rule accidentally. Your teacher does not know. Nobody saw. What do you do, and why?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "The teacher gives extra time only to children who find the test hard. Some say this is unfair. Others say it IS fair because everyone gets what they need. Who do you think is right, and why?" },
      '11-13': { choicesMax: 5, scenarioType: 'interpersonal', examplePrompt: "You made a mistake that hurt your friend. Part of you wants to hide from them. What is the difference between feeling shame (wanting to hide) and taking responsibility (facing it)?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "You find out that a product you use was made using child labour. You enjoy the product. You can't change the whole system alone. What is the ethical response available to you?" },
    },
    teacherNote: "Ethics grows from moral emotion before it becomes moral reasoning. At ages 3-7, focus on feeling-level fairness ('How would you feel if…'). Only from age 8 introduce abstract ethical principles. Never impose a moral conclusion — guide the reasoning.",
    psychologistNote: "Kohlberg's stages: ages 3-7 are pre-conventional (rule = authority). Ages 8-12 are conventional (rule = social order). Ages 13+ begin post-conventional reasoning (rule = principle). Design questions that meet children at their current stage.",
    brainTrainerNote: "Ethical dilemmas are high cognitive load — they require holding multiple values simultaneously and accepting discomfort without resolution. Reduce load for younger ages with binary choices with clear feelings attached.",
    tier: 'free',
    gameMode: 'Think & Feel',
  },

  EQ_RESILIENCE: {
    id: 'EQ_RESILIENCE',
    name: 'Resilience & Mental Wellbeing',
    pillar: 'EQ',
    // Corrected: mistakes and repair begin at age 3, not 11
    minAge: 3,
    maxAge: 17,
    cognitiveStage: 'concrete',
    developmentalTier: 3,
    workingMemoryLoad: 2,
    prerequisiteSkills: ['EQ_SELF_REGULATION', 'EQ_SELF_AWARENESS'],
    unlocksSkills: [],
    description: 'Bouncing back from difficulty, learning from mistakes, building growth mindset, and seeking help when needed. Topics: mistakes and repair (3-5); basic growth mindset (5-7); frustration tolerance and resilience under peer pressure (8-10); building confidence after identity challenges (11-13); mental health awareness and help-seeking (14-17). Resilience is not toughness — it is the ability to feel, process, and recover.',
    coreCompetencies: [
      'Treat mistakes as information, not evidence of failure',
      'Apply growth mindset framing in difficult situations',
      'Return to equilibrium after emotional disruption',
      'Identify when to seek help and overcome the barrier to asking',
      'Build and maintain mental health habits under stress',
    ],
    allowedQuestionTypes: ['scenario-choice', 'what-would-you-do', 'goal-tracker', 'open-response'],
    difficulties: {
      '3-5': { choicesMax: 3, scenarioType: 'concrete_visible', examplePrompt: "You tried to build a tall tower but it fell down. You feel sad. What could you tell yourself, and what could you do next?" },
      '5-7': { choicesMax: 4, scenarioType: 'concrete_story', examplePrompt: "You practised a lot for a spelling test but still got some answers wrong. Your friend got them all right. How do you think about this in a way that helps you try again?" },
      '8-10': { choicesMax: 4, scenarioType: 'social_scenario', examplePrompt: "You were left out of a school event by mistake and felt really hurt. The next day you have to face the same group. What is the resilient response?" },
      '11-13': { choicesMax: 5, scenarioType: 'interpersonal', examplePrompt: "You are struggling in school and feel embarrassed to ask for help because you worry it makes you look stupid. What is getting in the way, and what is the first step to overcome that barrier?" },
      '14-17': { choicesMax: 5, scenarioType: 'abstract_reflective', examplePrompt: "You've been feeling low for a few weeks — not a bad day, but a persistent heaviness. You know something is off but don't know what to do. What does mental health awareness mean in this moment?" },
    },
    teacherNote: "Resilience is built through supported exposure to manageable difficulty — adult stays present, validates the struggle, and guides back to agency. Celebrate the attempt, not the result.",
    psychologistNote: "Growth mindset works when paired with emotional validation — effort praise without first acknowledging the difficulty can feel dismissive. Sequence: validate emotion → identify learning → acknowledge effort.",
    brainTrainerNote: "Help-seeking is the highest resilience skill because it requires overcoming shame. Build help-seeking as a positive identity marker from age 8: 'Asking for help is what clever people do.' Never frame asking for help as weakness.",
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
    description: 'Grouping objects or ideas by one visible rule (colour, shape, size, type). The entry point to all logic — the first skill that makes the world organisable. Prerequisite for LOGIC_CLASSIFICATION.',
    coreCompetencies: [
      'Group by a single observable property',
      'Recognise that things can belong to a category',
      'Separate items that do and do not fit a rule',
    ],
    allowedQuestionTypes: ['drag-drop', 'image-choice', 'tap_to_select'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: '2 groups, 1 rule, concrete visible items (e.g. sort fruit vs vegetables)' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Two-rule sorting with exceptions' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Abstract category sorting with edge cases' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Children do this naturally at age 3 with toys. The job is to make it conscious and name the rule they are using.',
    psychologistNote: 'Pre-operational stage. Child can sort by one feature but will fail on two simultaneous rules — entirely normal until age 6-7.',
    brainTrainerNote: 'Two variables max, two groups max. Any more and working memory overflows before the logic exercise begins.',
  },

  LOGIC_CLASSIFICATION: {
    id: 'LOGIC_CLASSIFICATION',
    name: 'Classification',
    pillar: 'LOGIC',
    minAge: 7,
    maxAge: 17,
    description: 'Grouping things by two or more rules simultaneously, and handling exceptions to those rules. Cognitively distinct from LOGIC_SORTING (one rule). The key move: the rule matters more than the obvious feature. Handling exceptions is what separates classification from sorting.',
    coreCompetencies: [
      'Apply two classification rules simultaneously',
      'Handle exceptions to a classification rule',
      'Use class inclusion (poodle → dog → animal)',
      'Apply three rules simultaneously (age 10+)',
      'Work with abstract or symbolic categories (age 11+)',
    ],
    allowedQuestionTypes: ['drag-drop', 'image-choice', 'scenario-choice', 'system-diagram'],
    difficulties: {
      medium: { ages: [7, 8, 9, 10, 11, 12], complexity: 'Two rules + exceptions (e.g. whale is a mammal not a fish)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Abstract symbolic categories, three rules' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Children love arguing about exceptions at age 8-9. \'Is a spider an insect?\' That argument IS the learning — emotional engagement signals cognitive load is exactly right.',
    psychologistNote: 'Piaget\'s concrete operations: children aged 7-11 can handle class inclusion with concrete examples. Pure symbolic classification requires age 11+.',
    brainTrainerNote: 'Two classification rules max for ages 7-9. Three rules only from age 10+. Always anchor with a concrete example before asking for the abstract rule.',
  },

  LOGIC_PATTERNS: {
    id: 'LOGIC_PATTERNS',
    name: 'Patterns',
    pillar: 'LOGIC',
    minAge: 3,
    maxAge: 17,
    description: 'Noticing and continuing repeating or growing sequences. The foundation of mathematical thinking and narrative reasoning. Does not require reasoning — only perception — making it safe and accessible at age 3.',
    coreCompetencies: [
      'Identify a repeating pattern (AB, ABC, AABB)',
      'Predict what comes next in a sequence',
      'Identify what is missing from a sequence',
      'Extend a growing pattern',
    ],
    allowedQuestionTypes: ['pattern-completion', 'what-next', 'drag-drop', 'sequence-ordering'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'AB repeating patterns (sun, moon, sun, moon, ___)' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Growing patterns (2, 4, 8, 16, ___)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Complex sequences (Fibonacci, prime numbers)' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Patterns are everywhere in the classroom — clapping rhythms, lining up, story structure. Use them constantly before any formal logic work.',
    psychologistNote: 'Pattern recognition is pre-logical — it requires perception, not reasoning. This makes it the safest and most accessible entry point.',
    brainTrainerNote: 'AB patterns first (age 3). ABC patterns from age 5. Growing sequences from age 6. Never skip the AB stage even with older children who are new to logic.',
  },

  LOGIC_COMPARING: {
    id: 'LOGIC_COMPARING',
    name: 'Comparing',
    pillar: 'LOGIC',
    minAge: 3,
    maxAge: 17,
    description: 'Directly comparing two things on a single dimension — which has more, which is bigger, what is the same, what is different. Logically prior to cause-effect. Avoid Piagetian conservation scenarios before age 6-7.',
    coreCompetencies: [
      'Compare two objects on one dimension (bigger, smaller, more, less)',
      'Identify similarities between two things',
      'Identify differences between two things',
      'Compare on two dimensions simultaneously (age 7+)',
    ],
    allowedQuestionTypes: ['drag-drop', 'sequence-ordering', 'image-choice', 'slider-allocation'],
    difficulties: {
      easy: { ages: [3, 4, 5, 6, 7], complexity: 'One dimension only: bigger, smaller, more, less (e.g. Fox has 3 acorns, Rabbit has 5)' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: 'Two dimensions simultaneously (size AND speed)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Multi-attribute comparison with trade-offs' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Use comparing before reasoning. \'Look at these two pictures — what is different?\' It trains children to look carefully before concluding.',
    psychologistNote: 'Conservation (Piaget) — children aged 3-5 believe a tall thin glass has more water. This is developmental, not wrong. Design questions to avoid this before age 6-7.',
    brainTrainerNote: 'Single dimension only under age 6. Two dimensions only from age 7+. Never compare more than 3 objects at once for under-10s.',
  },

  LOGIC_SEQUENCING: {
    id: 'LOGIC_SEQUENCING',
    name: 'Sequencing',
    pillar: 'LOGIC',
    minAge: 4,
    maxAge: 17,
    description: 'Ordering events or steps into their correct sequence. The cognitive prerequisite for both cause-effect reasoning and conditional (if/then) thinking. A child who cannot order events will confuse cause and effect — they often reverse them.',
    coreCompetencies: [
      'Order 3 steps of a familiar routine (first, then, last)',
      'Order 4 steps of a simple process',
      'Identify what step is missing from a sequence',
      'Explain why the order matters',
    ],
    allowedQuestionTypes: ['drag-drop', 'sequence-ordering', 'scenario-choice'],
    difficulties: {
      easy: { ages: [4, 5, 6, 7], complexity: '3-step familiar routines (make toast: put bread in → take toast out → eat it)' },
      medium: { ages: [8, 9, 10, 11, 12], complexity: '5-step procedural tasks with missing step' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Complex multi-step planning with branching' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Teach through stories before logic. Children already know beginning-middle-end from bedtime stories. Transfer that existing structure.',
    psychologistNote: 'Temporal sequencing emerges around age 4. By 5, children handle 3-step sequences reliably. 4-step from age 6. More than 4 steps: age 7+.',
    brainTrainerNote: '3-step sequences for ages 4-6. 4-step from age 6. Never more than 4 for under-8s — working memory ceiling.',
  },
  },

  LOGIC_CAUSE_EFFECT: {
    id: 'LOGIC_CAUSE_EFFECT',
    name: 'Cause & Effect',
    pillar: 'LOGIC',
    minAge: 5,
    maxAge: 17,
    description: 'Identifying that one event directly caused another. The first step into genuine reasoning — moving from observation to explanation. At ages 5-7, causation must be immediate and visible. Delayed causation requires age 9+.',
    coreCompetencies: [
      'Identify the cause of an immediate, visible event',
      'Identify the effect of a known cause',
      'Distinguish cause from effect (not reverse them)',
      'Identify multiple possible causes (age 9+)',
      'Reason about delayed or invisible causation (age 9+)',
    ],
    teacherNote: 'Always do sequencing before cause-effect. A child who cannot order events yet will reverse cause and effect — they describe the effect first.',
    psychologistNote: 'Immediate causation: age 5-6. Long-term or probabilistic causation: age 9+. Never mix them at the same question for under-9s.',
    brainTrainerNote: 'Two variables only at ages 5-7: one cause, one effect. The moment you add \'but what if...\' you have jumped to conditional reasoning — a different skill.',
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
    name: 'Conditional Reasoning',
    pillar: 'LOGIC',
    minAge: 7,
    maxAge: 17,
    description: 'Understanding if-then-else: an action or condition leads to a specific consequence. Requires holding the condition AND consequence in working memory simultaneously. Foundation of planning, rule-following, and ethical reasoning.',
    coreCompetencies: [
      'Apply a single if-then rule to a new case',
      'Apply an if-then-else rule correctly',
      'Handle double conditionals (if A and if B, then C) — age 9+',
      'Handle nested conditionals — age 11+',
      'Identify when a conditional rule has been broken',
    ],
    allowedQuestionTypes: ['scenario-choice', 'multi-step-consequence', 'strategy-game', 'sequence-ordering'],
    difficulties: {
      easy: { ages: [7, 8], complexity: 'Single if-then: the park is open if it is not raining' },
      medium: { ages: [9, 10, 11, 12], complexity: 'Double conditionals (if A AND B, then C)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Nested conditionals with branching else-clauses' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Introduce through school rules first — \'If you run in the corridor, then...\' The child already lives in a world of conditionals. We make them explicit and conscious.',
    psychologistNote: 'Single conditionals emerge at age 6-7. Double conditionals (if A and B then C) require age 9+. Nested conditionals are age 11+.',
    brainTrainerNote: 'Never introduce \'else\' before the child masters \'if-then\' alone. Two steps: teach the condition, then add the alternative. Rushing this creates confusion not complexity.',
  },

  LOGIC_PROBLEM_SOLVING: {
    id: 'LOGIC_PROBLEM_SOLVING',
    name: 'Problem Solving',
    pillar: 'LOGIC',
    minAge: 7,
    maxAge: 17,
    description: 'Identifying a problem, generating possible solutions, selecting the best one, and explaining why. The key teaching move: name the problem explicitly before jumping to solutions. Most children (and adults) skip this step.',
    coreCompetencies: [
      'Name and define the problem clearly',
      'Generate at least two possible solutions',
      'Evaluate solutions against a criterion',
      'Select and justify the best solution',
      'Anticipate consequences of the chosen solution (age 10+)',
      'Devise plans with branching paths (age 12+)',
    ],
    allowedQuestionTypes: ['strategy-game', 'multi-step-consequence', 'scenario-choice', 'what-would-you-do'],
    difficulties: {
      easy: { ages: [7, 8, 9], complexity: '2-step problems with options provided (missed bus, no taxi money — two options)' },
      medium: { ages: [10, 11, 12], complexity: '3-step, child generates options' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Branching plans with consequences and trade-offs' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'The critical move is teaching children to NAME the problem before jumping to solutions. \'What exactly is the problem here?\' changes everything.',
    psychologistNote: 'Planning ability develops through ages 7-10: two-step plans at 7, three-step at 10, branching plans at 12+. Scaffold the steps — do not demand the full chain.',
    brainTrainerNote: 'Frame every problem as three explicit questions: What is the goal? What is blocking it? What are the options? Never collapse these into one. The structure IS the cognitive training.',
  },

  LOGIC_PERSPECTIVE_SHIFT: {
    id: 'LOGIC_PERSPECTIVE_SHIFT',
    name: 'Perspective Shift',
    pillar: 'LOGIC',
    minAge: 8,
    maxAge: 17,
    description: 'Recognising that the same situation has a different logical interpretation depending on who is looking — and that both interpretations can be valid. NOT the same as EQ empathy. This is the bridge to deductive, inductive, and critical thinking.',
    coreCompetencies: [
      'Recognise that two people with different information reach different valid conclusions',
      'Argue a position opposite to your own belief',
      'Identify what information someone would need to agree with you',
      'Evaluate whose reasoning is stronger given the same information (age 11+)',
    ],
    allowedQuestionTypes: ['scenario-choice', 'case-study', 'debate'],
    difficulties: {
      medium: { ages: [8, 9, 10], complexity: 'Two people saw different things — both making sense (vase: accident vs on purpose)' },
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'Argue both sides; identify information asymmetry' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'This is the skill that signals readiness for debate. \'Can you argue the other side?\' If yes, they have perspective shift. If not, they are not ready — do not force it.',
    psychologistNote: 'Theory of mind matures by age 6-7, but LOGICAL perspective-shift emerges at 8-9. It is cognitively later than emotional perspective-taking.',
    brainTrainerNote: 'Always give the child the other person\'s information first, explicitly. Do not make them infer it. The cognitive load should be in the reasoning — not in decoding what the other person knows.',
  },

  LOGIC_DEDUCTIVE: {
    id: 'LOGIC_DEDUCTIVE',
    name: 'Deductive Reasoning',
    pillar: 'LOGIC',
    minAge: 11,
    maxAge: 17,
    description: 'From a general rule to a specific case. The conclusion MUST be true — it is guaranteed, not probable. Classic syllogism: All mammals breathe air. A dolphin is a mammal. Therefore a dolphin breathes air.',
    coreCompetencies: [
      'Apply a stated rule to a new case to reach a forced conclusion',
      'Distinguish \'must be true\' from \'probably true\'',
      'Accept a premise and reason from it even if it conflicts with personal knowledge',
      'Handle two-premise syllogisms',
      'Handle three-premise syllogisms (age 14+)',
    ],
    allowedQuestionTypes: ['scenario-choice', 'case-study', 'what-would-you-do', 'argument-construction'],
    difficulties: {
      medium: { ages: [11, 12, 13], complexity: 'Two-premise syllogisms (everyone who studies every day passes — Jess studied every day)' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Three-premise syllogisms with abstract symbols conflicting with world knowledge' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Teach through maths and grammar rules first — applying known rules to new examples. That familiarity transfers naturally into logical reasoning.',
    psychologistNote: 'Children who answer from world knowledge rather than the argument are in a transitional stage — this is normal, not failure.',
    brainTrainerNote: 'Two premises maximum for ages 11-13. Three-premise syllogisms only from age 14+. Always make Premise 1 fully explicit before introducing Premise 2.',
  },

  LOGIC_INDUCTIVE: {
    id: 'LOGIC_INDUCTIVE',
    name: 'Inductive Reasoning',
    pillar: 'LOGIC',
    minAge: 11,
    maxAge: 17,
    description: 'From specific cases to a general rule — always uncertain. The reverse of deduction. The key insight: no number of confirming cases makes an inductive conclusion certain — one counter-example disproves the rule. Pairs directly with LOGIC_HYPOTHESIS.',
    coreCompetencies: [
      'Observe multiple cases and draw a general rule',
      'State the rule as probably (not certainly) true',
      'Identify a counter-example that would break the rule',
      'Evaluate the strength of an inductive argument by number and quality of cases',
      'Distinguish strong inductive arguments from weak ones',
    ],
    allowedQuestionTypes: ['pattern-completion', 'case-study', 'what-next', 'evidence-evaluation'],
    difficulties: {
      medium: { ages: [11, 12, 13], complexity: '4 cases → probable rule; what would prove it wrong?' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Weak vs strong inductive arguments (3 students ate breakfast and got good marks)' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'This is how history and science are taught. Always ask: \'Is there any case where this might NOT be true?\' That question teaches the limits of induction.',
    psychologistNote: 'Inductive reasoning develops slightly after deductive because it requires comfort with uncertainty. Teens who need certainty struggle here — an important emotional-cognitive crossover.',
    brainTrainerNote: 'Provide 3-4 examples minimum before asking for the rule. Too few and there is no pattern to see. Too many and cognitive load overflows.',
  },

  LOGIC_SYSTEMS: {
    id: 'LOGIC_SYSTEMS',
    name: 'Systems Thinking',
    pillar: 'LOGIC',
    minAge: 8,
    maxAge: 17,
    description: 'Understanding that changing one part of a system affects other parts — and that a system can behave in ways that none of its individual parts explain. At this age stays concrete: classroom, family, sports team. Abstract systems come at age 11+.',
    coreCompetencies: [
      'Identify how one change affects another part of a system',
      'Trace a chain of effects through a 2-3 part system',
      'Understand that removing one part changes the whole system',
      'Recognise feedback loops (age 11+)',
      'Reason about abstract systems like ecosystems or economies (age 12+)',
    ],
    allowedQuestionTypes: ['system-diagram', 'multi-step-consequence', 'case-study', 'multi-variable'],
    difficulties: {
      easy: { ages: [8, 9, 10], complexity: 'Simple 2-part system: relay race runner falls — what happens to the whole team?' },
      medium: { ages: [11, 12, 13], complexity: '3-part systems with semi-abstract scenarios (school closes tuck shop)' },
      hard: { ages: [14, 15, 16, 17], complexity: 'Abstract systems with feedback loops (minimum wage effects)' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Use the class as the first system. \'If everyone talked at once, what would happen?\' Children understand systems through their own social experience first.',
    psychologistNote: 'Systems thinking requires holding multiple simultaneous relationships — not possible before age 7-8 because it requires multi-variable working memory.',
    brainTrainerNote: 'Start with 2-part systems. Move to 3-part only when 2-part is mastered. Abstract systems (economy, ecosystem) only from age 11+.',
  },

  LOGIC_CRITICAL: {
    id: 'LOGIC_CRITICAL',
    name: 'Critical Thinking',
    pillar: 'LOGIC',
    minAge: 11,
    maxAge: 17,
    description: 'Evaluating whether an argument is well-reasoned — whether evidence supports the conclusion, whether there are logic holes, whether the person has expertise or an agenda. The cognitive defence against misinformation. A dysregulated teen cannot think critically — they evaluate through feelings.',
    coreCompetencies: [
      'Ask: Is the evidence real and verifiable?',
      'Ask: Does the evidence prove the conclusion, or merely suggest it?',
      'Ask: Who benefits from me believing this?',
      'Identify common logical fallacies (strawman, ad hominem, false dichotomy — age 13+)',
      'Construct a counter-argument to a given position',
      'Evaluate the relative strength of two opposing arguments',
    ],
    allowedQuestionTypes: ['case-study', 'evidence-evaluation', 'debate', 'source-evaluation', 'argument-construction'],
    difficulties: {
      medium: { ages: [11, 12], complexity: 'Unsupported claims in adverts (9 out of 10 dentists...)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: 'Logical fallacies and complex opposing arguments' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Start with advertising. \'This celebrity\'s hair is shiny because of this shampoo.\' Children immediately see the hole. Then transfer that lens to harder examples.',
    psychologistNote: 'Critical thinking is highly vulnerable to emotional state and social pressure. A dysregulated teen cannot evaluate arguments — they will pattern-match to their feelings.',
    brainTrainerNote: 'Teach three questions explicitly: (1) Is the evidence real? (2) Does it prove or just suggest? (3) Who benefits from me believing this? These three form a permanent cognitive scaffold.',
  },

  LOGIC_HYPOTHESIS: {
    id: 'LOGIC_HYPOTHESIS',
    name: 'Hypothesis and Prediction',
    pillar: 'LOGIC',
    minAge: 8,
    maxAge: 17,
    description: 'Making a prediction (with a reason) and evaluating whether evidence supports or refutes it. Scientific reasoning loop: predict → observe → conclude. Not guessing — a hypothesis requires a reason. The sequence is non-negotiable: always predict BEFORE seeing the evidence.',
    coreCompetencies: [
      'Make a prediction and state a reason for it',
      'Evaluate whether evidence supports or refutes the hypothesis',
      'Design a simple test for a hypothesis (age 10+)',
      'Recognise confirmation bias — the tendency to look for supporting evidence only (age 11+)',
    ],
    allowedQuestionTypes: ['case-study', 'multi-step-consequence', 'evidence-evaluation', 'strategy-game'],
    difficulties: {
      medium: { ages: [8, 9, 10], complexity: 'Hypothesis provided; evaluate with given evidence (heavy ball drops same as light ball)' },
      hard: { ages: [11, 12, 13, 14, 15, 16, 17], complexity: 'Child generates hypothesis; seeks counter-evidence' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Always ask \'What do you think will happen AND why?\' — the \'why\' is the hypothesis. Without it we are just guessing.',
    psychologistNote: 'Children can hypothesise from age 7-8 but have strong confirmation bias. By age 10-11, with prompting, they can actively seek counter-evidence.',
    brainTrainerNote: 'Always provide evidence AFTER the hypothesis. Never before. The sequence is: predict → evidence → evaluate. Reversing it collapses the exercise.',
  },

  LOGIC_STRATEGIC: {
    id: 'LOGIC_STRATEGIC',
    name: 'Strategic Thinking',
    pillar: 'LOGIC',
    minAge: 11,
    maxAge: 17,
    description: 'Planning multiple moves ahead — anticipating others\' responses, future obstacles, and competing objectives. Requires holding a goal, current state, anticipated future states, AND other agents\' likely actions simultaneously. Scaffold step by step — never ask for the full chain at once.',
    coreCompetencies: [
      'Plan a 2-move sequence that anticipates one other agent\'s response',
      'Identify the goal of an opponent or other person in a situation',
      'Plan a 3-move sequence with a contingency',
      'Evaluate a strategy against possible counter-strategies',
      'Adapt a plan when the situation changes (age 13+)',
    ],
    allowedQuestionTypes: ['strategy-game', 'timeline-planning', 'multi-variable', 'slider-allocation'],
    difficulties: {
      medium: { ages: [11, 12], complexity: '2-move sequences with 2 agents (stay up late — what to do differently so parents say yes)' },
      hard: { ages: [13, 14, 15, 16, 17], complexity: '3-move plans with contingency, multiple agents' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Chess teaches this perfectly but you do not need a board. \'If you ask your teacher this way, what might they say? And then what will you do?\' That conversation IS strategic thinking.',
    psychologistNote: 'Multi-step planning requires a substantially developed prefrontal cortex — the PFC is still developing until age 25. Questions must scaffold the chain, not demand it all at once.',
    brainTrainerNote: 'Build the chain with the child one move at a time. Ask for move 1, confirm it, then ask what happens next. Never ask for all 4 moves simultaneously.',
  },

  LOGIC_METACOGNITION: {
    id: 'LOGIC_METACOGNITION',
    name: 'Metacognition',
    pillar: 'LOGIC',
    minAge: 12,
    maxAge: 17,
    description: 'Thinking about your own thinking — reflecting on HOW you arrived at a conclusion, what assumptions you made, and where your reasoning might have broken down. The highest-order skill in the taxonomy. Key prompt: \'What would you do differently next time?\' (forward-looking) not \'What went wrong?\' (backward-looking).',
    coreCompetencies: [
      'Make their reasoning process visible and explicit',
      'Identify the assumption hidden in their conclusion',
      'Name where their reasoning broke down',
      'Distinguish what they know from what they assumed',
      'Generate a forward-looking correction strategy',
    ],
    allowedQuestionTypes: ['open-response', 'what-would-you-do', 'goal-tracker', 'case-study'],
    difficulties: {
      medium: { ages: [12, 13, 14], complexity: 'Identify why you were confidently wrong; what to check next time' },
      hard: { ages: [15, 16, 17], complexity: 'Full reasoning audit: what did you assume, where could someone reasonably disagree?' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Never say \'that\'s wrong.\' Say: \'Walk me through how you got there.\' That question teaches metacognition — the child makes their invisible thinking visible.',
    psychologistNote: 'Genuine metacognition requires age 12+ because it demands recursive thinking. Younger children describe WHAT they thought, not HOW — that distinction is the developmental marker.',
    brainTrainerNote: 'The most powerful prompt is: \'What would you do differently next time?\' — not \'what went wrong.\' Backward-looking creates shame. Forward-looking activates planning circuits.',
  },

  LOGIC_FORMAL: {
    id: 'LOGIC_FORMAL',
    name: 'Formal Logic',
    pillar: 'LOGIC',
    minAge: 13,
    maxAge: 17,
    description: 'Reasoning with abstract statements, variables, and logical operators (AND, OR, NOT, IF/THEN) independent of concrete content. The child can evaluate logical validity even if premises are absurd. Underpins mathematics, computer science, philosophy, and legal reasoning.',
    coreCompetencies: [
      'Evaluate the validity of a two-premise syllogism',
      'Apply AND / OR / NOT operators correctly',
      'Test the converse, inverse, and contrapositive of a conditional statement',
      'Recognise that a valid argument can have false premises',
      'Reason with variables and abstract symbols (age 14+)',
    ],
    allowedQuestionTypes: ['argument-construction', 'evidence-evaluation', 'case-study', 'debate'],
    difficulties: {
      medium: { ages: [13, 14], complexity: 'Converse of if-then: if it is a square it has 4 equal sides — is the reverse true?' },
      hard: { ages: [15, 16, 17], complexity: 'Reason with abstract variables: if P then Q; P is false — what can you say about Q?' },
    },
    tier: 'free',
    gameMode: 'Logic Detectives',
    teacherNote: 'Link explicitly to coding (IF/ELSE) and algebra (variables). When a child writes code or solves algebra, they are doing formal logic. Name it that way.',
    psychologistNote: 'Piaget\'s formal operations emerge at 12-15. Not all adults reach full formal operations — it requires neurological maturation and deliberate practice.',
    brainTrainerNote: 'Always introduce through a familiar scenario first, then strip the content and reveal the abstract structure. Never start with the abstraction cold — it causes disengagement even in gifted teenagers.',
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
