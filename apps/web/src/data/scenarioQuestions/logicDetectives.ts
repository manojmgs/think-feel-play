import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import { DOMAINS } from '@/constants/domains';

// Import easy-level questions for ages 3-7
import { scenarioQuestionsAges3to7Easy } from '../scenarioQuestionsAges3to7Easy';

/**
 * Logic Detectives (ScenarioQuestions) — v1 pack
 * Target: ageBand 8–12 and 12–15 only (per Blueprint v3.1)
 *
 * Notes:
 * - Each choice reveals a 3-step consequence chain (step1 → step2 → step3)
 * - No right/wrong labels; outcome is internal only
 * - Reflection gate uses canonical triggersAfter=3 (gate opens on attempt 4)
 */
export const logicDetectiveScenarioQuestions: ScenarioQuestion[] = [
  {
    id: 'ld-8-12-01-lost-notebook',
    ageBand: '8-12',
    difficulty: 'easy',
    domain: {
      primary: 'critical-thinking',
      secondary: ['language'],
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['cause-effect', 'attention-to-detail'],
        emotional: [],
        logical: ['evidence-checking'],
        mathematical: [],
        scientific: [],
        linguistic: ['communication'],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
      domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
    },
    scenario: {
      text: "You can’t find your science notebook. Class starts in 5 minutes.",
      visualAssets: {
        background: 'bg/indoor/classroom/classroom_empty',
        characters: { main: 'char/humans/emotions/child_thinking' },
        objects: ['obj/school/notebook_blue', 'obj/school/backpack_red'],
      },
    },
    challenge: 'What should you do first?',
    rationalePrompt: { enabled: true, soft: true },
    reflectionGate: {
      triggersAfter: 3,
      questions: [
        { text: "What pattern do you notice in your tries?", required: true, minLength: 10 },
        { text: "What will you do differently on the next attempt?", required: true, minLength: 10 },
      ],
    },
    choices: [
      {
        id: 'a',
        action: 'Check the last place you used it (desk → backpack)',
        emoji: '🧭',
        outcome: 'optimal',
        attemptResult: {
          step1: {
            text: 'You retrace your steps and look in one place at a time.',
            visual: 'vfx/transitions/fade_in',
            sound: 'sfx/actions/looking',
          },
          step2: {
            text: 'You notice the notebook is tucked behind a folder.',
            visual: 'obj/school/notebook_blue',
            sound: 'sfx/emotions/happy_chime',
          },
          step3: {
            text: 'You walk into class calm and ready.',
            visual: 'char/humans/emotions/child_calm',
            sound: 'sfx/emotions/happy_chime',
          },
        },
      },
      {
        id: 'b',
        action: 'Dump everything out of your backpack fast',
        emoji: '🧺',
        outcome: 'risky',
        attemptResult: {
          step1: {
            text: 'Papers spill everywhere and items roll away.',
            visual: 'vfx/particles/stars_burst',
            sound: 'sfx/actions/drop',
          },
          step2: {
            text: 'You find some things, but it’s hard to see what’s missing.',
            visual: 'obj/school/backpack_red',
            sound: 'sfx/emotions/sad_tone',
          },
          step3: {
            text: 'Time runs down and you feel rushed.',
            visual: 'ui/icons/timer_warning',
            sound: 'sfx/emotions/sad_tone',
          },
          tryAgainPrompt: 'What’s a calmer, step-by-step way to search?',
        },
      },
      {
        id: 'c',
        action: 'Ask a friend to look while you do something else',
        emoji: '🤝',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: 'Your friend looks, but they don’t know your routine.',
            visual: 'char/humans/emotions/child_confused',
            sound: 'sfx/emotions/sad_tone',
          },
          step2: {
            text: 'You lose track of what has already been checked.',
            visual: 'ui/icons/list_messy',
            sound: 'sfx/actions/scratch',
          },
          step3: {
            text: 'You still don’t have a clear answer.',
            visual: 'ui/icons/question_mark',
            sound: 'sfx/emotions/sad_tone',
          },
          tryAgainPrompt: 'How can you organize the search so it’s easier?',
        },
      },
      {
        id: 'd',
        action: 'Guess it’s lost and stop looking',
        emoji: '🚪',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: 'You stop searching without checking the likely spots.',
            visual: 'char/humans/emotions/child_sad',
            sound: 'sfx/emotions/sad_tone',
          },
          step2: {
            text: 'In class, you can’t follow along easily.',
            visual: 'bg/indoor/classroom/classroom_empty',
            sound: 'sfx/emotions/sad_tone',
          },
          step3: {
            text: 'Later, you find it in your bag after all.',
            visual: 'obj/school/notebook_blue',
            sound: 'sfx/emotions/surprise',
          },
          tryAgainPrompt: 'What’s one quick check you can do before giving up?',
        },
      },
    ],
  },

  {
    id: 'ld-8-12-02-bus-route',
    ageBand: '8-12',
    difficulty: 'medium',
    domain: {
      primary: 'critical-thinking',
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['planning', 'tradeoff-thinking'],
        emotional: [],
        logical: ['constraint-checking'],
        mathematical: [],
        scientific: [],
        linguistic: [],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
      domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
    },
    scenario: {
      text: 'You have to get to the library before it closes. There are two routes.',
      visualAssets: {
        background: 'bg/indoor/citybus/bus_stop_day',
        characters: { main: 'char/humans/emotions/child_thinking' },
        objects: ['ui/icons/map_route', 'ui/icons/clock'],
      },
    },
    challenge: 'What should you do before choosing a route?',
    rationalePrompt: { enabled: true, soft: true },
    reflectionGate: {
      triggersAfter: 3,
      questions: [
        { text: 'What information did you use (or miss) before deciding?', required: true, minLength: 10 },
        { text: 'What’s one new check you’ll do next time?', required: true, minLength: 10 },
      ],
    },
    choices: [
      {
        id: 'a',
        action: 'Check the closing time and how long each route usually takes',
        emoji: '🕒',
        outcome: 'optimal',
        attemptResult: {
          step1: { text: 'You compare travel time with the library closing time.', visual: 'ui/icons/clock', sound: 'sfx/actions/tap' },
          step2: { text: 'You pick the route that fits the time left.', visual: 'ui/icons/map_route', sound: 'sfx/emotions/happy_chime' },
          step3: { text: 'You arrive with enough time to borrow your book.', visual: 'bg/indoor/library/library_day', sound: 'sfx/emotions/happy_chime' },
        },
      },
      {
        id: 'b',
        action: 'Choose the route with more stops because it looks “safer”',
        emoji: '🚏',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 'The bus stops many times and the ride slows down.', visual: 'ui/icons/timer_warning', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'You feel stressed as the minutes pass.', visual: 'char/humans/emotions/child_worried', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'You arrive after closing and have to come back tomorrow.', visual: 'bg/indoor/library/library_closed', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'What’s one fact you can check before deciding?',
        },
      },
      {
        id: 'c',
        action: 'Pick randomly and hope it works out',
        emoji: '🎲',
        outcome: 'risky',
        attemptResult: {
          step1: { text: 'You choose without checking any information.', visual: 'ui/icons/question_mark', sound: 'sfx/actions/pop' },
          step2: { text: 'Sometimes it works, sometimes it doesn’t.', visual: 'vfx/particles/stars_burst', sound: 'sfx/emotions/surprise' },
          step3: { text: 'You don’t learn which route is better for next time.', visual: 'ui/icons/list_messy', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'How can you turn this into a smarter decision?',
        },
      },
      {
        id: 'd',
        action: 'Follow what other people are doing without checking',
        emoji: '👣',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 'You follow the crowd to a bus you don’t recognize.', visual: 'bg/indoor/citybus/bus_stop_day', sound: 'sfx/actions/walk' },
          step2: { text: 'Halfway, you realize it’s going the long way.', visual: 'char/humans/emotions/child_surprised', sound: 'sfx/emotions/surprise' },
          step3: { text: 'You feel frustrated because you didn’t check first.', visual: 'char/humans/emotions/child_sad', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'What’s one quick check you can do before copying others?',
        },
      },
    ],
  },

  {
    id: 'ld-8-12-03-group-project',
    ageBand: '8-12',
    difficulty: 'hard',
    domain: {
      primary: 'critical-thinking',
      secondary: ['creativity'],
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['sequencing', 'planning'],
        emotional: ['self-regulation'],
        logical: ['prioritization'],
        mathematical: [],
        scientific: [],
        linguistic: ['communication'],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
      domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
    },
    scenario: {
      text: 'Your group presentation is tomorrow. Two teammates disagree about what to do next.',
      visualAssets: {
        background: 'bg/indoor/classroom/classroom_empty',
        characters: { main: 'char/humans/emotions/child_thinking', secondary: 'char/humans/emotions/child_frustrated' },
        objects: ['obj/school/notebook_blue', 'ui/icons/list_clean'],
      },
    },
    challenge: 'What should you do first?',
    rationalePrompt: { enabled: true, soft: true },
    reflectionGate: {
      triggersAfter: 3,
      questions: [
        { text: 'What trade-off did your choice create?', required: true, minLength: 10 },
        { text: 'What will you try differently next attempt?', required: true, minLength: 10 },
      ],
    },
    choices: [
      {
        id: 'a',
        action: 'Make a quick list of tasks and pick the next smallest step',
        emoji: '📝',
        outcome: 'optimal',
        attemptResult: {
          step1: { text: 'You list what must be done and choose one clear next action.', visual: 'ui/icons/list_clean', sound: 'sfx/actions/scratch' },
          step2: { text: 'The disagreement calms down because the next step is obvious.', visual: 'char/humans/emotions/child_calm', sound: 'sfx/emotions/happy_chime' },
          step3: { text: 'The project moves forward without wasting time.', visual: 'vfx/particles/stars_burst', sound: 'sfx/emotions/happy_chime' },
        },
      },
      {
        id: 'b',
        action: 'Pick one teammate’s idea immediately to end the argument',
        emoji: '⚡',
        outcome: 'risky',
        attemptResult: {
          step1: { text: 'The argument stops, but one person feels ignored.', visual: 'char/humans/emotions/child_sad', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'They participate less, and the group loses a good idea.', visual: 'ui/icons/question_mark', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'The project works, but it’s weaker than it could be.', visual: 'ui/icons/progress_half', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'How can you move forward without losing someone’s effort?',
        },
      },
      {
        id: 'c',
        action: 'Avoid the problem and wait for them to stop arguing',
        emoji: '🕳️',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 'Time passes and the task list doesn’t get done.', visual: 'ui/icons/timer_warning', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'The disagreement grows because nothing changes.', visual: 'char/humans/emotions/child_frustrated', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'You feel rushed the night before the presentation.', visual: 'char/humans/emotions/child_worried', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'What’s one small action that reduces the conflict and moves work forward?',
        },
      },
      {
        id: 'd',
        action: 'Do the whole project alone so it’s “done right”',
        emoji: '🏋️',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 'You work hard, but it’s too much for one person.', visual: 'char/humans/emotions/child_tired', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'Teammates disconnect because they aren’t involved.', visual: 'char/humans/emotions/child_sad', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'The presentation feels messy because the group isn’t aligned.', visual: 'ui/icons/list_messy', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'How can you use the team instead of carrying everything?',
        },
      },
    ],
  },

  {
    id: 'ld-12-15-01-contradiction',
    ageBand: '12-15',
    difficulty: 'medium',
    domain: {
      primary: 'critical-thinking',
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['hypothesis-testing', 'inference'],
        emotional: [],
        logical: ['contradiction-detection'],
        mathematical: [],
        scientific: [],
        linguistic: ['argumentation'],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
      domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
    },
    scenario: {
      text: 'Two witnesses describe the same event, but the timelines don’t match.',
      visualAssets: {
        background: 'bg/indoor/cityhall/interview_room',
        characters: { main: 'char/humans/emotions/teen_thinking', secondary: 'char/humans/emotions/adult_nervous' },
        objects: ['obj/tools/notepad', 'ui/icons/clock'],
      },
    },
    challenge: 'What should you do first?',
    rationalePrompt: { enabled: true, soft: true },
    reflectionGate: {
      triggersAfter: 3,
      questions: [
        { text: 'What assumption did you make that might be wrong?', required: true, minLength: 15 },
        { text: 'What evidence will you seek next?', required: true, minLength: 15 },
      ],
    },
    postSolutionAnalysis: {
      summary: 'You treated contradictions as data and looked for a testable explanation.',
      deepDive: {
        empathy: { score: 70, explanation: 'You considered why someone might remember details differently.' },
        longTermThinking: { score: 80, explanation: 'You focused on what evidence could still be checked later.' },
        fairness: { score: 85, explanation: 'You avoided blaming and instead validated with facts.' },
      },
    },
    choices: [
      {
        id: 'a',
        action: 'Write down both timelines and mark the contradiction clearly',
        emoji: '🧾',
        outcome: 'optimal',
        attemptResult: {
          step1: { text: 'You capture both versions without choosing a side.', visual: 'obj/tools/notepad', sound: 'sfx/actions/scratch' },
          step2: { text: 'The contradiction becomes obvious and specific.', visual: 'ui/icons/clock', sound: 'sfx/emotions/happy_chime' },
          step3: { text: 'You can now ask targeted follow-up questions.', visual: 'char/humans/emotions/teen_thinking', sound: 'sfx/emotions/happy_chime' },
        },
      },
      {
        id: 'b',
        action: 'Pick the witness who sounds more confident',
        emoji: '🎭',
        outcome: 'risky',
        attemptResult: {
          step1: { text: 'Confidence feels convincing, so you commit early.', visual: 'char/humans/emotions/adult_nervous', sound: 'sfx/emotions/surprise' },
          step2: { text: 'Later evidence conflicts and your theory collapses.', visual: 'ui/icons/warning', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'You have to restart with less time and more bias.', visual: 'ui/icons/timer_warning', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'How can you keep uncertainty without freezing?',
        },
      },
      {
        id: 'c',
        action: 'Argue with both witnesses until one changes their story',
        emoji: '🗯️',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 'The conversation becomes defensive.', visual: 'char/humans/emotions/adult_nervous', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'You get fewer reliable details, not more.', visual: 'ui/icons/question_mark', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'The contradiction remains, but trust drops.', visual: 'ui/icons/progress_half', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'What’s a calmer way to collect data before judging?',
        },
      },
      {
        id: 'd',
        action: 'Ignore the contradiction and move on',
        emoji: '🚫',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 'You keep going, but the mismatch stays hidden.', visual: 'ui/icons/list_messy', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'A later step fails because the timeline matters.', visual: 'ui/icons/warning', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'You lose time because you didn’t resolve the core issue.', visual: 'ui/icons/timer_warning', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'Which single mismatch is most important to verify first?',
        },
      },
    ],
  },

  {
    id: 'ld-12-15-02-tradeoff-policy',
    ageBand: '12-15',
    difficulty: 'hard',
    domain: {
      primary: 'critical-thinking',
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['tradeoff-thinking', 'systems-thinking'],
        emotional: [],
        logical: ['constraint-checking'],
        mathematical: [],
        scientific: [],
        linguistic: ['reasoning'],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
      domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
    },
    scenario: {
      text: 'Your school wants to reduce phone distractions, but students need access for emergencies.',
      visualAssets: {
        background: 'bg/indoor/schoolhall/hallway_day',
        characters: { main: 'char/humans/emotions/teen_thinking', secondary: 'char/humans/emotions/adult_calm' },
        objects: ['obj/devices/phone_black', 'ui/icons/balance_scale'],
      },
    },
    challenge: 'What should you do first?',
    rationalePrompt: { enabled: true, soft: true },
    reflectionGate: {
      triggersAfter: 3,
      questions: [
        { text: 'Which trade-off did you prioritize, and why?', required: true, minLength: 15 },
        { text: 'What constraint did you ignore that you should include?', required: true, minLength: 15 },
      ],
    },
    postSolutionAnalysis: {
      summary: 'You made trade-offs explicit and designed a rule that can be tested and adjusted.',
      deepDive: {
        empathy: { score: 75, explanation: 'You considered both student needs and teacher focus.' },
        longTermThinking: { score: 85, explanation: 'You designed something sustainable, not just strict.' },
        fairness: { score: 80, explanation: 'You aimed for a rule that applies consistently with exceptions.' },
      },
    },
    choices: [
      {
        id: 'a',
        action: 'List the goals and constraints, then propose a trial policy with a review date',
        emoji: '⚖️',
        outcome: 'optimal',
        attemptResult: {
          step1: { text: 'You name the real goals (focus + safety) and the constraints.', visual: 'ui/icons/balance_scale', sound: 'sfx/actions/scratch' },
          step2: { text: 'You propose a trial with clear exceptions and a check-in date.', visual: 'ui/icons/calendar', sound: 'sfx/emotions/happy_chime' },
          step3: { text: 'The policy can improve over time based on real data.', visual: 'ui/icons/progress_up', sound: 'sfx/emotions/happy_chime' },
        },
      },
      {
        id: 'b',
        action: 'Ban phones completely with no exceptions',
        emoji: '⛔',
        outcome: 'risky',
        attemptResult: {
          step1: { text: 'Distractions drop, but emergencies become harder.', visual: 'ui/icons/warning', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'Students try to hide phones, creating more conflict.', visual: 'ui/icons/question_mark', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'The rule becomes unenforceable and trust drops.', visual: 'ui/icons/progress_down', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'How can you protect safety while reducing distraction?',
        },
      },
      {
        id: 'c',
        action: 'Do nothing because it’s too complicated',
        emoji: '🫥',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 'The same problems keep happening daily.', visual: 'bg/indoor/schoolhall/hallway_day', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'Teachers and students get more frustrated.', visual: 'char/humans/emotions/adult_calm', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'You lose the chance to test and improve a solution.', visual: 'ui/icons/progress_half', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'What’s one small policy you can test for a week?',
        },
      },
      {
        id: 'd',
        action: 'Let every teacher decide a different rule',
        emoji: '🧩',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 'Rules change from class to class.', visual: 'ui/icons/list_messy', sound: 'sfx/emotions/sad_tone' },
          step2: { text: 'Students can’t predict what’s allowed.', visual: 'char/humans/emotions/teen_confused', sound: 'sfx/emotions/sad_tone' },
          step3: { text: 'Confusion increases arguments and reduces fairness.', visual: 'ui/icons/warning', sound: 'sfx/emotions/sad_tone' },
          tryAgainPrompt: 'How can you keep consistency while allowing necessary exceptions?',
        },
      },
    ],
  },
];

// Export combined array including easy-level questions for younger kids
export const allLogicDetectiveQuestions: ScenarioQuestion[] = [
  ...scenarioQuestionsAges3to7Easy, // Easy questions for ages 3-7
  ...logicDetectiveScenarioQuestions, // Regular questions for ages 8+
];

