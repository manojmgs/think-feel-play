/**
 * Sample Consequence-Based Questions
 * Per MASTER_DESIGN_FRAMEWORK Phase 3
 *
 * These replace MCQ questions with consequence-based scenarios
 * where children see what happens when they make choices.
 */

import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

// Import all age-specific question sets
import { consequenceQuestionsAges3to7Easy } from './consequenceQuestionsAges3to7Easy';
import { additionalConsequenceQuestions } from './consequenceQuestionsExtended';
import { consequenceQuestionsAge3to5 } from './consequenceQuestionsAge3to5';
import { consequenceQuestionsAge11to13 } from './consequenceQuestionsAge11to13';
import { consequenceQuestionsAge14to17 } from './consequenceQuestionsAge14to17';

export const consequenceQuestions: ConsequenceQuestion[] = [
  // ============================================
  // EMPATHY QUESTIONS - Ages 5-7, Easy
  // ============================================
  {
    id: 'empathy-001',
    scenario: {
      setup: "Max is playing with his favorite toy car. His friend Leo comes over and grabs it without asking.",
      character: "Max",
      emotion: "surprised",
      otherCharacters: ["Leo"],
    },
    challenge: "Max feels his face getting hot. What does Max do next?",
    choices: [
      {
        id: 'a',
        action: "Takes a deep breath and says 'Leo, I was playing with that. Can you ask first?'",
        consequence: {
          immediate: "Leo looks surprised, then says 'Oh, sorry! Can I play with it after you?'",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Max and Leo figured it out together",
        },
        thinkingPattern: "Self-regulation + Communication",
        helpfulness: 5,
        emoji: "🗣️",
      },
      {
        id: 'b',
        action: "Grabs the toy back quickly",
        consequence: {
          immediate: "Leo says 'Hey!' and looks upset. Now both boys are frowning.",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "The problem got bigger",
        },
        thinkingPattern: "Reactive response",
        helpfulness: 2,
        emoji: "👋",
      },
      {
        id: 'c',
        action: "Walks away and finds a grown-up",
        consequence: {
          immediate: "The teacher helps them talk it through. It takes longer but everyone feels heard.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Sometimes getting help is smart",
        },
        thinkingPattern: "Help-seeking",
        helpfulness: 4,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "Says nothing but feels angry inside",
        consequence: {
          immediate: "Leo keeps playing, not knowing Max is upset. Max's stomach starts to hurt.",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "The problem didn't go away",
        },
        thinkingPattern: "Suppression",
        helpfulness: 2,
        emoji: "😶",
      },
    ],
    reflection: {
      prompt: "What did you notice about how Max's choice changed what happened next?",
      insightToReveal: "When we share how we feel, others can understand and help",
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["friendship", "conflict", "communication"],
  },

  // ============================================
  // EMOTION QUESTIONS - Ages 5-7, Easy
  // ============================================
  {
    id: 'emotion-001',
    scenario: {
      setup: "Sara's mom says they can't go to the park today because it's raining outside.",
      character: "Sara",
      emotion: "sad",
    },
    challenge: "Sara feels disappointed. What does Sara do?",
    choices: [
      {
        id: 'a',
        action: "Says 'I'm sad we can't go, but maybe we can do something fun inside?'",
        consequence: {
          immediate: "Mom smiles and says 'Great idea! Let's build a blanket fort!'",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Sara found a new kind of fun",
        },
        thinkingPattern: "Emotion naming + Problem-solving",
        helpfulness: 5,
        emoji: "💬",
      },
      {
        id: 'b',
        action: "Stomps feet and yells 'That's not fair!'",
        consequence: {
          immediate: "Mom looks tired and says 'Please calm down.' Sara feels worse.",
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Reactive expression",
        helpfulness: 2,
        emoji: "😤",
      },
      {
        id: 'c',
        action: "Goes to her room and draws a picture of the park",
        consequence: {
          immediate: "Sara feels a little better while drawing. She imagines playing there tomorrow.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Drawing helped Sara feel better",
        },
        thinkingPattern: "Self-soothing",
        helpfulness: 4,
        emoji: "🎨",
      },
      {
        id: 'd',
        action: "Says nothing and watches TV all day",
        consequence: {
          immediate: "Sara still feels sad. The day goes by slowly.",
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 2,
        emoji: "📺",
      },
    ],
    reflection: {
      prompt: "How did Sara's choice change how she felt?",
      insightToReveal: "We can't always change what happens, but we can choose how to respond",
    },
    skill: "emotion",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["disappointment", "coping", "flexibility"],
  },

  // ============================================
  // PROBLEM-SOLVING - Ages 8-10, Medium
  // ============================================
  {
    id: 'problem-001',
    scenario: {
      setup: "Jamie has a big project due tomorrow, but just realized an important piece is missing from the supplies.",
      character: "Jamie",
      emotion: "worried",
    },
    challenge: "Jamie only has one hour before the store closes. What does Jamie do?",
    choices: [
      {
        id: 'a',
        action: "Makes a list of what's needed and asks a parent to drive to the store",
        consequence: {
          immediate: "They get the supplies with 10 minutes to spare. Jamie feels relieved.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Planning ahead solved the problem",
        },
        thinkingPattern: "Planning + Help-seeking",
        helpfulness: 5,
        emoji: "📝",
      },
      {
        id: 'b',
        action: "Decides to use different materials that are already at home",
        consequence: {
          immediate: "Jamie gets creative with what's available. The project looks different but works!",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Sometimes constraints spark creativity",
        },
        thinkingPattern: "Adaptive thinking",
        helpfulness: 5,
        emoji: "💡",
      },
      {
        id: 'c',
        action: "Panics and does nothing, hoping it will work out",
        consequence: {
          immediate: "An hour passes. The store closes. Jamie still doesn't have the supplies.",
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "Avoidance under stress",
        helpfulness: 1,
        emoji: "😰",
      },
      {
        id: 'd',
        action: "Calls a friend to ask if they have extra supplies to share",
        consequence: {
          immediate: "The friend has extras! They arrange to meet. Problem solved.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Friends can help when we ask",
        },
        thinkingPattern: "Resourcefulness",
        helpfulness: 5,
        emoji: "📞",
      },
    ],
    reflection: {
      prompt: "What made some choices work better than others?",
      insightToReveal: "When we face problems, taking action (even small steps) usually helps more than waiting",
    },
    skill: "problem-solving",
    ageGroup: "8-10",
    difficulty: "medium",
    tags: ["planning", "resourcefulness", "time-pressure"],
  },

  // ============================================
  // LOGIC - Ages 8-10, Medium
  // ============================================
  {
    id: 'logic-001',
    scenario: {
      setup: "Alex needs to water 4 plants, feed the fish, and finish homework before dinner in 45 minutes. Watering takes 5 minutes per plant, fish takes 5 minutes, homework takes 20 minutes.",
      character: "Alex",
      emotion: "calm",
    },
    challenge: "How should Alex organize the tasks?",
    choices: [
      {
        id: 'a',
        action: "Does homework first (20 min), then plants (20 min), then fish (5 min) = 45 min exactly",
        consequence: {
          immediate: "Alex finishes right as dinner is called. Perfect timing!",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Planning the order saved time",
        },
        thinkingPattern: "Sequential planning",
        helpfulness: 5,
        emoji: "📋",
      },
      {
        id: 'b',
        action: "Starts with plants, gets distracted looking at bugs, forgets the time",
        consequence: {
          immediate: "Alex only finishes the plants and fish. Homework isn't done.",
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "Distraction without monitoring",
        helpfulness: 2,
        emoji: "🐛",
      },
      {
        id: 'c',
        action: "Does homework (20 min) while waiting for plants to soak (parallel task)",
        consequence: {
          immediate: "Alex finishes everything with 10 minutes to spare!",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Some tasks can happen at the same time",
        },
        thinkingPattern: "Parallel processing",
        helpfulness: 5,
        emoji: "⏱️",
      },
      {
        id: 'd',
        action: "Decides homework is too hard and plays video games instead",
        consequence: {
          immediate: "Nothing gets done. Alex has to do everything after dinner, missing game time.",
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 1,
        emoji: "🎮",
      },
    ],
    reflection: {
      prompt: "Which thinking patterns helped Alex use time wisely?",
      insightToReveal: "Planning the order of tasks and doing parallel tasks can save time",
    },
    skill: "logic",
    ageGroup: "8-10",
    difficulty: "medium",
    tags: ["time-management", "planning", "sequencing"],
  },

  // ============================================
  // EMPATHY - Ages 11-13, Hard
  // ============================================
  {
    id: 'empathy-002',
    scenario: {
      setup: "Taylor notices that their friend Jordan has been sitting alone at lunch for the past week. Other classmates are spreading rumors about Jordan.",
      character: "Taylor",
      emotion: "worried",
      otherCharacters: ["Jordan"],
    },
    challenge: "Taylor has to decide what to do about the situation.",
    choices: [
      {
        id: 'a',
        action: "Sits with Jordan and asks 'Hey, I've noticed you've been alone. Want to talk?'",
        consequence: {
          immediate: "Jordan looks relieved and shares what's been happening. They feel less alone.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Being present matters more than having answers",
        },
        thinkingPattern: "Active compassion",
        helpfulness: 5,
        emoji: "🤝",
      },
      {
        id: 'b',
        action: "Tells a teacher about the rumors without talking to Jordan first",
        consequence: {
          immediate: "The teacher addresses it, but Jordan feels embarrassed that it became a bigger deal.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Help is good, but checking with the person first shows respect",
        },
        thinkingPattern: "Well-intentioned but missed perspective",
        helpfulness: 3,
        emoji: "👨‍🏫",
      },
      {
        id: 'c',
        action: "Defends Jordan loudly in front of everyone: 'Stop spreading those lies!'",
        consequence: {
          immediate: "Some people stop, but others start rumors about Taylor too. Jordan feels awkward.",
          characterReaction: "confused",
          situationChange: "stays-same",
          longTermHint: "Public confrontation can backfire",
        },
        thinkingPattern: "Confrontational defense",
        helpfulness: 3,
        emoji: "📢",
      },
      {
        id: 'd',
        action: "Thinks 'It's not my problem' and does nothing",
        consequence: {
          immediate: "The rumors continue. Jordan looks sadder each day. Taylor feels guilty.",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Bystander passivity",
        helpfulness: 1,
        emoji: "🚶‍♂️",
      },
    ],
    reflection: {
      prompt: "Why might some ways of helping work better than others?",
      insightToReveal: "The best help often starts with listening and understanding before acting",
    },
    skill: "empathy",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["social-dynamics", "bullying", "friendship", "courage"],
  },
];


// Combined pool of all consequence questions (all age groups)
const allConsequenceQuestions = [
  ...consequenceQuestions,
  ...consequenceQuestionsAges3to7Easy, // NEW: Easy questions for young kids!
  ...additionalConsequenceQuestions,
  ...consequenceQuestionsAge3to5,
  ...consequenceQuestionsAge11to13,
  ...consequenceQuestionsAge14to17,
];

/**
 * Get questions filtered by criteria
 * Includes questions for all age groups: 3-5, 5-7, 8-10, 11-13, 14-17
 */
export const getConsequenceQuestions = (options?: {
  skill?: string;
  ageGroup?: string;
  difficulty?: string;
  count?: number;
}): ConsequenceQuestion[] => {
  let filtered = [...allConsequenceQuestions];

  if (options?.skill) {
    filtered = filtered.filter(q => q.skill === options.skill);
  }
  if (options?.ageGroup) {
    filtered = filtered.filter(q => q.ageGroup === options.ageGroup);
  }
  if (options?.difficulty) {
    filtered = filtered.filter(q => q.difficulty === options.difficulty);
  }

  // Shuffle
  filtered = filtered.sort(() => Math.random() - 0.5);

  // Limit count
  if (options?.count) {
    filtered = filtered.slice(0, options.count);
  }

  return filtered;
};

/**
 * Get total count of available consequence questions
 */
export const getConsequenceQuestionCount = (): number => {
  return allConsequenceQuestions.length;
};

/**
 * Get count by age group
 */
export const getConsequenceQuestionCountByAgeGroup = (): Record<string, number> => {
  const counts: Record<string, number> = {};
  allConsequenceQuestions.forEach(q => {
    counts[q.ageGroup] = (counts[q.ageGroup] || 0) + 1;
  });
  return counts;
};

export default consequenceQuestions;
