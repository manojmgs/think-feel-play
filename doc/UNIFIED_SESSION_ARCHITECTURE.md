# Unified Game Session Architecture

**Date:** February 4, 2026  
**Status:** Implemented  
**Purpose:** Centralized session tracking for all games in the platform

---

## Overview

The **UnifiedSessionService** provides a single source of truth for game session data across all games in the platform. This enables:

1. **Parent Dashboard** - Shows activity from ALL games (Hanoi, LanguageBee, ThinkFeel, Sudoku, etc.)
2. **Progress Tracking** - Unified skill progress across game categories
3. **Streak Tracking** - Consistent day streak calculation
4. **Future-Proof** - Easy to add new games with minimal changes

---

## Profile ID Consistency

### The Problem
Different games were using different methods to get the profile ID:
- ThinkFeel used `currentProfile?.id`
- Hanoi used `APP_CONFIG.GUEST_PROFILE_KEY`
- LanguageBee used props

This caused sessions to be saved under different profile IDs, so the parent dashboard couldn't find them.

### The Solution
We created a `getCurrentProfileId(passedProfileId?)` helper that:
1. Uses the passed profileId if valid
2. Falls back to guest profile from `pequemente_guest_profile`
3. Falls back to first local profile from `pequemente_profiles`
4. Falls back to `'default-profile'`

All games now use this helper when saving to unified storage.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        GAME LAYER                               │
├──────────────┬──────────────┬────────────────┬─────────────────┤
│ Tower Hanoi │  LanguageBee │   ThinkFeel    │  Sudoku (etc.)  │
│              │    Games     │                │                  │
└──────┬───────┴──────┬───────┴───────┬────────┴────────┬─────────┘
       │              │               │                 │
       ▼              ▼               ▼                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                  UnifiedSessionService                          │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ • saveSession(input: SaveSessionInput)                    │  │
│  │ • getSessionsForProfile(profileId)                        │  │
│  │ • getRecentSessions(profileId, limit)                     │  │
│  │ • getProfileStats(profileId)                              │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │ Helper Factories:                                         │  │
│  │ • createHanoiSession(profileId, result)                   │  │
│  │ • createLanguageBeeSession(profileId, result)             │  │
│  │ • createThinkFeelSession(profileId, result)               │  │
│  │ • createSudokuSession(profileId, result)                  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Local Storage                               │
│            pequemente_unified_sessions_v1                       │
│     [{ id, profileId, gameId, gameName, score, ... }]          │
└─────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CONSUMER LAYER                               │
├─────────────────────────────────────────────────────────────────┤
│                     Parent Dashboard                            │
│  • Recent Activity Widget                                       │
│  • Game Progress Widget                                         │
│  • Skills Progress Widget                                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## Session Data Model

```typescript
interface UnifiedGameSession {
  id: string;
  profileId: string;
  
  // Game identification
  gameId: string;           // 'tower-hanoi', 'languagebee-flashcard', 'think-feel'
  gameName: string;         // 'Tower of Hanoi', 'Word Match'
  gameCategory: GameCategory; // 'eq' | 'logic' | 'language' | 'creativity'
  
  // Timing
  startedAt: string;        // ISO string
  completedAt: string;      // ISO string
  durationSeconds: number;
  
  // Performance
  score: number;            // 0-100 percentage or raw score
  scoreType: 'percentage' | 'points' | 'moves';
  
  // Skills
  skillsPracticed: SkillCategory[];
  
  // Optional metadata
  difficulty?: 'easy' | 'medium' | 'hard';
  level?: number | string;
  correctAnswers?: number;
  totalQuestions?: number;
  movesUsed?: number;
  optimalMoves?: number;
}
```

---

## Skill Categories

| Category | Skills Tracked | Games Using |
|----------|---------------|-------------|
| **eq** | emotion-awareness, empathy, self-regulation, social-skills | ThinkFeel, Consequences |
| **logic** | pattern-recognition, cause-effect, strategic-thinking, problem-solving, sequencing | Hanoi, Sudoku, Logic Detectives |
| **language** | vocabulary, pronunciation, reading-comprehension, memory, classification | LanguageBee games |
| **creativity** | (future) | (future games) |

---

## How to Add a New Game

### Step 1: Create a Session Factory Function

```typescript
// In UnifiedSessionService.ts

export function createMyNewGameSession(
  profileId: string,
  result: {
    score: number;
    timeSeconds: number;
    difficulty: 'easy' | 'medium' | 'hard';
    // ... game-specific fields
  }
): SaveSessionInput {
  return {
    profileId,
    gameId: 'my-new-game',
    gameName: 'My New Game',
    gameCategory: 'logic', // or 'eq', 'language', etc.
    startedAt: new Date(Date.now() - result.timeSeconds * 1000).toISOString(),
    completedAt: new Date().toISOString(),
    durationSeconds: result.timeSeconds,
    score: result.score,
    scoreType: 'percentage',
    skillsPracticed: ['problem-solving', 'pattern-recognition'],
    difficulty: result.difficulty,
  };
}
```

### Step 2: Call saveSession in Game Completion Handler

```typescript
// In your game component

import { UnifiedSessionService, createMyNewGameSession } from '@/services/game/UnifiedSessionService';

const handleGameComplete = (result: GameResult) => {
  // ... existing game logic
  
  // Save to unified storage for parent dashboard
  try {
    const sessionInput = createMyNewGameSession(profileId, result);
    UnifiedSessionService.saveSession(sessionInput);
    console.log('[MyNewGame] Session saved for parent dashboard');
  } catch (err) {
    console.warn('[MyNewGame] Failed to save session:', err);
  }
};
```

### Step 3: Add Game to Widget Mappings

```typescript
// In ParentDashboardWidgets.tsx

const gameTypeEmoji: Record<string, string> = {
  // ... existing games
  'my-new-game': '🎮',
};

const gameTypeNames: Record<string, string> = {
  // ... existing games
  'my-new-game': 'My New Game',
};
```

That's it! The Parent Dashboard will automatically show the new game's sessions.

---

## Files Changed for This Architecture

| File | Purpose |
|------|---------|
| `src/services/game/UnifiedSessionService.ts` | **NEW** - Central session service |
| `src/components/game/tower-hanoi/TowerHanoiRoute.tsx` | Saves sessions on win |
| `src/components/game/languagebee/LanguageBee.tsx` | Saves sessions on game complete |
| `src/components/game/ThinkFeelGame.tsx` | Saves sessions on review complete |
| `src/components/dashboard/ParentDashboard.tsx` | Reads from UnifiedSessionService |
| `src/components/dashboard/widgets/ParentDashboardWidgets.tsx` | Game name/emoji mappings |

---

## Storage Details

- **Key:** `pequemente_unified_sessions_v1`
- **Format:** JSON array of UnifiedGameSession objects
- **Limit:** Last 500 sessions (auto-trimmed)
- **Persistence:** localStorage (survives refresh, cleared on browser clear)

---

## Future Enhancements

1. **Cloud Sync** - Sync sessions to backend database
2. **Skill Analytics** - Deeper skill progression tracking
3. **Teacher Dashboard** - Same data structure for teacher view
4. **Export** - Allow parents to export child's learning history

---

## Testing

1. Play Tower of Hanoi → Check Parent Dashboard → Should show session
2. Play LanguageBee Word Match → Check Parent Dashboard → Should show session
3. Play Think & Feel → Check Parent Dashboard → Should show session
4. All sessions should have correct emojis and names
