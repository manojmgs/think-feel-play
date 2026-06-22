/**
 * TIME QUEST: The Chrono World — Core Types
 *
 * Parallel track to Clock Master. Same engine, narrative UX shell.
 * Architecture: Parallel Track (MODULE_BIBLE §3 — plug-in architecture)
 *
 * 5 Worlds, each age-gated per PEDAGOGY_REFERENCE §2.1 (Piaget stages).
 * Community Crisis replaces "boss" — child is the expert helping the community.
 */
import type { ClockMasterLevel } from '../../clock-master/types/core';

// ─── WORLD IDS ────────────────────────────────────────────────────────────────

export type WorldId =
  | 'rhythm-garden'       // Ages 3-5  — W1
  | 'clock-town'          // Ages 5-7  — W2
  | 'inventors-workshop'  // Ages 8-10 — W3
  | 'time-nations'        // Ages 11-13 — W4
  | 'chrono-systems-lab'; // Ages 14-17 — W5

export const WORLD_ORDER: WorldId[] = [
  'rhythm-garden',
  'clock-town',
  'inventors-workshop',
  'time-nations',
  'chrono-systems-lab',
];

// ─── IDENTITY RANKS ───────────────────────────────────────────────────────────

/** Ranks earned progressively as worlds are completed. NEVER shown as score. */
export type IdentityRank =
  | 'time-apprentice'    // Starting rank
  | 'rhythm-keeper'      // World 1 complete
  | 'clock-keeper'       // World 2 complete
  | 'time-inventor'      // World 3 complete
  | 'time-ambassador'    // World 4 complete
  | 'time-architect';    // World 5 complete — ultimate

export const RANK_ORDER: IdentityRank[] = [
  'time-apprentice',
  'rhythm-keeper',
  'clock-keeper',
  'time-inventor',
  'time-ambassador',
  'time-architect',
];

export interface IdentityRankInfo {
  id: IdentityRank;
  title: { en: string; hi: string; es: string };
  description: { en: string; hi: string };
  emoji: string;
  worldRequired: WorldId | null; // null = starting rank
}

// ─── CRISIS SCENARIO ──────────────────────────────────────────────────────────

/**
 * Community Crisis — replaces "Boss Challenge".
 * The community NEEDS the child's expertise. Never combat. Never defeat.
 *
 * Designed per Commandment #4 (Enable, Not Punish, Failure) and #1 (No MCQ judgment).
 */
export interface CrisisScenario {
  id: string;
  worldId: WorldId;
  title: { en: string; hi: string; es: string };
  /** The community's problem — child is the expert who can help. */
  narrative: { en: string; hi: string; es: string };
  /** What the child will do (consequence-framing). */
  challenge: { en: string; hi: string; es: string };
  /** Success message — "You helped the community!" framing. */
  successNarrative: { en: string; hi: string; es: string };
  /** Encouraging message if child needs another try — never "wrong". */
  retryNarrative: { en: string; hi: string; es: string };
  /** Clock Master levels that provide the synthesis questions. */
  questionLevels: ClockMasterLevel[];
  /** Minimum questions to answer well to resolve the crisis. */
  resolutionThreshold: number;
  emoji: string;
}

// ─── WORLD DEFINITION ────────────────────────────────────────────────────────

export interface WorldDefinition {
  id: WorldId;
  name: { en: string; hi: string; es: string };
  theme: { en: string; hi: string; es: string };
  narrative: { en: string; hi: string; es: string };
  /** "You are becoming a..." framing per Erikson identity building. */
  identityIntro: { en: string; hi: string; es: string };
  emoji: string;
  color: string;         // Tailwind gradient class
  bgPattern: string;     // Tailwind background class for world card
  minAge: number;
  maxAge: number;
  /** Clock Master level range this world covers. */
  levelMin: ClockMasterLevel;
  levelMax: ClockMasterLevel;
  /** Skills introduced in this world. */
  skills: string[];
  /** Rank earned on world completion. */
  rankEarned: IdentityRank;
  crisis: CrisisScenario;
}

// ─── SESSION STATE ────────────────────────────────────────────────────────────

export type TimeQuestScreen =
  | 'world-map'           // Macro world map — "where am I in the journey?"
  | 'world-entry'         // Narrative intro for selected world
  | 'learning'            // Clock Master engine active (gameplay)
  | 'community-crisis'    // Synthesis challenge — crisis narrative
  | 'world-complete'      // World unlocked, rank upgraded
  | 'rank-reveal';        // Identity rank celebration

export interface TimeQuestSessionState {
  screen: TimeQuestScreen;
  selectedWorldId: WorldId | null;
  /** Crisis attempt count — drives retry narrative vs escalate scaffolding. */
  crisisAttempts: number;
  /** How many crisis questions answered well (qualityRank 0-1). */
  crisisQualityAnswers: number;
}

// ─── WORLD MASTERY ────────────────────────────────────────────────────────────

export type WorldStatus = 'locked' | 'available' | 'in-progress' | 'complete';

export interface WorldMastery {
  worldId: WorldId;
  status: WorldStatus;
  crisisResolvedAt?: number; // timestamp
  /** qualityRank 0-1 average across crisis questions */
  crisisAvgQuality?: number;
}

export interface TimeQuestPersistedState {
  version: number;
  /** Identity rank (derived from worlds completed). */
  identityRank: IdentityRank;
  worlds: Record<WorldId, WorldMastery>;
  /** ISO timestamp of first session. */
  startedAt: string;
  lastPlayedAt: string;
}

export function createInitialTimeQuestState(): TimeQuestPersistedState {
  const now = new Date().toISOString();
  return {
    version: 1,
    identityRank: 'time-apprentice',
    worlds: {
      'rhythm-garden': { worldId: 'rhythm-garden', status: 'available' },
      'clock-town': { worldId: 'clock-town', status: 'locked' },
      'inventors-workshop': { worldId: 'inventors-workshop', status: 'locked' },
      'time-nations': { worldId: 'time-nations', status: 'locked' },
      'chrono-systems-lab': { worldId: 'chrono-systems-lab', status: 'locked' },
    },
    startedAt: now,
    lastPlayedAt: now,
  };
}

