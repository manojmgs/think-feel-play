/**
 * TIME QUEST SHELL — Main Orchestrator
 *
 * Parallel track to Clock Master. Same engine, narrative UX.
 * Architecture: Parallel Track (ARCHITECT.md §23 — SessionEngine pattern)
 *
 * State machine:
 *   world-map
 *     ↓ selectWorld
 *   world-entry
 *     ↓ begin
 *   learning (Clock Master engine, scoped to world's level range)
 *     ↓ sessionComplete (enough questions)
 *   community-crisis (narrative wrapper + synthesis questions)
 *     ↓ crisisResolved
 *   world-complete → rank-reveal
 *     ↓ continue
 *   world-map (next world unlocked)
 *
 * Clock Master integration:
 * - Renders <ClockMaster> with playerAge, levelMin/levelMax constraints
 * - Intercepts onComplete to handle world/crisis progression
 * - Does NOT duplicate any engine logic — pure shell
 */
import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ClockMaster } from '../../clock-master';
import { WorldMapScreen } from './screens/WorldMapScreen';
import { WorldEntryScreen } from './screens/WorldEntryScreen';
import { CommunityCrisisScreen } from './screens/CommunityCrisisScreen';
import { WorldCompleteScreen } from './screens/WorldCompleteScreen';
import type { WorldId, TimeQuestSessionState, TimeQuestPersistedState } from '../types/core';
import { createInitialTimeQuestState } from '../types/core';
import { WORLD_ORDER } from '../types/core';
import {
  computeWorldStatus,
  startWorld,
  completeWorld,
  getDefaultWorldForAge,
  type WorldWithStatus,
} from '../engine/worldGating';
import { deriveIdentityRank, getRankInfo } from '../engine/identityEngine';
import { WORLD_DEFINITIONS, getAllWorlds } from '../worlds/worldDefinitions';
import type { GameModuleProps } from '@/components/game/_platform/registry/ModuleManifest';

// ─── STORAGE KEY ──────────────────────────────────────────────────────────────

const STORAGE_KEY = 'tq_persisted_v1';

function loadState(): TimeQuestPersistedState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TimeQuestPersistedState) : createInitialTimeQuestState();
  } catch {
    return createInitialTimeQuestState();
  }
}

function saveState(state: TimeQuestPersistedState): void {
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* quota */ }
}

// ─── CRISIS THRESHOLD ────────────────────────────────────────────────────────

/** Number of Clock Master session completions before crisis triggers. */
const LEARNING_SESSIONS_BEFORE_CRISIS = 2;

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export default function TimeQuestShell({ playerName, playerAge = 8, onQuit, onComplete }: GameModuleProps) {
  const { language } = useLanguage();
  const lang = typeof language === 'string' ? language : 'en';

  const [persisted, setPersisted] = useState<TimeQuestPersistedState>(loadState);
  const [session, setSession] = useState<TimeQuestSessionState>({
    screen: 'world-map',
    selectedWorldId: null,
    crisisAttempts: 0,
    crisisQualityAnswers: 0,
  });
  /** How many learning sessions completed for current world (gates crisis). */
  const [learningSessionCount, setLearningSessionCount] = useState(0);
  const [crisisResolved, setCrisisResolved] = useState(false);

  // ── DERIVED STATE ──────────────────────────────────────────────────────────

  const currentWorldId = session.selectedWorldId;
  const currentWorldDef = currentWorldId ? WORLD_DEFINITIONS[currentWorldId] : null;
  const identityRank = deriveIdentityRank(persisted);

  const worldsForMap: WorldWithStatus[] = getAllWorlds().map((world) => ({
    world,
    status: computeWorldStatus(world.id, playerAge, persisted),
  }));

  // ── HANDLERS ──────────────────────────────────────────────────────────────

  const handleSelectWorld = useCallback((worldId: string) => {
    const id = worldId as WorldId;
    const updated = startWorld(id, persisted);
    saveState(updated);
    setPersisted(updated);
    setLearningSessionCount(0);
    setCrisisResolved(false);
    setSession((s) => ({ ...s, screen: 'world-entry', selectedWorldId: id, crisisAttempts: 0, crisisQualityAnswers: 0 }));
  }, [persisted]);

  const handleBeginWorld = useCallback(() => {
    setSession((s) => ({ ...s, screen: 'learning' }));
  }, []);

  /** Clock Master calls onComplete when a session finishes. */
  const handleLearningSessionComplete = useCallback((_score: number) => {
    const count = learningSessionCount + 1;
    setLearningSessionCount(count);
    if (count >= LEARNING_SESSIONS_BEFORE_CRISIS) {
      // Enough learning — trigger Community Crisis
      setSession((s) => ({ ...s, screen: 'community-crisis' }));
    }
    // Otherwise loop back to learning (same world, more practice)
  }, [learningSessionCount]);

  const handleCrisisBeginAttempt = useCallback(() => {
    // Clock Master engine handles the questions — shell just tracks attempts
    setSession((s) => ({ ...s, crisisAttempts: s.crisisAttempts + 1 }));
    setSession((s) => ({ ...s, screen: 'learning' }));
  }, []);

  const handleCrisisResolved = useCallback(() => {
    if (!currentWorldId || !currentWorldDef) return;
    const avgQuality = session.crisisQualityAnswers / Math.max(1, currentWorldDef.crisis.resolutionThreshold);
    const updated = completeWorld(currentWorldId, avgQuality, persisted);
    saveState(updated);
    setPersisted(updated);
    setSession((s) => ({ ...s, screen: 'world-complete' }));
  }, [currentWorldId, currentWorldDef, session.crisisQualityAnswers, persisted]);

  const handleWorldCompleteNext = useCallback(() => {
    if (!currentWorldId) return;
    const idx = WORLD_ORDER.indexOf(currentWorldId);
    const nextWorldId = idx < WORLD_ORDER.length - 1 ? WORLD_ORDER[idx + 1] : null;
    if (nextWorldId && computeWorldStatus(nextWorldId, playerAge, persisted) !== 'locked') {
      handleSelectWorld(nextWorldId);
    } else {
      setSession((s) => ({ ...s, screen: 'world-map', selectedWorldId: null }));
    }
  }, [currentWorldId, playerAge, persisted, handleSelectWorld]);

  // ── RENDER ────────────────────────────────────────────────────────────────

  if (session.screen === 'world-map') {
    return (
      <WorldMapScreen
        playerName={playerName}
        playerAge={playerAge}
        identityRank={identityRank}
        worlds={worldsForMap}
        language={lang}
        onSelectWorld={handleSelectWorld}
      />
    );
  }

  if (session.screen === 'world-entry' && currentWorldDef) {
    return (
      <WorldEntryScreen
        world={currentWorldDef}
        playerName={playerName}
        playerAge={playerAge}
        language={lang}
        onBegin={handleBeginWorld}
        onBack={() => setSession((s) => ({ ...s, screen: 'world-map', selectedWorldId: null }))}
      />
    );
  }

  if (session.screen === 'learning' && currentWorldDef) {
    // Delegate all gameplay to Clock Master engine.
    // Scoped to world's level range via playerAge — the level gating in
    // Clock Master's levelAgeGating.ts ensures only appropriate levels show.
    return (
      <ClockMaster
        playerName={playerName}
        playerAge={playerAge}
        onQuit={() => setSession((s) => ({ ...s, screen: 'world-map', selectedWorldId: null }))}
        onComplete={handleLearningSessionComplete}
      />
    );
  }

  if (session.screen === 'community-crisis' && currentWorldDef) {
    return (
      <CommunityCrisisScreen
        world={currentWorldDef}
        crisis={currentWorldDef.crisis}
        playerAge={playerAge}
        language={lang}
        onBeginAttempt={handleCrisisBeginAttempt}
        onCrisisResolved={handleCrisisResolved}
        crisisResolved={crisisResolved}
        qualityAnswers={session.crisisQualityAnswers}
        attemptCount={session.crisisAttempts}
      />
    );
  }

  if (session.screen === 'world-complete' && currentWorldDef) {
    const rankInfo = getRankInfo(currentWorldDef.rankEarned);
    const currentIdx = WORLD_ORDER.indexOf(currentWorldId!);
    const hasNextWorld = currentIdx < WORLD_ORDER.length - 1;
    return (
      <WorldCompleteScreen
        world={currentWorldDef}
        rankEarned={rankInfo}
        playerName={playerName}
        playerAge={playerAge}
        language={lang}
        hasNextWorld={hasNextWorld}
        onContinue={handleWorldCompleteNext}
      />
    );
  }

  // Fallback — shouldn't reach here
  return (
    <WorldMapScreen
      playerName={playerName}
      playerAge={playerAge}
      identityRank={identityRank}
      worlds={worldsForMap}
      language={lang}
      onSelectWorld={handleSelectWorld}
    />
  );
}

