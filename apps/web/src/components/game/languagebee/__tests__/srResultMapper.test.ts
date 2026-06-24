// @languagebee-mode
import { describe, it, expect } from 'vitest';
import { toSRConceptResults } from '../domain/srResultMapper';
import type { LanguageGameResults, QuestionResult } from '@pequemente/shared/types/languagebee';

function qr(wordId: string, qualityRank: 0 | 1 | 2 | 3, timeSpent: number): QuestionResult {
  return {
    questionId: `q-${wordId}`,
    wordId,
    isCorrect: qualityRank === 0,
    qualityRank,
    timeSpent,
    learningStage: 'recall',
    primarySubSkill: 'classification',
  };
}

function gameResults(questionResults: QuestionResult[]): LanguageGameResults {
  return {
    sessionId: 's1',
    profileId: 'p1',
    gameType: 'flashcard',
    totalQuestions: questionResults.length,
    correctAnswers: questionResults.filter(r => r.qualityRank === 0).length,
    accuracyPercent: 0,
    totalTimeSpent: 0,
    wordsLearned: [],
    skillProgress: {},
    questionResults,
    completedAt: new Date(),
  };
}

describe('toSRConceptResults', () => {
  it('maps each question result to an SR concept result (conceptId = wordId)', () => {
    const results = gameResults([qr('concept-ocho', 0, 2), qr('concept-nueve', 2, 5)]);

    const mapped = toSRConceptResults(results, {
      language: 'es',
      format: 'flashcard',
      stageAtTime: 'new',
    });

    expect(mapped).toEqual([
      { conceptId: 'concept-ocho', targetLanguage: 'es', format: 'flashcard', qualityRank: 0, timeSpentSeconds: 2, stageAtTime: 'new' },
      { conceptId: 'concept-nueve', targetLanguage: 'es', format: 'flashcard', qualityRank: 2, timeSpentSeconds: 5, stageAtTime: 'new' },
    ]);
  });

  it('carries the played format and stage onto every result', () => {
    const mapped = toSRConceptResults(gameResults([qr('w', 1, 3)]), {
      language: 'fr',
      format: 'pronunciation',
      stageAtTime: 'practising',
    });

    expect(mapped[0]).toMatchObject({ format: 'pronunciation', stageAtTime: 'practising', targetLanguage: 'fr' });
  });

  it('returns an empty array when no questions were answered', () => {
    expect(toSRConceptResults(gameResults([]), { language: 'es', format: 'flashcard', stageAtTime: 'new' })).toEqual([]);
  });
});
