// @languagebee-mode
/**
 * LanguageBee — Daily Mission engine (Phase 1).
 *
 * Composes 1–3 worlds into a themed daily arc that always *climbs*
 * (warm-up → stretch), fronted by a reason from Bee ("Bee needs water") so the
 * child sees a purpose, never "Question 1 of 5" (AC1.1).
 *
 * Pure + deterministic: selection rotates by an integer `daySeed` (caller passes
 * a date-derived value) — NEVER `Math.random` (MODULE_BIBLE: deterministic
 * scheduling). No React, no storage.
 */
import type { AgeBand, CEFRLevel } from '@pequemente/shared/types/languagebee';
import {
  selectWorlds,
  type LanguageWorld,
} from '../domain/worldRegistry';
import { compareGameBloomDepth } from './bloom';

/** Worlds per mission by band — bounded by attention span (MODULE_BIBLE §17). */
export const MISSION_LENGTH_BY_BAND: Record<AgeBand, number> = {
  '3-5': 1,
  '6-7': 2,
  '8-10': 2,
  '11-13': 3,
  '14-18': 3,
};

/** Pool of Bee mission reasons (i18n keys). Picked deterministically per day. */
export const MISSION_THEME_KEYS: readonly string[] = [
  'missionBeeWater',
  'missionBeeGarden',
  'missionBeeFriends',
  'missionBeeJourney',
] as const;

export interface DailyMission {
  /** i18n key for Bee's reason ("Bee needs water for the garden"). */
  readonly themeKey: string;
  /** 1–3 worlds, ordered warm-up → stretch. */
  readonly worlds: readonly LanguageWorld[];
}

/** Day-of-year (1–366) — a stable, non-random per-day seed. */
export function daySeedFromDate(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const current = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor((current - start) / 86_400_000);
}

/**
 * Compose today's mission for a band + CEFR. Returns null when no world is
 * playable yet (the home then offers free play / a quiet garden — never an error).
 */
export function composeDailyMission(
  ageBand: AgeBand,
  cefr: CEFRLevel,
  daySeed = 0,
  allowedWorldIds?: readonly LanguageWorld['id'][],
): DailyMission | null {
  const { playable } = selectWorlds(ageBand, cefr, allowedWorldIds);
  if (playable.length === 0) return null;

  const length = Math.min(MISSION_LENGTH_BY_BAND[ageBand], playable.length);

  // Rotate WHICH worlds (daily variety), then re-sort the chosen set so the arc
  // always climbs warm-up → stretch (consistent shape).
  const offset = daySeed % playable.length;
  const rotated = [...playable.slice(offset), ...playable.slice(0, offset)];
  const worlds = rotated.slice(0, length).sort((a, b) => compareGameBloomDepth(a.id, b.id));

  const themeKey = MISSION_THEME_KEYS[daySeed % MISSION_THEME_KEYS.length];

  return { themeKey, worlds };
}
