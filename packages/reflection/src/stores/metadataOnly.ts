/**
 * MetadataOnlyStore — Null Object adapter.
 *
 * Always usable: records ONLY that a reflection fired (kind + age band), never
 * the child's choice text or free text. Acts as the default sink before any
 * durable adapter is wired, and as the strip-down target of the consent guard.
 *
 * In-memory by design — durable adapters (IndexedDB/cloud) live in the app.
 *
 * @module stores/metadataOnly
 */

import type { IReflectionStore, StoreSaveOutcome } from '../port';
import type { ReflectionEntry } from '../types';

export class MetadataOnlyStore implements IReflectionStore {
  private readonly byChild = new Map<string, ReflectionEntry[]>();

  async save(entry: ReflectionEntry): Promise<StoreSaveOutcome> {
    const safe: ReflectionEntry = { ...entry, choiceId: null, text: null, textVersion: 0 };
    const list = this.byChild.get(entry.childProfileId) ?? [];
    this.byChild.set(entry.childProfileId, [...list, safe]);
    return { textSaved: false };
  }

  async loadForChild(childProfileId: string): Promise<ReflectionEntry[]> {
    return [...(this.byChild.get(childProfileId) ?? [])];
  }

  async eraseForChild(childProfileId: string): Promise<void> {
    this.byChild.delete(childProfileId);
  }

  async purgeBefore(isoTimestamp: string): Promise<void> {
    for (const [child, list] of this.byChild) {
      this.byChild.set(child, list.filter((e) => e.createdAt >= isoTimestamp));
    }
  }
}
