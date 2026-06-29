/**
 * Reflection persistence port (hexagonal boundary).
 *
 * The core abstraction owns the contract; concrete adapters (IndexedDB, cloud)
 * live in the app layer. Implementations decide WHERE a reflection lives;
 * the service decides WHETHER free text may be retained.
 *
 * @module port
 */

import type { ReflectionEntry } from './types';

/** Adapter report: metadata always lands; text is conditional (consent/quota). */
export interface StoreSaveOutcome {
  textSaved: boolean;
}

export interface IReflectionStore {
  /** Persist one reflection (upsert by idempotencyKey). Last-write-wins. */
  save(entry: ReflectionEntry): Promise<StoreSaveOutcome>;
  /** All reflections for a child (newest-first not guaranteed). */
  loadForChild(childProfileId: string): Promise<ReflectionEntry[]>;
  /** GDPR erasure — remove every reflection for a child. */
  eraseForChild(childProfileId: string): Promise<void>;
  /** Retention purge — remove reflections created before an ISO timestamp. */
  purgeBefore(isoTimestamp: string): Promise<void>;
}
