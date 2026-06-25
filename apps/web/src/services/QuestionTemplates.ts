/**
 * Question Templates & Validation
 *
 * Provides templates and validation rules for teacher-created questions
 * to ensure they match the framework structure.
 */

import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { DifficultyLevel } from '@/data/contentTemplates';
import { DOMAINS } from '@/constants/domains';

/**
 * ConsequenceQuestion Template (Think & Feel)
 * Based on: consequenceQuestionsAge3to5.ts, consequenceQuestions.ts
 */
export const CONSEQUENCE_QUESTION_TEMPLATE: Partial<ConsequenceQuestion> = {
  id: '', // Will be auto-generated: tq_consequence_{timestamp}_{random}
  scenario: {
    setup: "Brief, engaging scenario (2-3 sentences). Describe the situation clearly.",
    character: "Character Name or 'You' (for ages 14+)",
    emotion: "calm", // calm, sad, happy, worried, conflicted, etc.
    otherCharacters: [], // ["Character1", "Character2"] - optional
    visualAsset: "placeholder", // Will be assigned later
  },
  challenge: "Clear decision point question. What should [Character] do?",
  choices: [
    {
      id: 'a',
      action: "Specific action the character can take",
      consequence: {
        immediate: "What happens right away (1-2 sentences)",
        characterReaction: "happy", // happy, sad, relieved, worried, etc.
        situationChange: "improves", // improves, worsens, stays-same
        longTermHint: "What might happen later (optional, for ages 11+)",
      },
      thinkingPattern: "Label the thinking strategy used",
      helpfulness: 5, // 1-5 scale, 5 = most helpful
      emoji: "🎯", // Visual indicator
    },
  ],
  reflection: {
    prompt: "Open-ended question to promote metacognition (ages 8+)",
    insightToReveal: "Key learning insight",
  },
  skill: "empathy", // empathy, emotion, problem-solving, logic
  ageGroup: "6-7", // 3-5, 5-7, 8-10, 11-13, 14-17
  difficulty: "easy", // easy, medium, hard, expert
  tags: ["tag1", "tag2"], // For filtering and organization
  optimalTimeSeconds: 60, // Expected time to complete
};

/**
 * ScenarioQuestion Template (Logic Detectives)
 * Based on: logicDetectives.ts
 */
export const SCENARIO_QUESTION_TEMPLATE: Partial<ScenarioQuestion> = {
  id: '', // Will be auto-generated: tq_scenario_{timestamp}_{random}
  ageBand: '8-12', // 8-12 or 12-15
  difficulty: 'easy', // easy, medium, hard, expert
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
    text: { en: "Brief scenario description (1-2 sentences). Set up the problem clearly.", hi: "संक्षिप्त परिदृश्य विवरण (1-2 वाक्य)।", es: "Descripción breve del escenario (1-2 oraciones)." },
    visualAssets: {
      background: 'bg/indoor/classroom/classroom_empty',
      characters: { main: 'char/humans/emotions/child_thinking' },
      objects: ['obj/school/notebook_blue'],
    },
  },
  challenge: { en: 'What should you do first?', hi: 'तुम्हें पहले क्या करना चाहिए?', es: '¿Qué deberías hacer primero?' },
  rationalePrompt: { enabled: true, soft: true },
  reflectionGate: {
    triggersAfter: 3,
    questions: [
      { text: { en: "What pattern do you notice in your tries?", hi: "अपनी कोशिशों में तुम क्या पैटर्न देखते हो?", es: "¿Qué patrón notas en tus intentos?" }, required: true as const, minLength: 10 },
      { text: { en: "What will you do differently on the next attempt?", hi: "अगले प्रयास में तुम क्या अलग करोगे?", es: "¿Qué harás de forma diferente en el próximo intento?" }, required: true as const, minLength: 10 },
    ],
  },
  choices: [
    {
      id: 'a',
      action: { en: 'Specific action to take', hi: 'एक विशिष्ट क्रिया करें', es: 'Acción específica a tomar' },
      emoji: '🧭',
      outcome: 'optimal' as const,
      attemptResult: {
        step1: {
          text: { en: 'What happens first', hi: 'पहले क्या होता है', es: 'Qué pasa primero' },
          visual: 'vfx/transitions/fade_in',
          sound: 'sfx/actions/looking',
        },
        step2: {
          text: { en: 'What happens next', hi: 'फिर क्या होता है', es: 'Qué pasa después' },
          visual: 'obj/school/notebook_blue',
          sound: 'sfx/emotions/happy_chime',
        },
        step3: {
          text: { en: 'Final outcome', hi: 'अंतिम परिणाम', es: 'Resultado final' },
          visual: 'char/humans/emotions/child_calm',
          sound: 'sfx/emotions/happy_chime',
        },
      },
    },
  ],
};

/**
 * Age-Specific Rules (from MASTER_DESIGN_FRAMEWORK)
 */
export const AGE_SPECIFIC_RULES = {
  '3-5': {
    name: 'Tiny Explorers',
    choices: { min: 2, max: 3 },
    complexity: 'Simple cause → effect',
    features: [
      'Character-driven stories',
      'Audio-first (story read aloud)',
      'No timer pressure',
      'Large touch targets',
      'Maximum 2-3 choices',
    ],
    required: ['emoji', 'consequence.immediate', 'consequence.characterReaction'],
    optional: ['consequence.longTermHint', 'reflection'],
  },
  '6-7': {
    name: 'Early Explorers',
    choices: { min: 3, max: 4 },
    complexity: 'Sequential logic, 2 steps',
    features: [
      'Simple consequences (1-2 steps)',
      'Clear emotional reactions',
      'Visual emojis for choices',
      'Short scenarios',
    ],
    required: ['emoji', 'consequence', 'thinkingPattern', 'helpfulness'],
    optional: ['reflection', 'consequence.longTermHint'],
  },
  '8-10': {
    name: 'Young Thinkers',
    choices: { min: 3, max: 4 },
    complexity: 'Trade-offs, planning',
    features: [
      '2-3 step consequence chains',
      'Trade-offs introduced',
      'Planning elements',
      'Reflection prompts',
    ],
    required: ['emoji', 'consequence', 'thinkingPattern', 'helpfulness', 'reflection'],
    optional: ['consequence.longTermHint'],
  },
  '11-13': {
    name: 'Preteens',
    choices: { min: 4, max: 5 },
    complexity: 'Systems thinking, hidden variables',
    features: [
      'Multi-step consequences',
      'Systems thinking required',
      'Hidden variables',
      'Long-term hints',
      'Reflection required',
    ],
    required: ['consequence.longTermHint', 'reflection'],
    optional: [],
  },
  '14-18': {
    name: 'Teens',
    choices: { min: 4, max: 5 },
    complexity: 'Ethical dilemmas, meta-cognition',
    features: [
      'Always use "You" (2nd person)',
      'Multi-stakeholder scenarios',
      'Ethical dilemmas (no clear "right" answer)',
      'Long-term consequence chains',
      'Abstract reasoning',
      'Meta-cognitive reflection',
    ],
    required: ['consequence.longTermHint', 'reflection'],
    optional: [],
  },
};

/**
 * Difficulty Level Guidelines
 */
export const DIFFICULTY_GUIDELINES = {
  easy: {
    description: 'Simple 1-2 step consequences, clear outcomes',
    avgTime: 30,
    successRate: '80-90%',
    example: 'Lost notebook - check last place used',
  },
  medium: {
    description: '2-3 step consequences, some trade-offs',
    avgTime: 45,
    successRate: '60-80%',
    example: 'Bus route - check closing time vs route duration',
  },
  hard: {
    description: 'Multi-step consequences, complex trade-offs',
    avgTime: 60,
    successRate: '40-60%',
    example: 'Group project - balance speed, quality, team dynamics',
  },
  expert: {
    description: 'Abstract reasoning, ethical dilemmas, systems thinking',
    avgTime: 90,
    successRate: '30-50%',
    example: 'Policy design - multiple stakeholders, long-term effects',
  },
};

/**
 * Validation Rules
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  suggestions: string[];
}

export class QuestionValidator {
  /**
   * Validate ConsequenceQuestion structure
   */
  validateConsequenceQuestion(
    question: Partial<ConsequenceQuestion>,
    ageGroup: string
  ): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    const rules = AGE_SPECIFIC_RULES[ageGroup as keyof typeof AGE_SPECIFIC_RULES];

    if (!rules) {
      errors.push(`Invalid age group: ${ageGroup}`);
      return { valid: false, errors, warnings, suggestions };
    }

    // Required fields
    if (!question.scenario?.setup) errors.push('Scenario setup is required');
    if (!question.scenario?.character) errors.push('Character name is required');
    if (!question.challenge) errors.push('Challenge question is required');
    if (!question.skill) errors.push('Skill is required');

    // Choices validation
    if (!question.choices || question.choices.length < rules.choices.min) {
      errors.push(`Need at least ${rules.choices.min} choices for age ${ageGroup}`);
    }
    if (question.choices && question.choices.length > rules.choices.max) {
      warnings.push(`More than ${rules.choices.max} choices may overwhelm age ${ageGroup}`);
    }

    // Choice structure
    question.choices?.forEach((choice, idx) => {
      if (!choice.action) errors.push(`Choice ${idx + 1}: action is required`);
      if (!choice.consequence?.immediate) {
        errors.push(`Choice ${idx + 1}: immediate consequence is required`);
      }
      if (!choice.emoji && rules.required.includes('emoji')) {
        warnings.push(`Choice ${idx + 1}: emoji recommended for visual clarity`);
      }
      if (!choice.thinkingPattern && rules.required.includes('thinkingPattern')) {
        errors.push(`Choice ${idx + 1}: thinkingPattern is required`);
      }
    });

    // Age-specific validation
    if (ageGroup === '14-18' && question.scenario?.character !== 'You') {
      warnings.push('For ages 14-17, use "You" (2nd person) instead of character names');
    }

    if (
      (ageGroup === '11-13' || ageGroup === '14-18') &&
      rules.required.includes('consequence.longTermHint')
    ) {
      const hasLongTerm = question.choices?.some((c) => c.consequence?.longTermHint);
      if (!hasLongTerm) {
        warnings.push('Long-term hints recommended for this age group');
      }
    }

    // Reflection validation
    if (rules.required.includes('reflection') && !question.reflection) {
      errors.push('Reflection prompt is required for this age group');
    }

    // Suggestions
    const setupText = question.scenario?.setup;
    const setupStr = typeof setupText === 'string' ? setupText : (setupText as any)?.['en'] || '';
    if (setupStr && setupStr.split(' ').length > 50) {
      suggestions.push('Consider shortening scenario to 2-3 sentences for clarity');
    }

    if (!question.tags || question.tags.length === 0) {
      suggestions.push('Add tags for better organization and filtering');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      suggestions,
    };
  }

  /**
   * Validate ScenarioQuestion structure
   */
  validateScenarioQuestion(
    question: Partial<ScenarioQuestion>,
    ageBand: string
  ): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Required fields
    if (!question.scenario?.text) errors.push('Scenario text is required');
    if (!question.challenge) errors.push('Challenge is required');
    if (!question.domain) errors.push('Domain is required');

    // Choices validation
    if (!question.choices || question.choices.length < 3) {
      errors.push('Need at least 3 choices for scenario questions');
    }
    if (question.choices && question.choices.length > 5) {
      warnings.push('More than 5 choices may be overwhelming');
    }

    // Choice structure (3-step consequence)
    question.choices?.forEach((choice, idx) => {
      if (!choice.action) errors.push(`Choice ${idx + 1}: action is required`);
      if (!choice.emoji) warnings.push(`Choice ${idx + 1}: emoji recommended`);
      if (!choice.attemptResult) {
        errors.push(`Choice ${idx + 1}: attemptResult is required`);
      } else {
        if (!choice.attemptResult.step1) {
          errors.push(`Choice ${idx + 1}: step1 is required`);
        }
        if (!choice.attemptResult.step2) {
          errors.push(`Choice ${idx + 1}: step2 is required`);
        }
        if (!choice.attemptResult.step3) {
          errors.push(`Choice ${idx + 1}: step3 is required`);
        }
      }
    });

    // Reflection gate
    if (!question.reflectionGate) {
      warnings.push('Reflection gate recommended for learning reinforcement');
    }

    // Suggestions
    const scenarioText = question.scenario?.text;
    const scenarioStr = typeof scenarioText === 'string' ? scenarioText : (scenarioText as any)?.['en'] || '';
    if (scenarioStr && scenarioStr.split(' ').length > 40) {
      suggestions.push('Consider shortening scenario text for clarity');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      suggestions,
    };
  }

  /**
   * Generate default values for missing fields
   */
  applyDefaults(
    questionType: 'consequence' | 'scenario',
    question: Partial<ConsequenceQuestion | ScenarioQuestion>,
    ageGroup: string,
    difficulty: DifficultyLevel
  ): Partial<ConsequenceQuestion | ScenarioQuestion> {
    const defaults: any = { ...question };

    // Generate ID if missing
    if (!defaults.id) {
      const timestamp = Date.now();
      const random = Math.random().toString(36).substr(2, 9);
      defaults.id = `tq_${questionType}_${timestamp}_${random}`;
    }

    if (questionType === 'consequence') {
      // ConsequenceQuestion defaults
      if (!defaults.ageGroup) defaults.ageGroup = ageGroup;
      if (!defaults.difficulty) defaults.difficulty = difficulty;
      if (!defaults.tags) defaults.tags = [];
      if (!defaults.optimalTimeSeconds) {
        defaults.optimalTimeSeconds = DIFFICULTY_GUIDELINES[difficulty].avgTime;
      }

      // Scenario defaults
      if (!defaults.scenario) defaults.scenario = {};
      if (!defaults.scenario.emotion) defaults.scenario.emotion = 'calm';
      if (!defaults.scenario.otherCharacters) defaults.scenario.otherCharacters = [];

      // Choice defaults
      if (defaults.choices) {
        defaults.choices = defaults.choices.map((choice: any, idx: number) => ({
          ...choice,
          id: choice.id || String.fromCharCode(97 + idx), // a, b, c, d...
          emoji: choice.emoji || '🤔',
          helpfulness: choice.helpfulness || 3,
          thinkingPattern: choice.thinkingPattern || 'Thinking strategy',
          consequence: {
            ...choice.consequence,
            characterReaction: choice.consequence?.characterReaction || 'calm',
            situationChange: choice.consequence?.situationChange || 'stays-same',
          },
        }));
      }
    } else {
      // ScenarioQuestion defaults
      if (!defaults.ageBand) defaults.ageBand = '8-12';
      if (!defaults.difficulty) defaults.difficulty = difficulty;

      // Domain defaults
      if (!defaults.domain) {
        defaults.domain = {
          primary: 'critical-thinking',
          secondary: [],
          curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
          skills: {
            cognitive: [],
            emotional: [],
            logical: [],
            mathematical: [],
            scientific: [],
            linguistic: [],
          },
        };
      }

      // Token config defaults
      if (!defaults.tokenConfig) {
        defaults.tokenConfig = {
          earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
          domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        };
      }

      // Reflection gate defaults
      if (!defaults.reflectionGate) {
        defaults.reflectionGate = {
          triggersAfter: 3,
          questions: [
            {
              text: 'What pattern do you notice in your tries?',
              required: true,
              minLength: 10,
            },
            {
              text: 'What will you do differently next time?',
              required: true,
              minLength: 10,
            },
          ],
        };
      }

      // Choice defaults
      if (defaults.choices) {
        defaults.choices = defaults.choices.map((choice: any, idx: number) => ({
          ...choice,
          id: choice.id || String.fromCharCode(97 + idx),
          emoji: choice.emoji || '🤔',
          outcome: choice.outcome || 'suboptimal',
        }));
      }
    }

    return defaults;
  }
}

// Singleton instance
export const questionValidator = new QuestionValidator();

export default {
  CONSEQUENCE_QUESTION_TEMPLATE,
  SCENARIO_QUESTION_TEMPLATE,
  AGE_SPECIFIC_RULES,
  DIFFICULTY_GUIDELINES,
  questionValidator,
};
