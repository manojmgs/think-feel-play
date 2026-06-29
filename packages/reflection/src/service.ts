/**
 * ReflectionService — Facade over the reflection port.
 *
 * One small surface for modules: `record(...)`. Stamps sync-ready identity,
 * validates free text (empty/max-length), never blocks the UI, and returns a
 * structured {@link SaveReflectionResult} so callers know what persisted.
 * Persistence failures surface as `store-error` — never silent null, never log
 * learner text. Cross-device reconciliation is the cloud adapter's job
 * (Phase B); Phase A is device-local, upsert by deterministic idempotencyKey.
 *
 * @module service
 */

import type { IReflectionStore } from './port';
import type {
  ReflectionEntry,
  ReflectionRecordInput,
  SaveReflectionResult,
} from './types';
import { REFLECTION_TEXT_MAX_LEN, REFLECTION_SCHEMA_VERSION } from './types';
import { sensitivityFor } from './strategy';
import { reflectionIdempotencyKey } from './idempotency';

export class ReflectionService {
  constructor(
    private readonly store: IReflectionStore,
    private readonly newId: () => string = defaultId,
  ) {}

  /** Record one reflection. Always returns a structured result. */
  async record(input: ReflectionRecordInput): Promise<SaveReflectionResult> {
    if (!input.childProfileId || !input.questionId || !input.sessionId || !input.moduleId) {
      return { success: false, metadataSaved: false, textSaved: false, reason: 'validation-error' };
    }

    const text = validateText(input.kind === 'free-text' ? input.text : null);
    const now = new Date().toISOString();
    const entry: ReflectionEntry = {
      reflectionId: this.newId(),
      childProfileId: input.childProfileId,
      sessionId: input.sessionId,
      moduleId: input.moduleId,
      questionId: input.questionId,
      deviceId: input.deviceId,
      choiceId: input.choiceId ?? null,
      text: text.value,
      textVersion: text.value ? 1 : 0,
      fired: true,
      ageBandAtCapture: input.ageBand,
      reflectionKindAtCapture: input.kind,
      idempotencyKey: reflectionIdempotencyKey({
        childProfileId: input.childProfileId,
        moduleId: input.moduleId,
        sessionId: input.sessionId,
        questionId: input.questionId,
        kind: input.kind,
      }),
      schemaVersion: REFLECTION_SCHEMA_VERSION,
      createdAt: now,
      updatedAt: now,
    };

    try {
      const outcome = await this.store.save(entry);
      return {
        success: true,
        metadataSaved: true,
        textSaved: outcome.textSaved,
        entry,
        reason: outcome.textSaved ? undefined : text.reason ?? 'consent-denied',
      };
    } catch (error) {
      return { success: false, metadataSaved: false, textSaved: false, reason: 'store-error', error };
    }
  }

  loadForChild(childProfileId: string): Promise<ReflectionEntry[]> {
    return this.store.loadForChild(childProfileId);
  }

  eraseForChild(childProfileId: string): Promise<void> {
    return this.store.eraseForChild(childProfileId);
  }
}

function validateText(raw: string | null | undefined): { value: string | null; reason?: 'empty-text' | 'max-length' | 'metadata-only' } {
  if (typeof raw !== 'string') return { value: null, reason: 'metadata-only' };
  if (raw.length > REFLECTION_TEXT_MAX_LEN) return { value: null, reason: 'max-length' };
  const trimmed = raw.trim();
  if (trimmed.length === 0) return { value: null, reason: 'empty-text' };
  return { value: trimmed };
}

function defaultId(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  return c?.randomUUID ? c.randomUUID() : `rfl_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

/** Sensitivity is independent of the store, exposed for ports/tests. */
export { sensitivityFor };
