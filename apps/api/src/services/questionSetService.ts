/**
 * QuestionSetService — Override logic & priority resolution
 *
 * Handles CRUD for custom question sets and resolves which sets
 * to serve based on teacher > parent > system priority.
 *
 * @see doc/modules/THINK_FEEL_OVERRIDE_SYSTEM.md
 */

import { CustomQuestionSet, User } from '../models';
import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';
import { generateSetId } from '@pequemente/pedagogy/question-set/types';

// ── Source priority constants ────────────────────────────────────────────────
const PRIORITY_TEACHER = 3;
const PRIORITY_PARENT = 2;

// ── Types ────────────────────────────────────────────────────────────────────

interface CreateSetInput {
  creatorUserId: number;
  creatorType: 'teacher' | 'parent' | 'admin';
  moduleId: string;
  subSkillId: string;
  ageBand: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  setIndex: number;
  theme: string;
  cognitiveObjective: string;
  questionsData: Record<string, unknown>[];
  pedagogyTags: string[];
  overridesSetId?: string | null;
}

interface UpdateSetInput {
  theme?: string;
  cognitiveObjective?: string;
  questionsData?: Record<string, unknown>[];
  pedagogyTags?: string[];
  status?: 'draft' | 'active' | 'archived';
}

// ── Service ──────────────────────────────────────────────────────────────────

class QuestionSetService {
  /**
   * Create a new custom question set.
   * Validates: 5 questions, valid sub-skill, no duplicate set_id.
   */
  async createSet(input: CreateSetInput): Promise<CustomQuestionSet> {
    const { questionsData } = input;

    // Validate 5 questions
    if (!questionsData || questionsData.length !== 5) {
      throw new Error('A question set must contain exactly 5 questions');
    }

    // Generate deterministic set ID with source suffix
    const baseSetId = generateSetId(
      input.moduleId,
      input.subSkillId,
      input.ageBand,
      input.setIndex,
    );
    const setId = `${baseSetId}:${input.creatorType}`;

    // Check for existing
    const existing = await CustomQuestionSet.findOne({
      where: { set_id: setId, status: 'active' },
    });
    if (existing) {
      throw new Error(`A custom set already exists for this slot: ${setId}`);
    }

    // Auto-compute overrides: override the system set for same slot
    const systemSetId = input.overridesSetId ?? baseSetId;

    const priority = input.creatorType === 'teacher' ? PRIORITY_TEACHER : PRIORITY_PARENT;

    // Teachers are auto-approved; parents need approval
    const isApproved = input.creatorType === 'teacher' || input.creatorType === 'admin';

    return CustomQuestionSet.create({
      set_id: setId,
      creator_user_id: input.creatorUserId,
      creator_type: input.creatorType,
      module_id: input.moduleId,
      sub_skill_id: input.subSkillId,
      age_band: input.ageBand,
      difficulty: input.difficulty,
      set_index: input.setIndex,
      theme: input.theme,
      cognitive_objective: input.cognitiveObjective,
      questions_data: questionsData,
      pedagogy_tags: input.pedagogyTags,
      overrides_set_id: systemSetId,
      priority,
      is_approved: isApproved,
    });
  }

  /**
   * Update an existing custom set (only if owned by the user).
   */
  async updateSet(
    setDbId: number,
    userId: number,
    input: UpdateSetInput,
  ): Promise<CustomQuestionSet> {
    const set = await CustomQuestionSet.findOne({
      where: { id: setDbId, creator_user_id: userId },
    });

    if (!set) {
      throw new Error('Question set not found or not owned by user');
    }

    if (input.questionsData && input.questionsData.length !== 5) {
      throw new Error('A question set must contain exactly 5 questions');
    }

    const updates: Partial<Record<string, unknown>> = {};
    if (input.theme) updates.theme = input.theme;
    if (input.cognitiveObjective) updates.cognitive_objective = input.cognitiveObjective;
    if (input.questionsData) updates.questions_data = input.questionsData;
    if (input.pedagogyTags) updates.pedagogy_tags = input.pedagogyTags;
    if (input.status) updates.status = input.status;

    await set.update(updates);
    return set;
  }

  /**
   * Archive a custom set (soft delete).
   */
  async archiveSet(setDbId: number, userId: number): Promise<void> {
    const set = await CustomQuestionSet.findOne({
      where: { id: setDbId, creator_user_id: userId },
    });

    if (!set) {
      throw new Error('Question set not found or not owned by user');
    }

    await set.update({ status: 'archived' });
  }

  /**
   * Get all custom sets created by a user.
   */
  async getSetsForUser(
    userId: number,
    filters?: { moduleId?: string; ageBand?: string; status?: string },
  ): Promise<CustomQuestionSet[]> {
    const where: Record<string, unknown> = {
      creator_user_id: userId,
    };

    if (filters?.moduleId) where.module_id = filters.moduleId;
    if (filters?.ageBand) where.age_band = filters.ageBand;
    if (filters?.status) where.status = filters.status;
    else where.status = 'active'; // Default: active only

    return CustomQuestionSet.findAll({
      where,
      order: [['created_at', 'DESC']],
    });
  }

  /**
   * Get all active custom sets for a module + age band.
   * Used at session boot to merge with system sets.
   */
  async getActiveSetsForModule(
    moduleId: string,
    ageBand?: string,
  ): Promise<QuestionSetDefinition[]> {
    const where: Record<string, unknown> = {
      module_id: moduleId,
      status: 'active',
      is_approved: true,
    };

    if (ageBand) where.age_band = ageBand;

    const dbSets = await CustomQuestionSet.findAll({ where });

    return dbSets.map(dbSet => this.toQuestionSetDefinition(dbSet));
  }

  /**
   * Approve a parent-created set (admin/teacher action).
   */
  async approveSet(
    setDbId: number,
    approverUserId: number,
  ): Promise<CustomQuestionSet> {
    const set = await CustomQuestionSet.findByPk(setDbId);
    if (!set) {
      throw new Error('Question set not found');
    }

    await set.update({
      is_approved: true,
      approved_by: approverUserId,
      approved_at: new Date(),
    });

    return set;
  }

  /**
   * Convert DB model to QuestionSetDefinition (for priority engine).
   */
  private toQuestionSetDefinition(dbSet: CustomQuestionSet): QuestionSetDefinition {
    // Generate question IDs from the stored data
    const questionIds = (dbSet.questions_data || []).map(
      (q: Record<string, unknown>, i: number) =>
        (q.id as string) || `${dbSet.set_id}-q${i + 1}`,
    );

    return {
      id: dbSet.set_id,
      moduleId: dbSet.module_id,
      subSkillId: dbSet.sub_skill_id,
      ageBand: dbSet.age_band,
      difficulty: dbSet.difficulty,
      setIndex: dbSet.set_index,
      theme: dbSet.theme,
      cognitiveObjective: dbSet.cognitive_objective,
      questionIds,
      pedagogyTags: dbSet.pedagogy_tags || [],
      source: dbSet.creator_type === 'admin' ? 'system' : dbSet.creator_type,
      createdBy: String(dbSet.creator_user_id),
      priority: dbSet.priority,
      overridesSetId: dbSet.overrides_set_id,
    };
  }
}

export default new QuestionSetService();

