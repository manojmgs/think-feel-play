import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { LogicPuzzleQuestion } from '../types/core';

export type ExtendedLocaleOverrides = Partial<Pick<LocalizedString, 'fr' | 'ar' | 'de'>>;

export type PuzzleChoiceLocaleOverrides = {
  text?: ExtendedLocaleOverrides;
  consequence?: ExtendedLocaleOverrides;
};

export type PuzzleQuestionLocaleOverrides = {
  scenario?: {
    setup?: ExtendedLocaleOverrides;
  };
  challenge?: ExtendedLocaleOverrides;
  choices?: PuzzleChoiceLocaleOverrides[];
  feedback?: {
    scaffoldHint?: ExtendedLocaleOverrides;
  };
};

function mergeLocalized(base: LocalizedString, overrides?: ExtendedLocaleOverrides): LocalizedString {
  return overrides ? { ...base, ...overrides } : base;
}

export function applyPuzzleLocaleOverrides(
  questions: readonly LogicPuzzleQuestion[],
  overridesByQuestionId: Readonly<Record<string, PuzzleQuestionLocaleOverrides>>,
): LogicPuzzleQuestion[] {
  return questions.map(question => {
    const overrides = overridesByQuestionId[question.id];

    if (!overrides) {
      return question;
    }

    return {
      ...question,
      scenario: {
        ...question.scenario,
        setup: mergeLocalized(question.scenario.setup, overrides.scenario?.setup),
      },
      challenge: mergeLocalized(question.challenge, overrides.challenge),
      choices: question.choices.map((choice, index) => {
        const choiceOverrides = overrides.choices?.[index];

        return {
          ...choice,
          text: mergeLocalized(choice.text, choiceOverrides?.text),
          consequence: mergeLocalized(choice.consequence, choiceOverrides?.consequence),
        };
      }),
      feedback: question.feedback
        ? {
            ...question.feedback,
            scaffoldHint: mergeLocalized(question.feedback.scaffoldHint, overrides.feedback?.scaffoldHint),
          }
        : question.feedback,
    };
  });
}