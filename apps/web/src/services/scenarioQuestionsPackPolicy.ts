export type PackPolicy = {
  enabledPackIds: string[];
  updatedAt: string; // ISO
  updatedBy: { type: 'system' | 'parent' | 'teacher' | 'school'; id?: string };
};

const STORAGE_KEY = 'scenarioQuestions.packPolicy.v1';

const DEFAULT_POLICY: PackPolicy = {
  enabledPackIds: ['logic-detectives'],
  updatedAt: new Date(0).toISOString(),
  updatedBy: { type: 'system' },
};

function safeParse(raw: string | null): PackPolicy | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PackPolicy;
    if (!parsed || !Array.isArray(parsed.enabledPackIds)) return null;
    return {
      enabledPackIds: parsed.enabledPackIds.filter((x) => typeof x === 'string'),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      updatedBy: parsed.updatedBy && typeof parsed.updatedBy.type === 'string' ? parsed.updatedBy : { type: 'system' },
    };
  } catch {
    return null;
  }
}

/**
 * ScenarioQuestions pack policy
 *
 * Key idea: parent/teacher/school can decide which packs are enabled.
 * This is NOT remote-config; it's local/demo storage right now.
 *
 * Later: replace storage layer with Firestore (scoped by parentId/teacherId/schoolId).
 */
export const ScenarioQuestionsPackPolicy = {
  getPolicy(): PackPolicy {
    const stored = safeParse(window.localStorage.getItem(STORAGE_KEY));
    return stored ?? DEFAULT_POLICY;
  },

  savePolicy(policy: PackPolicy): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(policy));
  },

  /** Enable/disable a pack id in the policy list. */
  setPackEnabled(packId: string, enabled: boolean, updatedBy: PackPolicy['updatedBy']): PackPolicy {
    const current = this.getPolicy();
    const set = new Set<string>(current.enabledPackIds);
    if (enabled) set.add(packId);
    else set.delete(packId);

    const next: PackPolicy = {
      enabledPackIds: Array.from(set),
      updatedAt: new Date().toISOString(),
      updatedBy,
    };
    this.savePolicy(next);
    return next;
  },

  isPackEnabled(packId: string): boolean {
    const p = this.getPolicy();
    return p.enabledPackIds.includes(packId);
  },

  resetToDefault(): void {
    this.savePolicy({ ...DEFAULT_POLICY, updatedAt: new Date().toISOString() });
  },
} as const;

export default ScenarioQuestionsPackPolicy;
