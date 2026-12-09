// @languagebee-mode
/**
 * LanguageBee — World Registry (Phase 1 game-core layer).
 *
 * Wraps each existing engine (`LanguageGameType`) in a *world* fantasy + a
 * *region* grouping, so the home reads as a place to explore — never a game
 * catalog. Pure data + pure selection; no React, no storage.
 *
 * Reuses the canonical gates (`engine/bloom.ts`): the age-Bloom ceiling and
 * cognitive-depth ordering are NOT re-derived here.
 *
 * Display strings are referenced by stable i18n key names (resolved via
 * `tUI()` in the UI layer) — never hardcoded here (MODULE_BIBLE §13.4).
 *
 * ⚠️ minAge / minCEFR / available MIRROR `LanguageBeeHome.ALL_GAMES`. When the
 *   old home is migrated to consume this registry (Phase 8), this becomes the
 *   single source of truth.
 */
import type {
  AgeBand,
  CEFRLevel,
  LanguageGameType,
} from '@pequemente/shared/types/languagebee';
import { isLanguageGameAllowedForAge, compareGameBloomDepth } from '../engine/bloom';
import { CEFR_ORDER } from '../domain/cefr';

// Re-export the canonical CEFR ordering so existing world consumers keep a
// stable import path while the single source of truth lives in the types module.
export { CEFR_ORDER };

/** Themed grouping of worlds (PRD §7 "Regions"). */
export type WorldRegion =
  | 'vocabulary-valley'
  | 'grammar-grove'
  | 'challenge-peak'
  | 'expression-heights';

/** A world = one engine dressed as a place, with a region + age/CEFR gate. */
export interface LanguageWorld {
  /** The engine that powers this world. */
  readonly id: LanguageGameType;
  /** i18n key (LanguageBeeUIKey) for the fantasy name. */
  readonly nameKey: string;
  /** Visual marker for younger bands. */
  readonly emoji: string;
  readonly region: WorldRegion;
  /** Finer age gate on top of the Bloom ceiling. */
  readonly minAge: number;
  /** CEFR floor; absent = no CEFR requirement. */
  readonly minCEFR?: CEFRLevel;
  /** Engine is built and playable today. */
  readonly available: boolean;
}

/** Canonical CEFR ordering (low → high) — re-exported above from the types module. */
function cefrRank(level: CEFRLevel): number {
  return CEFR_ORDER.indexOf(level);
}

/** Region render order (warm vocabulary → expressive heights). */
export const REGION_ORDER: readonly WorldRegion[] = [
  'vocabulary-valley',
  'grammar-grove',
  'challenge-peak',
  'expression-heights',
] as const;

/** i18n key per region name. */
export const REGION_NAME_KEYS: Record<WorldRegion, string> = {
  'vocabulary-valley': 'regionVocabularyValley',
  'grammar-grove': 'regionGrammarGrove',
  'challenge-peak': 'regionChallengePeak',
  'expression-heights': 'regionExpressionHeights',
};

/**
 * Visible PLAYABLE world cap per band — the working-memory ceiling (MODULE_BIBLE
 * §17: ≈ 3 / 4 / 5–6 / 6–7 / up to 10). "Coming soon" worlds are collapsed
 * separately and do NOT count against this cap.
 */
export const WORLD_TILE_CAP_BY_BAND: Record<AgeBand, number> = {
  '3-5': 3,
  '6-7': 4,
  '8-10': 6,
  '11-13': 7,
  '14-18': 10,
};

/** The canonical worlds (one per engine). Mirrors ALL_GAMES metadata. */
export const LANGUAGE_WORLDS: readonly LanguageWorld[] = [
  { id: 'flashcard',        nameKey: 'worldWordGarden',     emoji: '🌻', region: 'vocabulary-valley', minAge: 3,  available: true },
  { id: 'pronunciation',    nameKey: 'worldSoundHunter',    emoji: '🎧', region: 'vocabulary-valley', minAge: 3,  available: true },
  { id: 'emotion-matching', nameKey: 'worldFeelingForest',  emoji: '😊', region: 'vocabulary-valley', minAge: 3,  available: true },
  { id: 'meaning-to-word',  nameKey: 'worldMemoryMatch',    emoji: '🧠', region: 'vocabulary-valley', minAge: 5,  available: true },
  { id: 'sentence-to-word', nameKey: 'worldFillTheBlank',   emoji: '📝', region: 'grammar-grove',     minAge: 6,  minCEFR: 'A2', available: true },
  { id: 'sentence-builder', nameKey: 'worldSentenceBuilder', emoji: '🏗️', region: 'grammar-grove',    minAge: 8,  minCEFR: 'A1', available: true },
  { id: 'bee-cafe',         nameKey: 'worldBeeCafe',        emoji: '☕', region: 'grammar-grove',     minAge: 5,  available: true },
  { id: 'mixed-practice',   nameKey: 'worldWordChallenge',  emoji: '⚡', region: 'challenge-peak',     minAge: 8,  minCEFR: 'A2', available: true },
  { id: 'timed-practice',   nameKey: 'worldSpeedRound',     emoji: '⏱️', region: 'challenge-peak',     minAge: 8,  minCEFR: 'A2', available: false },
  { id: 'rewrite-tone',     nameKey: 'worldRewriteTone',    emoji: '🎭', region: 'expression-heights', minAge: 11, minCEFR: 'B2', available: false },
  { id: 'argument-debate',  nameKey: 'worldArgueDebate',    emoji: '💬', region: 'expression-heights', minAge: 13, minCEFR: 'C1', available: false },
] as const;

/** Status of a world for one child. */
export type WorldStatus = 'playable' | 'coming-soon' | 'hidden';

/** Upper age of a band, parsed from its id (no separate table). */
function bandMaxAge(ageBand: AgeBand): number {
  return Number(ageBand.split('-')[1]);
}

/**
 * Classify a world for a band + current CEFR.
 *   - hidden     → above the cognitive (Bloom) ceiling, above the band's age, or
 *                  not yet built. (AC1.3: a young child NEVER sees Debate; unbuilt
 *                  worlds stay out of the child journey — no stub "coming soon".)
 *   - coming-soon → a BUILT, age/Bloom-eligible world whose CEFR floor is not yet
 *                  reached (honest "unlocks at A2").
 *   - playable   → built, age-eligible, CEFR reached.
 */
export function classifyWorld(
  world: LanguageWorld,
  ageBand: AgeBand,
  cefr: CEFRLevel,
): WorldStatus {
  if (!isLanguageGameAllowedForAge(world.id, ageBand)) return 'hidden';
  if (world.minAge > bandMaxAge(ageBand)) return 'hidden';
  if (!world.available) return 'hidden';
  if (world.minCEFR && cefrRank(world.minCEFR) > cefrRank(cefr)) return 'coming-soon';
  return 'playable';
}

/**
 * The CEFR level that will open a coming-soon world — but ONLY when the engine
 * is built and CEFR is the *sole* remaining gate. Returns null when the world
 * is not yet built (honest "more coming", no false promise), already open, or
 * has no CEFR floor. Pure; mirrors `classifyWorld` so the two never disagree.
 */
export function worldUnlockLevel(
  world: LanguageWorld,
  ageBand: AgeBand,
  cefr: CEFRLevel,
): CEFRLevel | null {
  if (classifyWorld(world, ageBand, cefr) !== 'coming-soon') return null;
  if (!world.available) return null;
  return world.minCEFR ?? null;
}

export interface WorldSelection {
  /** Playable worlds, capped to the band's working-memory ceiling, warm-up → stretch. */
  readonly playable: readonly LanguageWorld[];
  /** Age/Bloom-eligible worlds not yet open — shown collapsed as "more coming". */
  readonly comingSoon: readonly LanguageWorld[];
}

function orderForPlay(a: LanguageWorld, b: LanguageWorld): number {
  const region = REGION_ORDER.indexOf(a.region) - REGION_ORDER.indexOf(b.region);
  return region !== 0 ? region : compareGameBloomDepth(a.id, b.id);
}

/**
 * Select the worlds to show on the home for a band + CEFR.
 * Playable worlds are ordered (region, then cognitive depth) and capped; the
 * cap never applies to "coming soon" worlds.
 */
export function selectWorlds(
  ageBand: AgeBand,
  cefr: CEFRLevel,
  allowedWorldIds?: readonly LanguageWorld['id'][],
): WorldSelection {
  const playable: LanguageWorld[] = [];
  const comingSoon: LanguageWorld[] = [];

  for (const world of LANGUAGE_WORLDS) {
    if (allowedWorldIds && !allowedWorldIds.includes(world.id)) continue;
    const status = classifyWorld(world, ageBand, cefr);
    if (status === 'playable') playable.push(world);
    else if (status === 'coming-soon') comingSoon.push(world);
  }

  playable.sort(orderForPlay);
  return {
    playable: playable.slice(0, WORLD_TILE_CAP_BY_BAND[ageBand]),
    comingSoon,
  };
}
