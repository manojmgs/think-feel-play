/**
 * LocalStorageSetProgressAdapter — Concrete Adapter for ISetProgressStore
 *
 * Persists question set progress and assignments in browser localStorage.
 * Uses the KeyValueStoragePort for actual storage access (never direct localStorage).
 *
 * Storage keys:
 * - `pq:setProgress:{profileId}:{moduleId}:{setId}` → SetProgressRecord JSON
 * - `pq:setAssignment:{profileId}:{moduleId}` → SetAssignmentRecord JSON
 *
 * @see ISetProgressStore in @pequemente/shared/ports/ISetProgressStore
 */

import type {
  ISetProgressStore,
  SetProgressRecord,
  SetAssignmentRecord,
} from '@pequemente/shared/ports/ISetProgressStore';

/** Prefix for all set progress storage keys */
const PROGRESS_PREFIX = 'pq:setProgress';
const ASSIGNMENT_PREFIX = 'pq:setAssignment';

/**
 * Port for underlying key-value storage.
 * Injected to avoid direct localStorage dependency.
 */
interface IKVStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Browser localStorage adapter for ISetProgressStore.
 * Registered in bootstrap.ts via DI container.
 */
export class LocalStorageSetProgressAdapter implements ISetProgressStore {
  private readonly store: IKVStore;

  constructor(store: IKVStore) {
    this.store = store;
  }

  async getActiveSetProgress(profileId: string, moduleId: string): Promise<SetProgressRecord | null> {
    const assignment = await this.getSetAssignment(profileId, moduleId);
    if (!assignment?.activeSetId) return null;

    const key = this.progressKey(profileId, moduleId, assignment.activeSetId);
    const raw = this.store.getItem(key);
    if (!raw) return null;

    return JSON.parse(raw) as SetProgressRecord;
  }

  async getCompletedSetIds(profileId: string, moduleId: string): Promise<readonly string[]> {
    const assignment = await this.getSetAssignment(profileId, moduleId);
    return assignment?.completedSetIds ?? [];
  }

  async saveSetProgress(progress: SetProgressRecord): Promise<void> {
    const key = this.progressKey(progress.profileId, progress.moduleId, progress.setId);
    this.store.setItem(key, JSON.stringify(progress));

    // Update assignment to point to this as active
    const assignment = await this.getSetAssignment(progress.profileId, progress.moduleId);
    const updated: SetAssignmentRecord = {
      profileId: progress.profileId,
      moduleId: progress.moduleId,
      activeSetId: progress.status === 'in-progress' ? progress.setId : null,
      completedSetIds: assignment?.completedSetIds ?? [],
      updatedAt: Date.now(),
    };
    await this.saveSetAssignment(updated);
  }

  async markSetCompleted(profileId: string, setId: string): Promise<void> {
    // Find and update the progress record
    // We need to iterate known modules — for now, parse setId
    const parts = setId.split(':');
    const moduleId = parts[0] ?? '';

    const progressKey = this.progressKey(profileId, moduleId, setId);
    const raw = this.store.getItem(progressKey);
    if (raw) {
      const record = JSON.parse(raw) as SetProgressRecord;
      const updated: SetProgressRecord = { ...record, status: 'completed', completedAt: Date.now() };
      this.store.setItem(progressKey, JSON.stringify(updated));
    }

    // Update assignment
    const assignment = await this.getSetAssignment(profileId, moduleId);
    const updatedAssignment: SetAssignmentRecord = {
      profileId,
      moduleId,
      activeSetId: null,
      completedSetIds: [...(assignment?.completedSetIds ?? []), setId],
      updatedAt: Date.now(),
    };
    await this.saveSetAssignment(updatedAssignment);
  }

  async getSetAssignment(profileId: string, moduleId: string): Promise<SetAssignmentRecord | null> {
    const key = this.assignmentKey(profileId, moduleId);
    const raw = this.store.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as SetAssignmentRecord;
  }

  async saveSetAssignment(assignment: SetAssignmentRecord): Promise<void> {
    const key = this.assignmentKey(assignment.profileId, assignment.moduleId);
    this.store.setItem(key, JSON.stringify(assignment));
  }

  async getAllAttemptedQuestionIds(profileId: string, moduleId: string): Promise<readonly string[]> {
    const assignment = await this.getSetAssignment(profileId, moduleId);
    if (!assignment) return [];

    const allIds: string[] = [];
    const allSetIds = [
      ...(assignment.completedSetIds ?? []),
      ...(assignment.activeSetId ? [assignment.activeSetId] : []),
    ];

    for (const setId of allSetIds) {
      const key = this.progressKey(profileId, moduleId, setId);
      const raw = this.store.getItem(key);
      if (raw) {
        const record = JSON.parse(raw) as SetProgressRecord;
        allIds.push(...record.attemptedQuestionIds);
      }
    }

    return allIds;
  }

  // ── Private key helpers ───────────────────────────────────────────────────

  private progressKey(profileId: string, moduleId: string, setId: string): string {
    return `${PROGRESS_PREFIX}:${profileId}:${moduleId}:${setId}`;
  }

  private assignmentKey(profileId: string, moduleId: string): string {
    return `${ASSIGNMENT_PREFIX}:${profileId}:${moduleId}`;
  }
}

