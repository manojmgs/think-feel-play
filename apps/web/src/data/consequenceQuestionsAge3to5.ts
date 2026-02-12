/**
 * Consequence-Based Questions for Ages 3-5 (Tiny Explorers)
 * Phase 7: Extended Age Groups per MASTER_DESIGN_FRAMEWORK
 *
 * Per Framework Ages 3-5 Rules:
 * - Simple cause → effect
 * - Maximum 2-3 choices (not 4)
 * - Large touch targets
 * - Audio-first (story read aloud)
 * - No timer pressure
 * - Character-driven stories
 */

import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const consequenceQuestionsAge3to5: ConsequenceQuestion[] = [
  // ============================================
  // Sharing - Simple cause and effect
  // ============================================
  {
    id: 'tiny-sharing-1',
    scenario: {
      setup: "Teddy Bear has one cookie. Bunny looks at the cookie and looks sad.",
      character: "Teddy Bear",
      emotion: "calm",
      otherCharacters: ["Bunny"],
      visualAsset: "teddy-cookie",
    },
    challenge: "What does Teddy Bear do?",
    choices: [
      {
        id: 'a',
        action: "Breaks the cookie in half and gives some to Bunny",
        consequence: {
          immediate: "Bunny smiles big! Now both friends are eating yummy cookies together.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Sharing makes everyone happy!",
        },
        thinkingPattern: "Sharing",
        helpfulness: 5,
        emoji: "🍪",
      },
      {
        id: 'b',
        action: "Eats the whole cookie alone",
        consequence: {
          immediate: "Bunny's ears droop down. Bunny walks away slowly.",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Keeping for self",
        helpfulness: 2,
        emoji: "😢",
      },
      {
        id: 'c',
        action: "Gives the whole cookie to Bunny",
        consequence: {
          immediate: "Bunny is happy! But now Teddy Bear has no cookie.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "It's nice to share, but you can keep some too!",
        },
        thinkingPattern: "Over-giving",
        helpfulness: 3,
        emoji: "🎁",
      },
    ],
    skill: "empathy",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["sharing", "friendship", "kindness"],
    optimalTimeSeconds: 60,
  },

  // ============================================
  // Feelings - Recognizing emotions
  // ============================================
  {
    id: 'tiny-feelings-1',
    scenario: {
      setup: "Puppy's ball rolled under the couch. Puppy can't reach it!",
      character: "Puppy",
      emotion: "sad",
      visualAsset: "puppy-ball",
    },
    challenge: "How does Puppy feel?",
    choices: [
      {
        id: 'a',
        action: "Puppy feels sad because the ball is stuck",
        consequence: {
          immediate: "Yes! When we lose something, we feel sad. That's okay!",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "It's okay to feel sad sometimes",
        },
        thinkingPattern: "Emotion recognition",
        helpfulness: 5,
        emoji: "😢",
      },
      {
        id: 'b',
        action: "Puppy feels happy",
        consequence: {
          immediate: "Hmm, Puppy lost the ball. That usually makes us feel not happy.",
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Emotion exploration",
        helpfulness: 2,
        emoji: "😊",
      },
      {
        id: 'c',
        action: "Puppy feels sleepy",
        consequence: {
          immediate: "Sleepy is when we're tired. Losing a toy makes a different feeling.",
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Emotion exploration",
        helpfulness: 2,
        emoji: "😴",
      },
    ],
    skill: "emotion",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["emotions", "feelings", "recognition"],
    optimalTimeSeconds: 45,
  },

  // ============================================
  // Helping - Simple problem solving
  // ============================================
  {
    id: 'tiny-helping-1',
    scenario: {
      setup: "Kitten dropped all her crayons on the floor. Crayons are everywhere!",
      character: "You",
      emotion: "calm",
      otherCharacters: ["Kitten"],
      visualAsset: "kitten-crayons",
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Help Kitten pick up the crayons",
        consequence: {
          immediate: "Kitten purrs happily! Together you pick up all the crayons super fast!",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Helping friends feels good!",
        },
        thinkingPattern: "Helping",
        helpfulness: 5,
        emoji: "🖍️",
      },
      {
        id: 'b',
        action: "Keep playing with your own toys",
        consequence: {
          immediate: "Kitten picks up crayons alone. It takes a long time.",
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Self-focus",
        helpfulness: 2,
        emoji: "🧸",
      },
    ],
    skill: "empathy",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["helping", "kindness", "friendship"],
    optimalTimeSeconds: 45,
  },

  // ============================================
  // Turn-taking
  // ============================================
  {
    id: 'tiny-turns-1',
    scenario: {
      setup: "Duck and Frog both want to go down the slide. There's only room for one!",
      character: "Duck",
      emotion: "calm",
      otherCharacters: ["Frog"],
      visualAsset: "slide-friends",
    },
    challenge: "What should happen?",
    choices: [
      {
        id: 'a',
        action: "Duck goes first, then Frog goes next",
        consequence: {
          immediate: "Wheee! Duck slides down! Then Frog slides down! Both friends had fun!",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Taking turns means everyone gets to play!",
        },
        thinkingPattern: "Turn-taking",
        helpfulness: 5,
        emoji: "🛝",
      },
      {
        id: 'b',
        action: "Both try to go at the same time",
        consequence: {
          immediate: "Oops! They bump into each other. Nobody goes down the slide.",
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Impatience",
        helpfulness: 1,
        emoji: "💥",
      },
    ],
    skill: "problem-solving",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["turn-taking", "patience", "social-skills"],
    optimalTimeSeconds: 45,
  },

  // ============================================
  // Saying Sorry
  // ============================================
  {
    id: 'tiny-sorry-1',
    scenario: {
      setup: "Elephant was running and accidentally knocked over Mouse's tower of blocks!",
      character: "Elephant",
      emotion: "surprised",
      otherCharacters: ["Mouse"],
      visualAsset: "elephant-blocks",
    },
    challenge: "What should Elephant do?",
    choices: [
      {
        id: 'a',
        action: "Says 'I'm sorry!' and helps build the tower again",
        consequence: {
          immediate: "Mouse smiles! Together they build an even bigger tower!",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Saying sorry and helping fixes mistakes!",
        },
        thinkingPattern: "Accountability + Repair",
        helpfulness: 5,
        emoji: "🧱",
      },
      {
        id: 'b',
        action: "Runs away without saying anything",
        consequence: {
          immediate: "Mouse looks at the broken tower and cries.",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 1,
        emoji: "🏃",
      },
    ],
    skill: "empathy",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["apology", "mistakes", "repair"],
    optimalTimeSeconds: 45,
  },
];

export default consequenceQuestionsAge3to5;
