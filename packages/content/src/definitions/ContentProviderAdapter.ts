/**
 * Content Provider Adapter
 *
 * Implements IContentProvider (session-engine port) using ContentRegistry.
 * Bridges between the content system and the pedagogy layer.
 */

import type { ContentRegistry } from './ContentRegistry';
import type { DifficultyLevel } from '../types';

/** Matches the IContentProvider shape from session-engine/types */
export interface ContentProviderPort {
  getQuestion(
    subSkillId: string,
    difficulty: DifficultyLevel,
    questionType: string,
    excludeIds: readonly string[],
  ): { id: string; scenario: Record<string, unknown>; choices: readonly { id: string; action: string; consequence?: { immediate?: string; longTermHint?: string } }[]; reflection?: { prompt: string }; metadata?: Record<string, unknown> } | null;
}

export class ContentProviderAdapter implements ContentProviderPort {
  constructor(private readonly registry: ContentRegistry) {}

  getQuestion(
    subSkillId: string,
    difficulty: DifficultyLevel,
    questionType: string,
    excludeIds: readonly string[],
  ) {
    const question = this.registry.findOne({
      subSkillId,
      difficulty,
      questionType: questionType as import('../types').QuestionType,
      excludeIds,
    });

    if (!question) return null;

    return {
      id: question.id,
      scenario: question.scenario as Record<string, unknown>,
      choices: question.choices.map((c) => ({
        id: c.id,
        action: c.action,
        consequence: c.consequence,
      })),
      reflection: question.reflection ? { prompt: question.reflection.prompt } : undefined,
    };
  }
}

