// =============================================================================
// UNIFIED GAME SESSION SERVICE
// =============================================================================
//
// Architecture: Central session storage for all games in the platform.
//
// Why this exists:
// - Parent Dashboard needs to show activity from ALL games
// - Each game (ThinkFeel, Hanoi, LanguageBee, Sudoku, etc.) has its own format
// - This service normalizes sessions to a common format
// - Games can register sessions via a simple API
// - Parent Dashboard reads from one unified source
//
// Usage:
// 1. In any game's completion handler, call:
//    UnifiedSessionService.saveSession({...})
//
// 2. In Parent Dashboard, call:
//    UnifiedSessionService.getSessionsForProfile(profileId)
//
// =============================================================================

import { BrowserLocalStorageAdapter } from '@/components/game/infra/storage/browserLocalStorageAdapter';
import { GameSkillRegistry } from '@/services/skills/GameSkillRegistry';

// Storage key for unified sessions
const UNIFIED_SESSIONS_KEY = 'pequemente_unified_sessions_v1';

// =============================================================================
// PROFILE ID RESOLUTION
// =============================================================================

/**
 * Get the current profile ID consistently across all games.
 * Checks multiple sources in order of priority:
 * 1. Passed profileId (from props)
 * 2. Guest profile from localStorage
 * 3. Local profiles from repository
 * 4. Fallback to 'default-profile'
 */
export function getCurrentProfileId(passedProfileId?: string): string {
  // 1. If valid profileId passed (and not auth UUID), use it
  if (passedProfileId && passedProfileId !== 'guest' && passedProfileId !== 'undefined') {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(passedProfileId);
    if (!isUuid) {
      return String(passedProfileId);
    }
  }

  // 2. Try canonical current profile ID from localStorage (New Contract)
  try {
    const currentId = localStorage.getItem('pequemente_current_profile_id');
    if (currentId && currentId !== 'undefined' && currentId !== 'null') {
      return currentId;
    }
  } catch {
    /* ignore */
  }

  // 3. Try guest profile
  try {
    const guestJson = localStorage.getItem('pequemente_guest_profile');
    if (guestJson) {
      const guest = JSON.parse(guestJson);
      if (guest?.id) return String(guest.id);
    }
  } catch {
    /* ignore */
  }

  // Try thinkfeel_profiles (main profile storage)
  try {
    const profilesJson = localStorage.getItem('thinkfeel_profiles');
    if (profilesJson) {
      const profiles = JSON.parse(profilesJson);
      if (Array.isArray(profiles) && profiles.length > 0 && profiles[0].id) {
        return String(profiles[0].id);
      }
    }
  } catch {
    /* ignore */
  }

  // Try pequemente_profiles (fallback)
  try {
    const profilesJson = localStorage.getItem('pequemente_profiles');
    if (profilesJson) {
      const profiles = JSON.parse(profilesJson);
      if (Array.isArray(profiles) && profiles.length > 0 && profiles[0].id) {
        return String(profiles[0].id);
      }
    }
  } catch {
    /* ignore */
  }

  // Fallback
  return 'default-profile';
}

// =============================================================================
// TYPES
// =============================================================================

/**
 * Game categories for grouping and filtering
 */
export type GameCategory =
  | 'eq'           // Emotional Intelligence (ThinkFeel, Consequences)
  | 'logic'        // Logical Reasoning (Hanoi, Sudoku, LogicDetectives)
  | 'language'     // Language Skills (LanguageBee games)
  | 'creativity'   // Creative games
  | 'physical'     // Physical/movement games (Yoga)
  | 'life-skills'; // Life skills (Good Habits, Money, etc.)

/**
 * Skill categories that can be tracked
 */
export type SkillCategory =
  | 'emotion-awareness'
  | 'empathy'
  | 'self-regulation'
  | 'social-skills'
  | 'pattern-recognition'
  | 'cause-effect'
  | 'strategic-thinking'
  | 'problem-solving'
  | 'classification'
  | 'vocabulary'
  | 'pronunciation'
  | 'reading-comprehension'
  | 'memory'
  | 'spatial-reasoning'
  | 'sequencing';

// ── EQ-specific rich session data ──────────────────────────────────────────

/** One answered question's quality signal — used by parent report. */
export interface EQAnswerRecord {
  readonly questionId: string;
  readonly subSkillId: string;
  /** Human-readable sub-skill label (e.g. "Empathy") */
  readonly subSkillLabel: string;
  /** qualityRank 0=optimal, 1=good, 2=suboptimal, 3=risky */
  readonly qualityRank: 0 | 1 | 2 | 3;
  /** Text of the chosen action in the session's UI language */
  readonly chosenActionText: string;
  /** Reflection gate was shown for this answer */
  readonly reflectionFired: boolean;
  /** If gate fired: which exit did the child choose? */
  readonly reflectionExit?: 'retry' | 'micro' | 'course';
}

/**
 * Rich EQ session detail — persisted in `metadata.eqDetail`.
 * Drives the parent "wow moment" report.
 */
export interface EQSessionDetail {
  /** Ordered list of answers given during the session. */
  readonly answers: EQAnswerRecord[];
  /** Canonical sub-skill IDs where child made at least one optimal/good choice. */
  readonly skillsLearnedIds: string[];
  /** Human-readable labels matching skillsLearnedIds. */
  readonly skillsLearnedLabels: string[];
  /** Count by quality tier. */
  readonly qualityBreakdown: {
    optimal: number;   // rank 0
    good: number;      // rank 1
    suboptimal: number; // rank 2
    risky: number;     // rank 3
  };
  /** Reflection gate events that fired. */
  readonly reflectionMoments: Array<{
    readonly subSkillLabel: string;
    readonly subSkillId: string;
    readonly chosenActionText: string;
    readonly exitChosen: 'retry' | 'micro' | 'course';
  }>;
  /** Age band the session was played in. */
  readonly ageBand: string;
  /** 0–100 overall quality score (% of optimal+good out of total). */
  readonly overallQualityScore: number;
}

/**
 * Normalized session format for all games
 */
export interface UnifiedGameSession {
  id: string;
  profileId: string;

  // Game identification
  gameId: string;           // e.g., 'tower-hanoi', 'languagebee-flashcard', 'think-feel'
  gameName: string;         // Human readable: 'Tower of Hanoi', 'Word Match'
  gameCategory: GameCategory;

  // Timing
  startedAt: string;        // ISO string
  completedAt: string;      // ISO string
  durationSeconds: number;

  // Performance
  score: number;            // Normalized 0-100 (percentage) or raw score
  scoreType: 'percentage' | 'points' | 'moves';

  // Optional: Question-based games
  correctAnswers?: number;
  totalQuestions?: number;

  // Optional: Puzzle games
  movesUsed?: number;
  optimalMoves?: number;

  // Skills practiced (legacy categories)
  skillsPracticed: SkillCategory[];

  // Canonical skill taxonomy ids (game -> primary/secondary skills), used for dashboards.
  // Always safe to be empty.
  subSkillIdsPracticed?: string[];

  // Optional: Difficulty/level info
  difficulty?: 'easy' | 'medium' | 'hard';
  level?: number | string;

  // Additional metadata (game-specific)
  metadata?: Record<string, unknown>;
}

/**
 * Input for saving a session (before ID generation)
 */
export type SaveSessionInput = Omit<UnifiedGameSession, 'id'> & {
  /** Optional override from callers; if omitted, we'll derive from canonical game mapping. */
  subSkillIdsPracticed?: string[];
};

/**
 * Summary stats for a profile
 */
export interface ProfileSessionStats {
  totalSessions: number;
  totalTimeMinutes: number;
  gamesPlayed: string[];
  skillsProgress: Record<SkillCategory, { sessions: number; avgScore: number }>;
  streakDays: number;
  lastPlayedAt: string | null;
}

// =============================================================================
// STORAGE HELPERS
// =============================================================================

function getStorage(): BrowserLocalStorageAdapter {
  return new BrowserLocalStorageAdapter();
}

function loadAllSessions(): UnifiedGameSession[] {
  const storage = getStorage();
  const raw = storage.getItem(UNIFIED_SESSIONS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as UnifiedGameSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllSessions(sessions: UnifiedGameSession[]): void {
  const storage = getStorage();
  // Keep only last 500 sessions to prevent storage bloat
  const trimmed = sessions.slice(-500);
  storage.setItem(UNIFIED_SESSIONS_KEY, JSON.stringify(trimmed));
}

// =============================================================================
// MAIN SERVICE
// =============================================================================

export const UnifiedSessionService = {
  /**
   * Save a game session from any game
   */
  saveSession(input: SaveSessionInput): UnifiedGameSession {
    const normalizedGameId = GameSkillRegistry.normalizeGameId(input.gameId);
    const mapping = GameSkillRegistry.getSubSkillMapping(normalizedGameId);

    const session: UnifiedGameSession = {
      ...input,
      gameId: normalizedGameId,
      subSkillIdsPracticed: Array.isArray(input.subSkillIdsPracticed)
        ? input.subSkillIdsPracticed
        : mapping.allSubSkillIds,
      id: `${normalizedGameId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    const existing = loadAllSessions();
    const updated = [...existing, session];
    saveAllSessions(updated);

    console.log('[UnifiedSessionService] Saved session:', session.gameId, session.gameName);

    return session;
  },

  /**
   * Mark a session as reflected-upon (metacognition completed).
   * Powers the parent-dashboard "🧠 Reflected" indicator. Best-effort: a missing
   * session id is a no-op (reflection must never break the session flow).
   */
  markSessionReflected(sessionId: string, engaged: boolean): UnifiedGameSession | null {
    const all = loadAllSessions();
    const idx = all.findIndex(s => s.id === sessionId);
    if (idx === -1) return null;

    const target = all[idx];
    const updated: UnifiedGameSession = {
      ...target,
      metadata: { ...(target.metadata ?? {}), reflected: true, reflectionEngaged: engaged },
    };
    all[idx] = updated;
    saveAllSessions(all);
    return updated;
  },

  /**
   * Get all sessions for a profile
   */
  getSessionsForProfile(profileId: string): UnifiedGameSession[] {
    const all = loadAllSessions();
    return all
      .filter(s => s.profileId === profileId)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  },

  /**
   * Get recent sessions for a profile (for parent dashboard)
   */
  getRecentSessions(profileId: string, limit: number = 10): UnifiedGameSession[] {
    return this.getSessionsForProfile(profileId).slice(0, limit);
  },

  /**
   * Get sessions by game category
   */
  getSessionsByCategory(profileId: string, category: GameCategory): UnifiedGameSession[] {
    return this.getSessionsForProfile(profileId).filter(s => s.gameCategory === category);
  },

  /**
   * Get summary stats for a profile
   */
  getProfileStats(profileId: string): ProfileSessionStats {
    const sessions = this.getSessionsForProfile(profileId);

    if (sessions.length === 0) {
      return {
        totalSessions: 0,
        totalTimeMinutes: 0,
        gamesPlayed: [] as string[],
        skillsProgress: {} as Record<SkillCategory, { sessions: number; avgScore: number }>,
        streakDays: 0,
        lastPlayedAt: null,
      };
    }

    // Calculate total time
    const totalTimeMinutes = Math.round(
      sessions.reduce((sum, s) => sum + s.durationSeconds, 0) / 60
    );

    // Unique games played
    const gamesPlayed: string[] = Array.from(new Set(sessions.map(s => s.gameId)));

    // Skills progress
    const skillsProgress: Record<string, { sessions: number; totalScore: number }> = {};
    sessions.forEach(s => {
      s.skillsPracticed.forEach(skill => {
        if (!skillsProgress[skill]) {
          skillsProgress[skill] = { sessions: 0, totalScore: 0 };
        }
        skillsProgress[skill].sessions++;
        skillsProgress[skill].totalScore += s.score;
      });
    });

    const skillsProgressFinal: Record<SkillCategory, { sessions: number; avgScore: number }> = {} as Record<SkillCategory, { sessions: number; avgScore: number }>;
    Object.entries(skillsProgress).forEach(([skill, data]) => {
      skillsProgressFinal[skill as SkillCategory] = {
        sessions: data.sessions,
        avgScore: Math.round(data.totalScore / data.sessions)
      };
    });

    // Calculate streak
    const streakDays = calculateStreak(sessions);

    const result: ProfileSessionStats = {
      totalSessions: sessions.length,
      totalTimeMinutes,
      gamesPlayed,
      skillsProgress: skillsProgressFinal,
      streakDays,
      lastPlayedAt: sessions[0]?.completedAt || null,
    };

    return result;
  },

  /**
   * Clear all sessions (for testing/reset)
   */
  clearAll(): void {
    const storage = getStorage();
    storage.removeItem(UNIFIED_SESSIONS_KEY);
  },

  /**
   * Debug: Get all sessions regardless of profileId
   */
  debugGetAllSessions(): UnifiedGameSession[] {
    return loadAllSessions();
  },

  /**
   * Debug: Log all sessions to console
   */
  debugLogAllSessions(): void {
    const sessions = loadAllSessions();
    console.log('[UnifiedSessionService] All stored sessions:', sessions.length);
    sessions.forEach(s => {
      console.log(`  - ${s.gameId} | profileId: ${s.profileId} | score: ${s.score}% | ${s.completedAt}`);
    });
  },

  /**
   * Migration: Map local profile IDs to server IDs after sync
   * Ensures all sessions reference the canonical server profile ID
   */
  migrateProfileIdsToServerIds(localProfiles: { id: string; serverId?: string }[]): void {
    const sessions = loadAllSessions();
    let changed = false;
    const idMap = new Map<string, string>();
    localProfiles.forEach(p => {
      if (p.serverId && p.id !== p.serverId) {
        idMap.set(p.id, p.serverId);
      }
    });
    if (idMap.size === 0) return;
    const migrated = sessions.map(s => {
      if (idMap.has(s.profileId)) {
        changed = true;
        const newProfileId = idMap.get(s.profileId)!;
        console.info(`[UnifiedSessionService] Migrating session profileId ${s.profileId} → ${newProfileId}`);
        return { ...s, profileId: newProfileId };
      }
      return s;
    });
    if (changed) {
      saveAllSessions(migrated);
      console.info('[UnifiedSessionService] Profile ID migration complete.');
    }
  },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function calculateStreak(sessions: UnifiedGameSession[]): number {
  if (sessions.length === 0) return 0;

  const today = new Date().toISOString().split('T')[0];
  const uniqueDays = [...new Set(sessions.map(s => s.completedAt.split('T')[0]))].sort().reverse();

  if (uniqueDays.length === 0) return 0;

  // Check if today or yesterday is the most recent
  const mostRecent = uniqueDays[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  if (mostRecent !== today && mostRecent !== yesterday) {
    return 0; // Streak broken
  }

  // Count consecutive days
  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const current = new Date(uniqueDays[i - 1]);
    const previous = new Date(uniqueDays[i]);
    const diffDays = (current.getTime() - previous.getTime()) / 86400000;

    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

// =============================================================================
// GAME-SPECIFIC HELPER FACTORIES
// =============================================================================

/**
 * Create a session input for Tower of Hanoi
 */
export function createHanoiSession(
  profileId: string,
  result: {
    disks: number;
    moves: number;
    optimal: number;
    timeMs: number;
    tier: string;
  }
): SaveSessionInput {
  const efficiency = Math.max(0, Math.round((result.optimal / result.moves) * 100));

  return {
    profileId,
    gameId: 'tower-hanoi',
    gameName: 'Tower of Hanoi',
    gameCategory: 'logic',
    startedAt: new Date(Date.now() - result.timeMs).toISOString(),
    completedAt: new Date().toISOString(),
    durationSeconds: Math.round(result.timeMs / 1000),
    score: efficiency,
    scoreType: 'percentage',
    movesUsed: result.moves,
    optimalMoves: result.optimal,
    skillsPracticed: ['strategic-thinking', 'problem-solving', 'sequencing'],
    difficulty: result.tier === 'baby' ? 'easy' : result.tier === 'kid' ? 'medium' : 'hard',
    level: result.disks,
    metadata: { tier: result.tier },
  };
}

/**
 * Create a session input for LanguageBee games
 */
export function createLanguageBeeSession(
  profileId: string,
  result: {
    gameType: string;
    gameName: string;
    totalQuestions: number;
    correctAnswers: number;
    accuracyPercent: number;
    totalTimeSpent: number;
    /** Target language being LEARNED this session (e.g. 'es'). */
    language?: string;
    /** Support language used for prompts and help during this session. */
    supportLanguage?: string;
    /** CEFR level played this session (e.g. 'A1'). */
    cefrLevel?: string;
    /** Practice route: adaptive current level, focused same-level isolation, or review below current level. */
    practiceMode?: 'adaptive' | 'focused-practice' | 'review';
    /** Explicit CEFR level practised this session; defaults to cefrLevel. */
    practicedCefrLevel?: string;
    /** Child's adaptive/current CEFR before this session; defaults to cefrLevel. */
    adaptiveCefrLevel?: string;
    /** True if the child levelled up at the end of this session. */
    leveledUp?: boolean;
    /** True if the child was gently stepped down a level (shame-free; do not surface as failure). */
    leveledDown?: boolean;
    /** Resulting CEFR level after any up/down step (defaults to cefrLevel). */
    newCefrLevel?: string;
    /** Words that should be gently revisited, resolved from qualityRank >= 2. */
    reviewWords?: readonly { readonly wordId: string; readonly word: string; readonly definition: string }[];
    /** Canonical brain skill trained (e.g. 'grammar', 'recognition'); drives the dashboard practice-area badge. */
    brainSkill?: string;
  }
): SaveSessionInput {
  const skillMap: Record<string, SkillCategory[]> = {
    'flashcard': ['classification', 'vocabulary'],
    'meaning-to-word': ['memory', 'vocabulary'],
    'sentence-to-word': ['reading-comprehension', 'vocabulary'],
    'sentence-builder': ['reading-comprehension', 'classification'],
    'pronunciation': ['pronunciation', 'vocabulary'],
    'emotion-matching': ['emotion-awareness', 'vocabulary'],
  };

  // Parent-dashboard metadata: lets the dashboard show WHAT language + level the
  // child practised and whether they progressed. Designed to be time-period
  // agnostic — each session is self-describing so future week/month/year rollups
  // can aggregate without schema changes.
  const languageMeta = result.language
    ? {
        language: result.language,
      supportLanguage: result.supportLanguage ?? null,
        cefrLevel: result.cefrLevel ?? null,
        practiceMode: result.practiceMode ?? 'adaptive',
        practicedCefrLevel: result.practicedCefrLevel ?? result.cefrLevel ?? null,
        adaptiveCefrLevel: result.adaptiveCefrLevel ?? result.cefrLevel ?? null,
        newCefrLevel: result.newCefrLevel ?? result.cefrLevel ?? null,
        reviewWords: result.reviewWords ?? [],
        leveledUp: result.leveledUp ?? false,
        leveledDown: result.leveledDown ?? false,
        brainSkill: result.brainSkill ?? null,
      }
    : undefined;

  return {
    profileId,
    gameId: `languagebee-${result.gameType}`,
    gameName: result.gameName,
    gameCategory: 'language',
    startedAt: new Date(Date.now() - result.totalTimeSpent * 1000).toISOString(),
    completedAt: new Date().toISOString(),
    durationSeconds: result.totalTimeSpent,
    score: result.accuracyPercent,
    scoreType: 'percentage',
    correctAnswers: result.correctAnswers,
    totalQuestions: result.totalQuestions,
    skillsPracticed: skillMap[result.gameType] || ['vocabulary'],
    difficulty: 'easy',
    // CEFR level is the meaningful "level" for language games.
    level: result.newCefrLevel ?? result.cefrLevel,
    ...(languageMeta ? { metadata: { language: languageMeta } } : {}),
  };
}

/**
 * Create a session input for ThinkFeel games
 */
export function createThinkFeelSession(
  profileId: string,
  result: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    difficulty: 'easy' | 'medium' | 'hard';
    skills: Record<string, number>;
    durationSeconds?: number;
    /** Rich per-question data for parent reporting. Optional — omit for legacy callers. */
    eqDetail?: EQSessionDetail;
  }
): SaveSessionInput {
  const accuracy = result.totalQuestions > 0
    ? Math.round((result.correctAnswers / result.totalQuestions) * 100)
    : 0;

  const skillsMap: Record<string, SkillCategory> = {
    'emotion': 'emotion-awareness',
    'empathy': 'empathy',
    'logic': 'cause-effect',
    'problem-solving': 'problem-solving',
  };

  const skillsPracticed = Object.keys(result.skills)
    .filter(k => result.skills[k] > 0)
    .map(k => skillsMap[k] || 'emotion-awareness') as SkillCategory[];

  // Derive canonical sub-skill IDs from rich detail when available
  const subSkillIdsPracticed = result.eqDetail?.skillsLearnedIds.length
    ? result.eqDetail.skillsLearnedIds
    : undefined;

  return {
    profileId,
    gameId: 'think-feel',
    gameName: 'Think & Feel',
    gameCategory: 'eq',
    startedAt: new Date(Date.now() - (result.durationSeconds || 300) * 1000).toISOString(),
    completedAt: new Date().toISOString(),
    durationSeconds: result.durationSeconds || 300,
    score: accuracy,
    scoreType: 'percentage',
    correctAnswers: result.correctAnswers,
    totalQuestions: result.totalQuestions,
    skillsPracticed: skillsPracticed.length > 0 ? skillsPracticed : ['emotion-awareness'],
    subSkillIdsPracticed,
    difficulty: result.difficulty,
    metadata: {
      rawScore: result.score,
      ...(result.eqDetail ? { eqDetail: result.eqDetail } : {}),
    },
  };
}

/**
 * Create a session input for Sudoku
 */
export function createSudokuSession(
  profileId: string,
  result: {
    score: number;
    correctCells: number;
    totalCells: number;
    timeSeconds: number;
    difficulty: 'easy' | 'medium' | 'hard';
  }
): SaveSessionInput {
  const accuracy = Math.round((result.correctCells / result.totalCells) * 100);

  return {
    profileId,
    gameId: 'sudoku',
    gameName: 'Sudoku',
    gameCategory: 'logic',
    startedAt: new Date(Date.now() - result.timeSeconds * 1000).toISOString(),
    completedAt: new Date().toISOString(),
    durationSeconds: result.timeSeconds,
    score: accuracy,
    scoreType: 'percentage',
    correctAnswers: result.correctCells,
    totalQuestions: result.totalCells,
    skillsPracticed: ['pattern-recognition', 'problem-solving'],
    difficulty: result.difficulty,
  };
}
