/**
 * ReflectionService — Facade over the reflection port.
 *
 * One small surface for modules: `record(...)`. Normalises and validates input,
 * trims/caps free text, never blocks the UI, and never throws into gameplay
 * (persistence failures are swallowed — reflection is a child-facing courtesy,
 * not a gate). Cross-device reconciliation is the cloud adapter's job (Phase B);
 * Phase A is device-local and last-write-wins per question.
 *
 * @module service
 */

import type { IReflectionStore } from './port';
import type { ReflectionEntry, ReflectionRecordInput } from './types';
import { REFLECTION_TEXT_MAX_LEN } from './types';
import { sensitivityFor } from './strategy';

export class ReflectionService {
  constructor(private readonly store: IReflectionStore) {}

  /** Record one reflection. Resolves to the stored entry, or null if dropped. */
  async record(input: ReflectionRecordInput): Promise<ReflectionEntry | null> {
    if (!input.childProfileId || !input.questionId) return null;

    const entry: ReflectionEntry = {
      childProfileId: input.childProfileId,
      questionId: input.questionId,
      kind: input.kind,
      choiceId: input.choiceId ?? null,
      text: normaliseText(input.kind === 'free-text' ? input.text : null),
      fired: true,
      ageBandAtTime: input.ageBandAtTime,
      createdAt: new Date().toISOString(),
    };

    try {
      await this.store.save(entry);
      return entry;
    } catch {
      return null;
    }
  }

  loadForChild(childProfileId: string): Promise<ReflectionEntry[]> {
    return this.store.loadForChild(childProfileId);
  }

  eraseForChild(childProfileId: string): Promise<void> {
    return this.store.eraseForChild(childProfileId);
  }
}

function normaliseText(text: string | null | undefined): string | null {
  if (typeof text !== 'string') return null;
  const trimmed = text.trim().slice(0, REFLECTION_TEXT_MAX_LEN);
  return trimmed.length > 0 ? trimmed : null;
}

/** Sensitivity is independent of the store, exposed for ports/tests. */
export { sensitivityFor };
