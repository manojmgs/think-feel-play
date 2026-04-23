/**
 * FakeSetProgressStore — In-Memory Test Double
 *
 * Implements ISetProgressStore for unit/integration tests.
 * Follows TEST_BIBLE: use Fake* classes, not mock libraries.
 *
 * @module test-doubles
 */

import type {
  ISetProgressStore,
  SetProgressRecord,
  SetAssignmentRecord,
} from '@pequemente/shared/ports/ISetProgressStore';

/**
 * In-memory implementation of ISetProgressStore for testing.
 * All data is stored in Maps and cleared between tests.
 */
export class FakeSetProgressStore implements ISetProgressStore {
  private progressByKey = new Map<string, SetProgressRecord>();
  private assignmentsByKey = new Map<string, SetAssignmentRecord>();

  private key(profileId: string, moduleId: string): string {
    return `${profileId}:${moduleId}`;
  }

  async getActiveSetProgress(profileId: string, moduleId: string): Promise<SetProgressRecord | null> {
    const k = this.key(profileId, moduleId);
    for (const [, record] of this.progressByKey) {
      if (record.profileId === profileId && record.moduleId === moduleId && record.status === 'in-progress') {
        return record;
      }
    }
    return null;
  }

  async getCompletedSetIds(profileId: string, moduleId: string): Promise<readonly string[]> {
    const assignment = this.assignmentsByKey.get(this.key(profileId, moduleId));
    return assignment?.completedSetIds ?? [];
  }

  async saveSetProgress(progress: SetProgressRecord): Promise<void> {
    this.progressByKey.set(progress.setId, progress);
  }

  async markSetCompleted(profileId: string, setId: string): Promise<void> {
    const existing = this.progressByKey.get(setId);
    if (existing) {
      this.progressByKey.set(setId, { ...existing, status: 'completed', completedAt: Date.now() });
    }

    // Update assignment
    for (const [key, assignment] of this.assignmentsByKey) {
      if (assignment.profileId === profileId) {
        this.assignmentsByKey.set(key, {
          ...assignment,
          activeSetId: null,
          completedSetIds: [...assignment.completedSetIds, setId],
          updatedAt: Date.now(),
        });
      }
    }
  }

  async getSetAssignment(profileId: string, moduleId: string): Promise<SetAssignmentRecord | null> {
    return this.assignmentsByKey.get(this.key(profileId, moduleId)) ?? null;
  }

  async saveSetAssignment(assignment: SetAssignmentRecord): Promise<void> {
    this.assignmentsByKey.set(this.key(assignment.profileId, assignment.moduleId), assignment);
  }

  async getAllAttemptedQuestionIds(profileId: string, moduleId: string): Promise<readonly string[]> {
    const allIds: string[] = [];
    for (const [, record] of this.progressByKey) {
      if (record.profileId === profileId && record.moduleId === moduleId) {
        allIds.push(...record.attemptedQuestionIds);
      }
    }
    return allIds;
  }

  /** Test utility: clear all data */
  clear(): void {
    this.progressByKey.clear();
    this.assignmentsByKey.clear();
  }
}

