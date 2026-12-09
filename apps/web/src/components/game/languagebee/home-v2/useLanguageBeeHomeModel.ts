// @languagebee-mode
/**
 * LanguageBee — Today-with-Bee home model (Phase 1).
 *
 * Composes the pure Phase-1 engines into one view model for the home:
 *   selectWorlds → region rows, composeDailyMission → today's arc,
 *   loadLivingProgress → the living garden.
 *
 * Read-only: wires the canonical compliant ports (BrowserLocalStorageAdapter +
 * offline IndexedDB KV) — never raw localStorage, never a new source of truth.
 */
import { useEffect, useMemo, useState } from 'react';
import { BrowserLocalStorageAdapter } from '@/components/game/infra/storage/browserLocalStorageAdapter';
import { offlineKv } from '@/services/storage/offlineDb';
import { loadMultiLangState } from '../domain/multiLangProgressRepository';
import { PILOT_CONFIG } from '../domain/pilotConfig';
import {
  selectWorlds,
  REGION_ORDER,
  type LanguageWorld,
  type WorldRegion,
} from '../domain/worldRegistry';
import {
  composeDailyMission,
  daySeedFromDate,
  type DailyMission,
} from '../engine/dailyMission';
import { loadLivingProgress, type LivingProgress } from '../domain/livingProgress';
import type { AgeBand, CEFRLevel, TargetLanguage } from '@pequemente/shared/types/languagebee';

export interface RegionGroup {
  readonly region: WorldRegion;
  readonly worlds: readonly LanguageWorld[];
}

export interface LanguageBeeHomeModel {
  readonly language: TargetLanguage;
  readonly cefr: CEFRLevel;
  readonly mission: DailyMission | null;
  /** Playable worlds grouped by region (region order). */
  readonly regions: readonly RegionGroup[];
  readonly comingSoon: readonly LanguageWorld[];
  /** null while the garden loads (IndexedDB read). */
  readonly living: LivingProgress | null;
}

function groupByRegion(worlds: readonly LanguageWorld[]): RegionGroup[] {
  return REGION_ORDER.map(region => ({
    region,
    worlds: worlds.filter(w => w.region === region),
  })).filter(g => g.worlds.length > 0);
}

export function useLanguageBeeHomeModel(
  profileId: string,
  ageBand: AgeBand,
  override?: { language?: TargetLanguage; cefr?: CEFRLevel },
): LanguageBeeHomeModel {
  const storage = useMemo(() => new BrowserLocalStorageAdapter(), []);

  const { language, cefr } = useMemo(() => {
    if (override?.language) {
      return { language: override.language, cefr: override.cefr ?? 'A1' };
    }
    const multi = loadMultiLangState(storage, profileId);
    const lang = (multi?.activeLanguage ?? 'es') as TargetLanguage;
    const level = (multi?.languageProgress[lang]?.currentLevel ?? 'A1') as CEFRLevel;
    return { language: lang, cefr: level };
  }, [storage, profileId, override?.language, override?.cefr]);

  const { mission, regions, comingSoon } = useMemo(() => {
    const selection = selectWorlds(ageBand, cefr, PILOT_CONFIG.worlds);
    return {
      mission: composeDailyMission(
        ageBand,
        cefr,
        daySeedFromDate(new Date()),
        PILOT_CONFIG.worlds,
      ),
      regions: groupByRegion(selection.playable),
      comingSoon: PILOT_CONFIG.showComingSoonWorlds ? selection.comingSoon : [],
    };
  }, [ageBand, cefr]);

  const [living, setLiving] = useState<LivingProgress | null>(null);
  useEffect(() => {
    let alive = true;
    loadLivingProgress(profileId, language, {
      langStorage: storage,
      progressStorage: storage,
      mistakeStorage: offlineKv,
    })
      .then(p => { if (alive) setLiving(p); })
      .catch(() => { if (alive) setLiving(null); });
    return () => { alive = false; };
  }, [profileId, language, storage]);

  return { language, cefr, mission, regions, comingSoon, living };
}
