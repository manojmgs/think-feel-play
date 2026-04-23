/**
 * ICustomSetStore — Port for Custom Question Set Persistence
 *
 * Abstracts storage of teacher/parent-authored question sets.
 * Concrete adapters: FirestoreCustomSetAdapter (cloud), LocalStorageCustomSetAdapter (offline).
 *
 * Custom sets are merged into SetRegistry at session start.
 * Validation (question count, ID format) happens at save-time.
 *
 * Follows DIP (SOLID-D): domain depends on this port, never on concrete storage.
 *
 * @see SetRegistry for how custom sets are merged with system sets
 * @see QuestionSetDefinition.source for 'teacher' | 'parent' authoring
 */

import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';

/**
 * Port for persisting custom (teacher/parent-authored) question sets.
 *
 * All methods are async to support both local and remote storage.
 */
export interface ICustomSetStore {
  /**
   * Get all custom sets for a module.
   * Optionally filtered by school/org context.
   *
   * @param moduleId - Module to query (e.g., 'logic-detectives')
   * @param schoolId - Optional school/org filter (for multi-tenant)
   * @returns Custom set definitions
   */
  getCustomSets(moduleId: string, schoolId?: string): Promise<readonly QuestionSetDefinition[]>;

  /**
   * Get custom sets created by a specific user.
   *
   * @param creatorProfileId - Profile ID of the teacher/parent
   * @param moduleId - Optional module filter
   */
  getCustomSetsByCreator(
    creatorProfileId: string,
    moduleId?: string,
  ): Promise<readonly QuestionSetDefinition[]>;

  /**
   * Save a new custom set or update an existing one.
   * Validates that the set has exactly QUESTIONS_PER_SET question IDs.
   *
   * @param set - Custom set definition to save
   * @throws If set fails validation (wrong question count, invalid IDs)
   */
  saveCustomSet(set: QuestionSetDefinition): Promise<void>;

  /**
   * Delete a custom set by ID.
   * Only the creator or an admin can delete.
   *
   * @param setId - Set ID to delete
   */
  deleteCustomSet(setId: string): Promise<void>;
}

