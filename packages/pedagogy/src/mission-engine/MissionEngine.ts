/**
 * Mission Engine — Orchestrator
 *
 * Converts a MissionSpec into a valid QuestionSetDefinition.
 *
 * Pipeline:
 *   1. Validate mission constraints (MissionValidator)
 *   2. Select questions from existing pool OR generate via IContentGenerator
 *   3. Assemble into standard QuestionSetDefinition
 *   4. Validate the generated set meets set composition rules
 *
 * Pure logic — no I/O (I/O delegated to injected ports).
 */

import type {
  MissionSpec,
  MissionGenerationResult,
  ValidationResult,
  GeneratedQuestionDraft,
  IContentGenerator,
} from './types';
import type { QuestionSetDefinition } from '../question-set/types';
import { MissionValidator } from './MissionValidator';

/** Port: fetches existing questions from the content pool */
export interface IMissionContentPool {
  /**
   * Find questions matching the mission's constraints.
   * Returns question IDs that can fill the set.
   */
  findMatchingQuestions(
    subSkillIds: readonly string[],
    ageBand: string,
    difficulty: string,
    bloomLevels: readonly string[],
    excludeIds: readonly string[],
    count: number,
  ): readonly string[];
}

/** Questions needed per set (Golden Rule) */
const QUESTIONS_PER_SET = 5;

export class MissionEngine {
  private readonly validator: MissionValidator;

  constructor() {
    this.validator = new MissionValidator();
  }

  /**
   * Execute the full mission pipeline: validate → select → assemble.
   * Uses the existing content pool (no AI generation).
   */
  executeFromPool(
    mission: MissionSpec,
    contentPool: IMissionContentPool,
    excludeIds: readonly string[] = [],
  ): MissionGenerationResult {
    // Step 1: Validate
    const validation = this.validator.validate(mission);
    if (!validation.valid) {
      return this.failedResult(validation, ['Mission rejected by validator.']);
    }

    // Step 2: Select from pool
    const questionIds = contentPool.findMatchingQuestions(
      mission.skillMapping.subSkillIds,
      mission.constraints.ageBand,
      mission.difficulty.level,
      mission.constraints.requiredBloomLevels,
      excludeIds,
      QUESTIONS_PER_SET,
    );

    if (questionIds.length < QUESTIONS_PER_SET) {
      return this.failedResult(validation, [
        `Insufficient questions: found ${questionIds.length}, need ${QUESTIONS_PER_SET}.`,
      ]);
    }

    // Step 3: Assemble set
    const questionSet = this.assembleSet(mission, questionIds);

    return {
      success: true,
      questionSet,
      selectedQuestionIds: questionIds,
      validation,
      notes: [],
    };
  }

  /**
   * Execute with AI generation: validate → generate → assemble.
   * Requires an IContentGenerator implementation.
   */
  async executeWithGeneration(
    mission: MissionSpec,
    generator: IContentGenerator,
  ): Promise<MissionGenerationResult> {
    // Step 1: Validate
    const validation = this.validator.validate(mission);
    if (!validation.valid) {
      return this.failedResult(validation, ['Mission rejected by validator.']);
    }

    // Step 2: Generate questions via AI
    const drafts = await generator.generateQuestions(mission, QUESTIONS_PER_SET);

    if (drafts.length < QUESTIONS_PER_SET) {
      return this.failedResult(validation, [
        `AI generated only ${drafts.length} questions, need ${QUESTIONS_PER_SET}.`,
      ]);
    }

    // Step 3: Validate generated drafts meet composition rules
    const compositionCheck = this.validateComposition(mission, drafts);
    if (!compositionCheck.valid) {
      return this.failedResult(compositionCheck, ['Generated questions failed composition check.']);
    }

    // Step 4: Assemble (use generated-IDs as placeholders — real IDs assigned on persist)
    const ids = drafts.slice(0, QUESTIONS_PER_SET).map((_, i) => `${mission.id}:gen:${i}`);
    const questionSet = this.assembleSet(mission, ids);

    return {
      success: true,
      questionSet,
      selectedQuestionIds: ids,
      validation: compositionCheck,
      notes: ['Questions generated via AI — pending content review.'],
    };
  }

  /**
   * Validate-only (no generation). Useful for dashboard previews.
   */
  validateOnly(mission: MissionSpec): ValidationResult {
    return this.validator.validate(mission);
  }

  // ── Private ──

  private assembleSet(mission: MissionSpec, questionIds: readonly string[]): QuestionSetDefinition {
    const setId = `${mission.moduleId}:${mission.skillMapping.subSkillIds[0]}:${mission.constraints.ageBand}:${mission.targetSetIndex}`;

    return {
      id: setId,
      moduleId: mission.moduleId,
      subSkillId: mission.skillMapping.subSkillIds[0],
      ageBand: mission.constraints.ageBand,
      difficulty: mission.difficulty.level,
      setIndex: mission.targetSetIndex,
      theme: mission.story.theme,
      cognitiveObjective: mission.skillMapping.cognitiveObjective,
      questionIds,
      pedagogyTags: ['mission-generated'],
      source: mission.source === 'ai' ? 'system' : mission.source as 'system' | 'teacher' | 'parent',
      createdBy: mission.createdBy,
    };
  }

  private validateComposition(
    mission: MissionSpec,
    drafts: readonly GeneratedQuestionDraft[],
  ): ValidationResult {
    const errors: { field: string; message: string; severity: 'error' | 'warning' }[] = [];

    const distinctBlooms = new Set(drafts.map((d) => d.bloomLevel));
    if (distinctBlooms.size < mission.constraints.minDistinctBloomPerSet) {
      errors.push({
        field: 'composition.bloomLevels',
        message: `Generated set has ${distinctBlooms.size} distinct Bloom levels, need ≥${mission.constraints.minDistinctBloomPerSet}.`,
        severity: 'error',
      });
    }

    const distinctCompetencies = new Set(drafts.map((d) => d.competencyId));
    if (distinctCompetencies.size < mission.constraints.minDistinctCompetenciesPerSet) {
      errors.push({
        field: 'composition.competencies',
        message: `Generated set has ${distinctCompetencies.size} distinct competencies, need ≥${mission.constraints.minDistinctCompetenciesPerSet}.`,
        severity: 'error',
      });
    }

    return { valid: errors.length === 0, errors, warnings: [] };
  }

  private failedResult(validation: ValidationResult, notes: readonly string[]): MissionGenerationResult {
    return { success: false, questionSet: null, selectedQuestionIds: [], validation, notes };
  }
}

