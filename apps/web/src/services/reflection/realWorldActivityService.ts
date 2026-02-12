import type { SkillPillarId } from '@/config/skillTaxonomyRuntime';

export interface RealWorldActivitySuggestion {
  id: string;
  pillar: SkillPillarId;
  subSkillId?: string;
  title: string;
  description: string;
  createdAtIso: string;
  sharedWithParent: boolean;
}

const STORAGE_KEY = 'pequemente_realworld_activity_suggestions_v1';
const SHOWN_TODAY_KEY = 'pequemente_realworld_activity_shown_v1';

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function todayKey(): string {
  // YYYY-MM-DD
  return new Date().toISOString().slice(0, 10);
}

type SuggestionsByProfile = Record<string, RealWorldActivitySuggestion[]>;

type ShownByProfile = Record<string, Record<string, string[]>>; // profileId -> yyyy-mm-dd -> pillars[]

export const RealWorldActivityService = {
  shouldShowToday(profileId: string, pillar: SkillPillarId): boolean {
    const shown = safeParse<ShownByProfile>(localStorage.getItem(SHOWN_TODAY_KEY)) || {};
    const day = todayKey();
    const pillarsShown = shown[profileId]?.[day] || [];
    return !pillarsShown.includes(pillar);
  },

  markShown(profileId: string, pillar: SkillPillarId): void {
    const shown = safeParse<ShownByProfile>(localStorage.getItem(SHOWN_TODAY_KEY)) || {};
    const day = todayKey();

    shown[profileId] = shown[profileId] || {};
    shown[profileId][day] = Array.from(new Set([...(shown[profileId][day] || []), pillar]));

    localStorage.setItem(SHOWN_TODAY_KEY, JSON.stringify(shown));
  },

  saveSuggestion(profileId: string, suggestion: RealWorldActivitySuggestion): void {
    const all = safeParse<SuggestionsByProfile>(localStorage.getItem(STORAGE_KEY)) || {};
    all[profileId] = [suggestion, ...(all[profileId] || [])].slice(0, 50);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },

  getSuggestions(profileId: string): RealWorldActivitySuggestion[] {
    const all = safeParse<SuggestionsByProfile>(localStorage.getItem(STORAGE_KEY)) || {};
    return all[profileId] || [];
  },

  markTried(profileId: string, suggestionId: string): void {
    const all = safeParse<SuggestionsByProfile>(localStorage.getItem(STORAGE_KEY)) || {};
    const list = all[profileId] || [];
    const next = list.map((s) => (s.id === suggestionId ? { ...s, sharedWithParent: true } : s));
    all[profileId] = next;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },
};
