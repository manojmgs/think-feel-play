// @languagebee-mode

import { describe, expect, it } from 'vitest';
import type { LanguageGameResults, QuestionResult } from '@pequemente/shared/types/languagebee';
import { buildReviewWords } from '../engine/reviewWords';

function result(wordId: string, qualityRank: 0 | 1 | 2 | 3): QuestionResult {
  return {
    questionId: `q-${wordId}`,
    wordId,
    isCorrect: qualityRank < 2,
    qualityRank,
    timeSpent: 5,
    learningStage: 'recognition',
    primarySubSkill: 'vocabulary',
  };
}

function session(questionResults: QuestionResult[]): LanguageGameResults {
  return {
    sessionId: 'session-1',
    profileId: 'child-1',
    gameType: 'flashcard',
    totalQuestions: questionResults.length,
    correctAnswers: questionResults.filter((item) => item.qualityRank < 2).length,
    accuracyPercent: 60,
    totalTimeSpent: 60,
    wordsLearned: [],
    skillProgress: {},
    questionResults,
    completedAt: new Date(),
  };
}

describe('buildReviewWords', () => {
  it('returns unique CEFR words that need more practice', () => {
    const words = buildReviewWords(
      session([
        result('b1-comm-volunteer-es', 3),
        result('b1-comm-volunteer-es', 2),
        result('b1-comm-market-es', 0),
      ]),
      'es',
      'B1',
      '14-18',
      'en',
    );

    expect(words).toEqual([
      {
        wordId: 'b1-comm-volunteer-es',
        word: 'voluntario',
        definition: expect.any(String),
      },
    ]);
  });

  it('returns an empty list when every word is on the confident path', () => {
    const words = buildReviewWords(
      session([result('b1-comm-volunteer-es', 0), result('b1-comm-market-es', 1)]),
      'es',
      'B1',
      '14-18',
      'en',
    );

    expect(words).toEqual([]);
  });
});