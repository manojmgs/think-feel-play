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
import { sensitivityFor } from './strategy';

/** Resolved at save time so consent changes take effect immediately. */
export type RetentionPolicy = () => boolean;

export class ConsentGuardedStore implements IReflectionStore {
  constructor(
    private readonly inner: IReflectionStore,
    private readonly mayRetainFreeText: RetentionPolicy,
  ) {}

  async save(entry: ReflectionEntry): Promise<StoreSaveOutcome> {
    const carriesPii = sensitivityFor(entry.reflectionKindAtCapture) === 'free-text' && !!entry.text;
    if (carriesPii && !this.mayRetainFreeText()) {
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
}
