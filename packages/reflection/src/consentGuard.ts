/**
 * ConsentGuardedStore — Decorator enforcing GDPR retention rules.
 *
 * Free text is PII. It may only reach the durable inner store when retention is
 * permitted (cloud consent dual-gate — MODULE_BIBLE §6). Otherwise the entry is
 * downgraded to metadata-only before it ever touches storage, so a missing
 * consent never silently leaks a child's words.
 *
 * @module consentGuard
 */

import type { IReflectionStore, StoreSaveOutcome } from './port';
import type { ReflectionEntry } from './types';
import type { ReflectionPolicyProvider } from './policy';
import { sensitivityFor } from './strategy';

export class ConsentGuardedStore implements IReflectionStore {
  constructor(
    private readonly inner: IReflectionStore,
    private readonly policies: ReflectionPolicyProvider,
  ) {}

  async save(entry: ReflectionEntry): Promise<StoreSaveOutcome> {
    const carriesPii = sensitivityFor(entry.reflectionKindAtCapture) === 'free-text' && !!entry.text;
    if (!carriesPii) return this.inner.save(entry);

    const policy = await this.policies.getPolicy({
      childProfileId: entry.childProfileId,
      moduleId: entry.moduleId,
      sessionId: entry.sessionId,
      questionId: entry.questionId,
      reflectionKindAtCapture: entry.reflectionKindAtCapture,
      ageBandAtCapture: entry.ageBandAtCapture,
    });
    // Text storage is gated by its OWN flag only — analytics/AI/cloud never imply it.
    if (!policy.reflectionTextStorageAllowed) {
      await this.inner.save({ ...entry, text: null, textVersion: 0 });
      return { textSaved: false };
    }
    return this.inner.save(entry);
  }

  async loadForChild(childProfileId: string): Promise<ReflectionEntry[]> {
    return this.inner.loadForChild(childProfileId);
  }

  async eraseForChild(childProfileId: string): Promise<void> {
    await this.inner.eraseForChild(childProfileId);
  }

  async purgeBefore(isoTimestamp: string): Promise<void> {
    await this.inner.purgeBefore(isoTimestamp);
  }
}
