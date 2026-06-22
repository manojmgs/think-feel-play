/**
 * Content Validators â€” Zod schemas for all content types.
 *
 * Validates questions from ANY source (static, teacher, AI).
 * Single source of truth for question shape.
 */

import { z } from 'zod';
import { AGE_BAND_ORDER } from '../../../config/src/ageBands';

export const DifficultySchema = z.enum(['easy', 'medium', 'hard', 'expert']);
export const AgeBandSchema = z.enum(AGE_BAND_ORDER as unknown as [string, ...string[]]);
export const PillarSchema = z.enum(['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC']);
export const QuestionTypeSchema = z.enum(['consequence', 'scenario', 'sorting', 'matching', 'open-ended']);
export const ContentSourceSchema = z.enum(['static', 'teacher', 'ai-generated']);

export const ChoiceConsequenceSchema = z.object({
  immediate: z.string(),
  longTermHint: z.string().optional(),
});

export const QuestionChoiceSchema = z.object({
  id: z.string().min(1),
  action: z.string().min(1),
  consequence: ChoiceConsequenceSchema.optional(),
  qualityRank: z.number().int().min(0),
});

export const ReflectionSchema = z.object({
  prompt: z.string().min(1),
  emotionFaces: z.boolean().optional(),
  voiceRecord: z.boolean().optional(),
});

export const QuestionDefinitionSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
  source: ContentSourceSchema,
  pillar: PillarSchema,
  subSkillId: z.string().min(1),
  ageBand: AgeBandSchema,
  difficulty: DifficultySchema,
  questionType: QuestionTypeSchema,
  scenario: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    imageUrl: z.string().url().optional(),
    characterName: z.string().optional(),
  }),
  choices: z.array(QuestionChoiceSchema).min(2).max(6),
  reflection: ReflectionSchema.optional(),
  tags: z.array(z.string()),
  createdBy: z.string(),
  createdAt: z.number(),
});

/**
 * Validate a question definition.
 * Returns { success: true, data } or { success: false, error }.
 */
export function validateQuestion(data: unknown) {
  return QuestionDefinitionSchema.safeParse(data);
}

/**
 * Validate a batch of questions.
 */
export function validateQuestionBatch(data: unknown[]) {
  return data.map((q, idx) => ({
    index: idx,
    result: QuestionDefinitionSchema.safeParse(q),
  }));
}


