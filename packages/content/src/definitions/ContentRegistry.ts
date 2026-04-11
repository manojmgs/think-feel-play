/**
 * Content Registry — In-Memory Question Store
 *
 * Indexes questions for O(1) lookup by subSkill + difficulty + ageBand.
 * Used by the SessionEngine's IContentProvider implementation.
 *
 * Supports static (bundled), teacher-created, and AI-generated content.
 * All content conforms to QuestionDefinition.
 */

import type {
  QuestionDefinition,
  QuestionQuery,
  DifficultyLevel,
  AgeBand,
} from '../types';
import { validateQuestion } from '../validators/questionValidator';

type IndexKey = string; // "subSkillId:difficulty:ageBand"

function buildKey(subSkillId: string, difficulty: DifficultyLevel, ageBand?: AgeBand): IndexKey {
  return ageBand ? `${subSkillId}:${difficulty}:${ageBand}` : `${subSkillId}:${difficulty}`;
}

export interface ContentRegistryOptions {
  /** When true, validates every question via Zod before indexing. Invalid entries throw. */
  readonly validateOnAdd?: boolean;
}

export class ContentRegistry {
  private readonly byId = new Map<string, QuestionDefinition>();
  private readonly byIndex = new Map<IndexKey, Set<string>>();
  private readonly validateOnAdd: boolean;

  constructor(options: ContentRegistryOptions = {}) {
    this.validateOnAdd = options.validateOnAdd ?? false;
  }

  /**
   * Register a question definition.
   * @param validate Override instance-level validation for this call.
   */
  add(question: QuestionDefinition, validate?: boolean): void {
    if (validate ?? this.validateOnAdd) {
      const result = validateQuestion(question);
      if (!result.success) {
        throw new Error(`[ContentRegistry] Invalid question "${question.id}": ${result.error.message}`);
      }
    }
    this.byId.set(question.id, question);

    // Index by subSkill:difficulty
    const key1 = buildKey(question.subSkillId, question.difficulty);
    if (!this.byIndex.has(key1)) this.byIndex.set(key1, new Set());
    this.byIndex.get(key1)!.add(question.id);

    // Index by subSkill:difficulty:ageBand
    const key2 = buildKey(question.subSkillId, question.difficulty, question.ageBand);
    if (!this.byIndex.has(key2)) this.byIndex.set(key2, new Set());
    this.byIndex.get(key2)!.add(question.id);
  }

  /**
   * Register multiple questions.
   * @param validate Override instance-level validation for this batch.
   */
  addBatch(questions: readonly QuestionDefinition[], validate?: boolean): void {
    for (const q of questions) this.add(q, validate);
  }

  /**
   * Find one question matching query, excluding already-seen IDs.
   */
  findOne(query: QuestionQuery): QuestionDefinition | null {
    const results = this.find(query);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Find all questions matching query.
   */
  find(query: QuestionQuery): QuestionDefinition[] {
    let candidates: QuestionDefinition[];

    // Use index if subSkillId + difficulty provided
    if (query.subSkillId && query.difficulty) {
      const key = query.ageBand
        ? buildKey(query.subSkillId, query.difficulty, query.ageBand)
        : buildKey(query.subSkillId, query.difficulty);
      const ids = this.byIndex.get(key);
      candidates = ids
        ? Array.from(ids).map((id) => this.byId.get(id)!).filter(Boolean)
        : [];
    } else {
      candidates = Array.from(this.byId.values());
    }

    // Apply filters
    let results = candidates;

    if (query.pillar) results = results.filter((q) => q.pillar === query.pillar);
    if (query.subSkillId && !query.difficulty) results = results.filter((q) => q.subSkillId === query.subSkillId);
    if (query.difficulty && !query.subSkillId) results = results.filter((q) => q.difficulty === query.difficulty);
    if (query.ageBand && !query.subSkillId) results = results.filter((q) => q.ageBand === query.ageBand);
    if (query.questionType) results = results.filter((q) => q.questionType === query.questionType);
    if (query.source) results = results.filter((q) => q.source === query.source);
    if (query.excludeIds?.length) {
      const excludeSet = new Set(query.excludeIds);
      results = results.filter((q) => !excludeSet.has(q.id));
    }
    if (query.limit) results = results.slice(0, query.limit);

    return results;
  }

  /**
   * Get by ID.
   */
  getById(id: string): QuestionDefinition | null {
    return this.byId.get(id) ?? null;
  }

  /**
   * Total registered questions.
   */
  get size(): number {
    return this.byId.size;
  }

  /**
   * Clear all content (for testing).
   */
  clear(): void {
    this.byId.clear();
    this.byIndex.clear();
  }
}
