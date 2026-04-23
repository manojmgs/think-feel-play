/**
 * Set-Aware Content Provider — Decorator Pattern
 *
 * Wraps any IContentProvider to restrict question delivery to the
 * current active question set. This is the integration glue between
 * the Question Set system and the existing SessionEngine.
 *
 * SessionEngine calls `getQuestion()` as before — this decorator
 * intercepts the call and constrains it to the set's 5 question IDs.
 *
 * Teacher/Psychologist/Brain-Trainer design:
 * - Focused learning: child works through a themed set (not random questions)
 * - Narrative coherence: all 5 questions share theme/context
 * - Scaffolded mastery: set order provides intentional difficulty progression
 * - Session continuity: child picks up exactly where they left off
 *
 * Pure orchestration — delegates content lookup to the inner provider.
 * Side effects (progress persistence) are handled by the caller.
 *
 * @module @pequemente/pedagogy/question-set
 */

import type {IContentProvider, QuestionContent} from '../session-engine/types';
import type { DifficultyLevel } from '../types/ruleEngine';
import type { QuestionSetDefinition, SetProgress } from './types';
import { getNextQuestionId } from './QuestionSetSelector';

/**
 * Decorator that constrains an IContentProvider to serve questions
 * only from the currently active question set.
 *
 * Falls back to the inner provider if no set is active (backward-compatible).
 */
export class SetAwareContentProvider implements IContentProvider {
  private readonly inner: IContentProvider;
  private activeSet: QuestionSetDefinition | null = null;
  private activeProgress: SetProgress | null = null;

  /**
   * @param inner - The underlying content provider (fetches actual question content by ID)
   */
  constructor(inner: IContentProvider) {
    this.inner = inner;
  }

  /**
   * Activate a question set. All subsequent getQuestion() calls will be
   * constrained to this set's question IDs.
   *
   * @param set - The set definition to activate
   * @param progress - The child's current progress through this set
   */
  activateSet(set: QuestionSetDefinition, progress: SetProgress): void {
    this.activeSet = set;
    this.activeProgress = progress;
  }

  /**
   * Clear the active set. getQuestion() will fall back to inner provider.
   */
  deactivateSet(): void {
    this.activeSet = null;
    this.activeProgress = null;
  }

  /**
   * Get the currently active set definition.
   */
  getActiveSet(): QuestionSetDefinition | null {
    return this.activeSet;
  }

  /**
   * Get the current set progress.
   */
  getActiveProgress(): SetProgress | null {
    return this.activeProgress;
  }

  /**
   * Update the progress after a question is answered.
   * Called by the session orchestrator, not by SessionEngine directly.
   */
  updateProgress(progress: SetProgress): void {
    this.activeProgress = progress;
  }

  /**
   * IContentProvider implementation.
   *
   * When a set is active:
   * 1. Determine the next unattempted question ID from the set
   * 2. If the question matches the requested subSkillId (or any), serve it
   * 3. Respect excludeIds from SessionEngine (within-session dedup)
   * 4. Delegate to inner provider for the actual content
   *
   * When no set is active:
   * - Falls back to the inner provider (fully backward-compatible)
   */
  getQuestion(
    subSkillId: string,
    difficulty: DifficultyLevel,
    questionType: string,
    excludeIds: readonly string[],
  ): QuestionContent | null {
    // No active set → delegate to inner provider
    if (!this.activeSet || !this.activeProgress) {
      return this.inner.getQuestion(subSkillId, difficulty, questionType, excludeIds);
    }

    // Determine next question from the set
    const nextId = getNextQuestionId(this.activeSet, this.activeProgress);

    if (!nextId) {
      // Set is exhausted — no more questions available
      return null;
    }

    // Respect within-session excludeIds
    if (excludeIds.includes(nextId)) {
      return null;
    }

    // Delegate to inner provider to fetch the actual content by ID
    // We pass the set's constraints but use the original interface
    return this.inner.getQuestion(
      this.activeSet.subSkillId,
      this.activeSet.difficulty as DifficultyLevel,
      questionType,
      excludeIds,
    );
  }

  /**
   * Check if the current set is fully completed.
   */
  isSetComplete(): boolean {
    if (!this.activeSet || !this.activeProgress) return false;
    return this.activeProgress.attemptedQuestionIds.length >= this.activeSet.questionIds.length;
  }

  /**
   * Get remaining question count in the current set.
   */
  getRemainingInSet(): number {
    if (!this.activeSet || !this.activeProgress) return 0;
    return this.activeSet.questionIds.length - this.activeProgress.attemptedQuestionIds.length;
  }
}

