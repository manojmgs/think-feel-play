/**
 * Easy-Level Logic Detective (ScenarioQuestions) for Ages 3-7
 * Simple reasoning and planning scenarios
 *
 * Design Principles:
 * - Visual/concrete thinking (no abstract concepts)
 * - 2-3 choices maximum
 * - Immediate, obvious outcomes
 * - No planning tokens at easy level
 * - Success-oriented (most choices work, but one is optimal)
 */

import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';

export const scenarioQuestionsAges3to7Easy: ScenarioQuestion[] = [
  // ============================================
  // 1. SIZE COMPARISON - Which Fits?
  // ============================================
  {
    id: 'easy-logic-size-1',
    ageBand: '8-12',
    difficulty: 'easy',
    domain: {
      primary: 'critical-thinking',
      secondary: [],
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['size-comparison', 'spatial-reasoning'],
        emotional: [],
        logical: ['matching'],
        mathematical: [],
        scientific: [],
        linguistic: [],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 0, efficientSolution: 0, novelStrategy: 0 },
      domainMultiplier: 1,
    },
    scenario: {
      text: "You have a big teddy bear and three boxes: small, medium, and large.",
      visualAssets: {
        background: 'bg/indoor/room',
        characters: { main: 'char/toys/teddy_bear' },
        objects: ['obj/box_small', 'obj/box_medium', 'obj/box_large'],
      },
    },
    challenge: "Which box can fit the big teddy bear?",
    choices: [
      {
        id: 'small-box',
        action: "Try the small box",
        emoji: '📦',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: "Oh no! The teddy bear is way too big for this little box.",
            visual: 'vfx/error',
            sound: 'sfx/error',
          },
          step2: {
            text: "The bear's head sticks out. It doesn't fit!",
            visual: 'char/toys/teddy_bear',
            sound: 'sfx/emotions/sad_tone',
          },
          step3: {
            text: "Small things fit in small boxes, big things need big boxes.",
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: 'Try a bigger box!',
        },
      },
      {
        id: 'medium-box',
        action: "Try the medium box",
        emoji: '📦',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: "Almost! But the teddy bear is squished and uncomfortable.",
            visual: 'char/toys/teddy_bear',
            sound: 'sfx/squish',
          },
          step2: {
            text: "The bear barely fits. A bigger box would be better!",
            visual: 'vfx/squeeze',
            sound: 'sfx/emotions/concerned',
          },
          step3: {
            text: "Things should fit comfortably, not be squished.",
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: 'Can you find a box with more room?',
        },
      },
      {
        id: 'large-box',
        action: "Use the large box",
        emoji: '📦',
        outcome: 'optimal',
        attemptResult: {
          step1: {
            text: "Great choice! The teddy bear fits perfectly in the large box!",
            visual: 'char/toys/teddy_bear',
            sound: 'sfx/success',
          },
          step2: {
            text: "The bear has room to spare and is comfortable.",
            visual: 'vfx/sparkle',
            sound: 'sfx/emotions/happy_chime',
          },
          step3: {
            text: "Matching the size of the box to the toy keeps things safe and neat!",
            visual: 'ui/icons/checkmark',
            sound: 'sfx/emotions/happy_chime',
          },
        },
      },
    ],
  },

  // ============================================
  // 2. PATTERN RECOGNITION
  // ============================================
  {
    id: 'easy-logic-pattern-1',
    ageBand: '8-12',
    difficulty: 'easy',
    domain: {
      primary: 'math',
      secondary: [],
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['pattern-recognition', 'sequencing'],
        emotional: [],
        logical: ['pattern-matching'],
        mathematical: ['patterns'],
        scientific: [],
        linguistic: [],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 0, efficientSolution: 0, novelStrategy: 0 },
      domainMultiplier: 1,
    },
    scenario: {
      text: "You see a line of colored blocks: Red, Blue, Red, Blue, Red, ___",
      visualAssets: {
        background: 'bg/indoor/room',
        characters: { main: 'char/humans/emotions/child_thinking' },
        objects: ['obj/blocks/red', 'obj/blocks/blue', 'obj/blocks/yellow'],
      },
    },
    challenge: "What comes next in the pattern?",
    choices: [
      {
        id: 'red-block',
        action: "Put a red block next",
        emoji: '🔴',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: "Not quite! If we put red here, we'd have two reds together.",
            visual: 'vfx/error',
            sound: 'sfx/error',
          },
          step2: {
            text: "The pattern goes red-blue-red-blue. Look at it again!",
            visual: 'obj/blocks/red',
            sound: 'sfx/emotions/thinking',
          },
          step3: {
            text: "Patterns repeat in the same way each time.",
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: 'Look at the colors carefully!',
        },
      },
      {
        id: 'blue-block',
        action: "Put a blue block next",
        emoji: '🔵',
        outcome: 'optimal',
        attemptResult: {
          step1: {
            text: "Perfect! Blue is next! The pattern goes Red, Blue, Red, Blue.",
            visual: 'obj/blocks/blue',
            sound: 'sfx/success',
          },
          step2: {
            text: "You found it! The pattern continues correctly.",
            visual: 'vfx/sparkle',
            sound: 'sfx/emotions/happy_chime',
          },
          step3: {
            text: "Recognizing patterns helps us know what comes next!",
            visual: 'ui/icons/checkmark',
            sound: 'sfx/emotions/happy_chime',
          },
        },
      },
      {
        id: 'yellow-block',
        action: "Put a yellow block next",
        emoji: '🟡',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: "Oops! Yellow isn't in this pattern.",
            visual: 'obj/blocks/yellow',
            sound: 'sfx/error',
          },
          step2: {
            text: "It's only red and blue blocks that repeat.",
            visual: 'ui/icons/pattern',
            sound: 'sfx/emotions/thinking',
          },
          step3: {
            text: "Patterns only use the colors that are already there.",
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: 'Use the colors from the pattern!',
        },
      },
    ],
  },

  // ============================================
  // 3. SIMPLE PLANNING - Beach Day
  // ============================================
  {
    id: 'easy-logic-plan-beach-1',
    ageBand: '8-12',
    difficulty: 'easy',
    domain: {
      primary: 'critical-thinking',
      secondary: [],
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['planning', 'context-awareness'],
        emotional: [],
        logical: ['decision-making'],
        mathematical: [],
        scientific: [],
        linguistic: [],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 0, efficientSolution: 1, novelStrategy: 0 },
      domainMultiplier: 1,
    },
    scenario: {
      text: "Mom says 'We're going to the beach! What should we bring?'",
      visualAssets: {
        background: 'bg/outdoor/beach',
        characters: { main: 'char/humans/emotions/child_happy' },
        objects: ['obj/beach/towel', 'obj/beach/sunscreen', 'obj/beach/toys'],
      },
    },
    challenge: "What do we need for the beach?",
    choices: [
      {
        id: 'towel-sunscreen-toys',
        action: "Bring towel, sunscreen, and beach toys",
        emoji: '🏖️',
        outcome: 'optimal',
        attemptResult: {
          step1: {
            text: "Great thinking! We have everything we need.",
            visual: 'obj/beach/towel',
            sound: 'sfx/success',
          },
          step2: {
            text: "Towel to dry off, sunscreen to stay safe, and toys to play!",
            visual: 'vfx/sparkle',
            sound: 'sfx/emotions/happy_chime',
          },
          step3: {
            text: "Planning ahead means we have what we need to have fun!",
            visual: 'ui/icons/checkmark',
            sound: 'sfx/emotions/happy_chime',
          },
        },
      },
      {
        id: 'coat-gloves-boots',
        action: "Bring winter coat, gloves, and boots",
        emoji: '🧥',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: "Wait - those are for winter! At the beach it's sunny and warm.",
            visual: 'obj/winter/coat',
            sound: 'sfx/error',
          },
          step2: {
            text: "Wrong clothes for the weather! We need different things!",
            visual: 'ui/icons/weather_sun',
            sound: 'sfx/emotions/thinking',
          },
          step3: {
            text: "We need to think about what the weather will be like.",
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: 'What do we use at the beach?',
        },
      },
      {
        id: 'books-homework-pencils',
        action: "Bring books, homework, and pencils",
        emoji: '📚',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: "Hmm, those are for school! At the beach we want to play!",
            visual: 'obj/school/books',
            sound: 'sfx/error',
          },
          step2: {
            text: "We forgot the play items! The beach is for fun, not school work.",
            visual: 'char/humans/emotions/child_confused',
            sound: 'sfx/emotions/thinking',
          },
          step3: {
            text: "Different places need different things.",
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: 'What makes beach time fun?',
        },
      },
    ],
  },
];

export default scenarioQuestionsAges3to7Easy;
