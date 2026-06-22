// @languagebee-mode
/**
 * LanguageBee — Reflection result repository.
 *
 * Persists reflection moments locally (parent-dashboard truth is local-first
 * for gameplay, per platform storage policy). Each result is self-describing
 * (timestamped + session-linked) so future week/month/year rollups need no
 * schema change.
 *
 * Storage key: `languagebee_reflections_v1:{profileId}`
 * Reflection NEVER blocks the session — persistence here is best-effort.
 */
import type { ReflectionResult } from '../engine/reflection/types';

export interface ReflectionStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const REFLECTION_KEY = 'languagebee_reflections_v1:';
/** Cap stored reflections per profile to keep localStorage bounded. */
const MAX_STORED = 200;

function keyFor(profileId: string): string {
  return `${REFLECTION_KEY}${profileId}`;
}

export function loadReflections(
  storage: ReflectionStoragePort,
  profileId: string,
): ReflectionResult[] {
  const raw = storage.getItem(keyFor(profileId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ReflectionResult[]) : [];
  } catch {
    return [];
  }
}

/** Append a reflection result (most-recent-last), trimmed to MAX_STORED. */
export function saveReflection(
  storage: ReflectionStoragePort,
  profileId: string,
  result: ReflectionResult,
): ReflectionResult[] {
  const existing = loadReflections(storage, profileId);
  const next = [...existing, result].slice(-MAX_STORED);
  storage.setItem(keyFor(profileId), JSON.stringify(next));
  return next;
}

/**
 * Count meaningful reflection moments (engaged, not skipped).
 * Optionally restrict to results at/after `sinceIso` for time-period views.
 */
export function getReflectionCount(
  storage: ReflectionStoragePort,
  profileId: string,
  sinceIso?: string,
): number {
  const sinceMs = sinceIso ? new Date(sinceIso).getTime() : null;
  return loadReflections(storage, profileId).filter(r => {
    if (!r.engaged) return false;
    if (sinceMs === null) return true;
    return new Date(r.createdAtIso).getTime() >= sinceMs;
  }).length;
}
