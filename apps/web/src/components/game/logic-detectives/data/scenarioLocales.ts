import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { ScenarioQuestion } from '../types/core';

export type ExtendedLocaleOverrides = Partial<Pick<LocalizedString, 'fr' | 'ar' | 'de'>>;

export type ScenarioChoiceLocaleOverrides = {
  action?: ExtendedLocaleOverrides;
  attemptResult?: {
    step1?: {
      text?: ExtendedLocaleOverrides;
    };
    step2?: {
      text?: ExtendedLocaleOverrides;
    };
    step3?: {
      text?: ExtendedLocaleOverrides;
    };
    tryAgainPrompt?: ExtendedLocaleOverrides;
  };
};

export type ScenarioQuestionLocaleOverrides = {
  scenario?: {
    text?: ExtendedLocaleOverrides;
  };
  challenge?: ExtendedLocaleOverrides;
  choices?: ScenarioChoiceLocaleOverrides[];
  reflectionGate?: {
    questions?: Array<{
      text?: ExtendedLocaleOverrides;
    }>;
  };
  postSolutionAnalysis?: {
    summary?: ExtendedLocaleOverrides;
    deepDive?: {
      empathy?: {
        explanation?: ExtendedLocaleOverrides;
      };
      longTermThinking?: {
        explanation?: ExtendedLocaleOverrides;
      };
      fairness?: {
        explanation?: ExtendedLocaleOverrides;
      };
    };
  };
};

function mergeLocalized(base: LocalizedString, overrides?: ExtendedLocaleOverrides): LocalizedString {
  return overrides ? { ...base, ...overrides } : base;
}

function mergeStepText(
  baseText: LocalizedString,
  overrides?: ExtendedLocaleOverrides,
): LocalizedString {
  return mergeLocalized(baseText, overrides);
}

function mergeAttemptResult(
  attemptResult: ScenarioQuestion['choices'][number]['attemptResult'],
  overrides?: ScenarioChoiceLocaleOverrides['attemptResult'],
): ScenarioQuestion['choices'][number]['attemptResult'] {
  const merged: ScenarioQuestion['choices'][number]['attemptResult'] = {
    ...attemptResult,
    step1: {
      ...attemptResult.step1,
      text: mergeStepText(attemptResult.step1.text, overrides?.step1?.text),
    },
    step2: {
      ...attemptResult.step2,
      text: mergeStepText(attemptResult.step2.text, overrides?.step2?.text),
    },
    step3: {
      ...attemptResult.step3,
      text: mergeStepText(attemptResult.step3.text, overrides?.step3?.text),
    },
  };

  if (attemptResult.tryAgainPrompt) {
    merged.tryAgainPrompt = mergeLocalized(attemptResult.tryAgainPrompt, overrides?.tryAgainPrompt);
  }

  return merged;
}

function mergeReflectionGate(
  reflectionGate: NonNullable<ScenarioQuestion['reflectionGate']>,
  overrides?: ScenarioQuestionLocaleOverrides['reflectionGate'],
): NonNullable<ScenarioQuestion['reflectionGate']> {
  return {
    ...reflectionGate,
    questions: reflectionGate.questions.map((question, index) => ({
      ...question,
      text: mergeLocalized(question.text, overrides?.questions?.[index]?.text),
    })),
  };
}

function mergePostSolutionAnalysis(
  postSolutionAnalysis: NonNullable<ScenarioQuestion['postSolutionAnalysis']>,
  overrides?: ScenarioQuestionLocaleOverrides['postSolutionAnalysis'],
): NonNullable<ScenarioQuestion['postSolutionAnalysis']> {
  const deepDive = postSolutionAnalysis.deepDive;
  const deepDiveOverrides = overrides?.deepDive;

  return {
    ...postSolutionAnalysis,
    summary: mergeLocalized(postSolutionAnalysis.summary, overrides?.summary),
    deepDive: deepDive
      ? {
          ...deepDive,
          empathy: {
            ...deepDive.empathy,
            explanation: mergeLocalized(deepDive.empathy.explanation, deepDiveOverrides?.empathy?.explanation),
          },
          longTermThinking: {
            ...deepDive.longTermThinking,
            explanation: mergeLocalized(
              deepDive.longTermThinking.explanation,
              deepDiveOverrides?.longTermThinking?.explanation,
            ),
          },
          fairness: {
            ...deepDive.fairness,
            explanation: mergeLocalized(deepDive.fairness.explanation, deepDiveOverrides?.fairness?.explanation),
          },
        }
      : undefined,
  };
}

export function applyScenarioLocaleOverrides(
  questions: readonly ScenarioQuestion[],
  overridesByQuestionId: Readonly<Record<string, ScenarioQuestionLocaleOverrides>>,
): ScenarioQuestion[] {
  return questions.map(question => {
    const overrides = overridesByQuestionId[question.id];

    if (!overrides) {
      return question;
    }

    return {
      ...question,
      scenario: {
        ...question.scenario,
        text: mergeLocalized(question.scenario.text, overrides.scenario?.text),
      },
      challenge: mergeLocalized(question.challenge, overrides.challenge),
      choices: question.choices.map((choice, index) => ({
        ...choice,
        action: mergeLocalized(choice.action, overrides.choices?.[index]?.action),
        attemptResult: mergeAttemptResult(choice.attemptResult, overrides.choices?.[index]?.attemptResult),
      })),
      reflectionGate: question.reflectionGate
        ? mergeReflectionGate(question.reflectionGate, overrides.reflectionGate)
        : question.reflectionGate,
      postSolutionAnalysis: question.postSolutionAnalysis
        ? mergePostSolutionAnalysis(question.postSolutionAnalysis, overrides.postSolutionAnalysis)
        : question.postSolutionAnalysis,
    };
  });
}
