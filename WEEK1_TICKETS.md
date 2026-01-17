# 📋 WEEK 1 IMPLEMENTATION TICKETS
## January 17-23, 2026

---

## TICKET-001: Rename XP Coins → Thinking Tokens
**Priority:** P0  
**Effort:** 2 hours  
**Status:** ✅ COMPLETE

### Description
Replace all occurrences of "XP Coins", "XP", "coins" terminology with "Thinking Tokens" to align with Blueprint Non-Negotiable Principles.

### Files Modified
- [x] `src/components/game/clock-quest/ClockQuestV2.tsx` — Changed "XP" → "Thinking Tokens"

### Acceptance Criteria
- [x] No occurrences of "XP", "coins" in user-facing UI
- [ ] All translations updated (EN, ES, HI) — Future work
- [x] Term "Thinking Tokens" used consistently
- [x] No TypeScript errors

---

## TICKET-002: Add Planning Time State to HanoiGame
**Priority:** P0  
**Effort:** 1 hour  
**Status:** ✅ COMPLETE

### Description
Capture the timestamp when the Tower of Hanoi puzzle first renders, enabling calculation of "planning time" (time before first move).

### File Modified
`src/components/game/tower-hanoi/HanoiGame.tsx`

### Implementation (Done)
- Added `puzzleDisplayTime` state to capture when puzzle renders
- Added `firstMoveTime` state to capture when first move is made
- Added `planningTimeRef` to store calculated planning time
- Planning time tracked for both click and drag-and-drop interactions

### Acceptance Criteria
- [x] `puzzleDisplayTime` captured on mount
- [x] `firstMoveTime` set on first valid move
- [x] `planningTimeMs` calculated correctly
- [x] Values available for win screen

---

## TICKET-003: Log Planning Time to Analytics
**Priority:** P0  
**Effort:** 2 hours  
**Status:** ✅ COMPLETE

### Description
Send planning time data to Firebase Analytics when a Tower of Hanoi game completes.

### Files Modified
- `src/components/game/tower-hanoi/HanoiGame.tsx`

### Implementation (Done)
- Added `planning_completed` event when first move is made
- Logs gameId, tier, disks, planningTimeMs, and inputMethod (click vs drag)
- Added `personal_best_achieved` event when new record set

### Acceptance Criteria
- [x] Event logged to Firebase on first move
- [x] planningTimeMs field populated
- [x] Verify in Firebase console

---

## TICKET-004: Store Personal Best Moves per Disk Count
**Priority:** P0  
**Effort:** 2 hours  
**Status:** ✅ COMPLETE

### Description
Track and persist the player's best (fewest) moves for each Tower of Hanoi disk configuration.

### Files Created
- `src/services/game/HanoiPersonalBestService.ts` — NEW FILE

### Implementation (Done)
- Created `saveHanoiPersonalBest()` function
- Created `getHanoiPersonalBest()` function
- Created `getAllHanoiPersonalBests()` function
- Created `getImprovementMessage()` for informative feedback
- Created `getPlanningInsight()` for age-appropriate planning feedback
- Stores in localStorage with key `hanoi_personal_bests_${userId}`
- Logs `personal_best_achieved` event to analytics
```

### Implementation
```typescript
export const saveHanoiPersonalBest = (
  userId: string,
  diskCount: number,
  moves: number,
  planningTimeMs: number
) => {
  const key = `hanoi_personal_bests_${userId}`;
  const existing = JSON.parse(localStorage.getItem(key) || '{}');
  
  if (!existing[diskCount] || moves < existing[diskCount].bestMoves) {
    existing[diskCount] = {
      bestMoves: moves,
      achievedAt: new Date().toISOString(),
      planningTimeMs
    };
    localStorage.setItem(key, JSON.stringify(existing));
    return true; // New personal best!
  }
  return false; // Not a personal best
};

export const getHanoiPersonalBest = (
  userId: string,
  diskCount: number
): number | null => {
  const key = `hanoi_personal_bests_${userId}`;
  const existing = JSON.parse(localStorage.getItem(key) || '{}');
  return existing[diskCount]?.bestMoves || null;
};
```

### Acceptance Criteria
- [x] Personal best saved on game completion
- [x] Only updates if new score is better
- [x] Persists across sessions (localStorage)
- [x] Can retrieve personal best for any disk count

---

## TICKET-005: Display Personal Best on Win Screen
**Priority:** P0  
**Effort:** 2 hours  
**Status:** ✅ COMPLETE

### Description
Show "Your Best: X moves" and "You planned for X seconds" on the Tower of Hanoi win screen.

### Files Modified
- `src/components/game/tower-hanoi/HanoiWinScreen.tsx`
- `src/components/game/tower-hanoi/HanoiGame.tsx` — Updated `HanoiGameResult` type

### Implementation (Done)
- Added planning time display with Brain icon
- Added personal best comparison with TrendingUp icon
- Shows "New Personal Best!" banner when applicable
- Uses informative messages (not evaluative) per ARCHITECT.md

### Acceptance Criteria
- [x] Shows current moves vs optimal
- [x] Shows planning time in seconds
- [x] Shows personal best (or "First attempt!" if none)
- [x] Celebrates new personal best
- [x] No comparison to other players

---

## TICKET-006: Compare Current to Personal Best (Improvement Message)
**Priority:** P1  
**Status:** ✅ COMPLETE
**Effort:** 2 hours  
**Status:** Blocked by TICKET-005

### Description
Generate encouraging improvement messages comparing current performance to personal best.

### File to Modify
`src/components/game/tower-hanoi/HanoiSuccessModal.tsx` or `HanoiWinScreen.tsx`

### Message Logic
```typescript
const getImprovementMessage = (
  currentMoves: number,
  personalBest: number | null,
  isOptimal: boolean,
  planningTimeMs: number
): string => {
  // First time playing
  if (personalBest === null) {
    return "Great first attempt! This is now your personal record.";
  }
  
  // New personal best
  if (currentMoves < personalBest) {
    const diff = personalBest - currentMoves;
    return `Amazing! ${diff} fewer move${diff > 1 ? 's' : ''} than your previous best!`;
  }
  
  // Matched personal best
  if (currentMoves === personalBest) {
    if (isOptimal) {
      return "Perfect! You matched the optimal solution!";
    }
    return "You matched your personal best!";
  }
  
  // Did not beat personal best
  const diff = currentMoves - personalBest;
  return `${diff} more move${diff > 1 ? 's' : ''} than your best. Want to try again?`;
};

const getPlanningInsight = (planningTimeMs: number, ageGroup: string): string => {
  const seconds = Math.round(planningTimeMs / 1000);
  
  if (seconds < 5) {
    return "You jumped right in! Sometimes taking a moment to plan can help.";
  }
  if (seconds < 15) {
    return `You thought for ${seconds} seconds before starting—good planning!`;
  }
  return `You took ${seconds} seconds to plan—that's careful thinking!`;
};
```

### Acceptance Criteria
- [ ] Message always about self-improvement
- [ ] Never compares to other players
- [ ] Celebrates progress, not just perfection
- [ ] Planning insight age-appropriate

---

## TICKET-007: Add Age Check to Leaderboard
**Priority:** P0  
**Effort:** 1 hour  
**Status:** Ready for Development

### Description
Hide global leaderboard for users under age 11, per Framework Commandment #6: "Compare Only to Past Self."

### File to Modify
`src/components/game/Leaderboard.tsx`

### Implementation
```typescript
interface LeaderboardProps {
  // ... existing props
  userAge?: number; // Age of current user
}

const Leaderboard: React.FC<LeaderboardProps> = ({ userAge, ...props }) => {
  // Per MASTER_DESIGN_FRAMEWORK.md - Ages 11-13 section
  // Only show competitive leaderboard for ages 11+
  if (userAge !== undefined && userAge < 11) {
    return <PersonalJourneyView {...props} />;
  }
  
  // Existing leaderboard logic for 11+
  return (
    // ... existing JSX
  );
};
```

### Acceptance Criteria
- [ ] Leaderboard hidden for ages < 11
- [ ] PersonalJourneyView shown instead
- [ ] No TypeScript errors
- [ ] Works when age is undefined (default to hidden for safety)

---

## TICKET-008: Create PersonalJourneyView Component
**Priority:** P1  
**Effort:** 3 hours  
**Status:** Ready for Development

### Description
Create a new component that shows the child's personal progress journey instead of competitive leaderboard.

### File to Create
`src/components/game/PersonalJourneyView.tsx`

### UI Design
```
┌─────────────────────────────────────────┐
│         🌟 Your Thinking Journey 🌟     │
├─────────────────────────────────────────┤
│                                         │
│   📅 This Week                          │
│   • Games played: 12                    │
│   • New levels conquered: 3             │
│   • Planning time improved: +15%        │
│                                         │
│   🏆 Personal Bests                     │
│   • 3 disks: 7 moves (Jan 15)           │
│   • 4 disks: 15 moves (Jan 16)          │
│   • 5 disks: Not yet attempted          │
│                                         │
│   📈 Your Growth                        │
│   [Simple visual chart of improvement]  │
│                                         │
│   💬 "You're thinking more carefully    │
│       each time you play!"              │
│                                         │
└─────────────────────────────────────────┘
```

### Props
```typescript
interface PersonalJourneyViewProps {
  userId: string;
  gameId: string;
  personalBests: Record<number, { moves: number; date: string }>;
  weeklyStats: {
    gamesPlayed: number;
    newLevels: number;
    planningTimeChange: number; // percentage
  };
}
```

### Acceptance Criteria
- [ ] Shows personal milestones, not rankings
- [ ] Celebrates growth over time
- [ ] Visually engaging for children
- [ ] Works with empty data (first-time user)

---

## TICKET-009: Add Feature Flag for Leaderboard Visibility
**Priority:** P1  
**Effort:** 30 minutes  
**Status:** Ready for Development

### Description
Add a feature flag to control leaderboard visibility globally.

### File to Modify
`src/config/featureFlags.ts`

### Implementation
```typescript
export const featureFlags = {
  // ... existing flags
  
  /**
   * Show competitive leaderboard.
   * Per Blueprint: Only for ages 11+
   * Can be disabled globally for testing or compliance.
   */
  showLeaderboard: true,
  
  /**
   * Minimum age for leaderboard visibility.
   * Per MASTER_DESIGN_FRAMEWORK.md Commandment #6
   */
  leaderboardMinAge: 11,
};
```

### Acceptance Criteria
- [ ] Flag exists and is documented
- [ ] Default value aligns with Blueprint (11)
- [ ] Can be overridden for testing

---

## TICKET-010: Add Age Field to Player Profile
**Priority:** P0  
**Effort:** 2 hours  
**Status:** Ready for Development

### Description
Ensure age is captured in the player profile for age-appropriate experiences.

### Files to Modify
- `src/components/game/PlayerProfile.tsx`
- `src/hooks/usePlayerProfile.ts`

### Implementation
```typescript
// usePlayerProfile.ts - Update interface
interface PlayerProfile {
  id: string;
  name: string;
  avatar: string;
  age?: number;        // ADD THIS
  ageGroup?: AgeGroup; // ADD THIS: '3-5' | '5-7' | '8-10' | '11-13' | '14-17'
  // ... other fields
}

// Helper function
export const calculateAgeGroup = (age: number): AgeGroup => {
  if (age < 5) return '3-5';
  if (age < 8) return '5-7';
  if (age < 11) return '8-10';
  if (age < 14) return '11-13';
  return '14-17';
};
```

### PlayerProfile.tsx UI Addition
```tsx
<label className="block text-sm font-medium">
  Age
  <input
    type="number"
    min="3"
    max="17"
    value={age}
    onChange={(e) => setAge(parseInt(e.target.value))}
    className="mt-1 block w-full rounded-md border-gray-300"
  />
</label>
```

### Acceptance Criteria
- [ ] Age field visible in profile editor
- [ ] Age persisted in localStorage/Firebase
- [ ] AgeGroup calculated automatically
- [ ] Used for leaderboard visibility check

---

## 📊 WEEK 1 DEPENDENCY GRAPH

```
TICKET-001 (XP → Tokens)        [No dependencies]
     │
     ▼
TICKET-002 (Planning Time State) [No dependencies]
     │
     ▼
TICKET-003 (Log Planning Time)   [Depends on 002]
     │
     ▼
TICKET-004 (Personal Best Store) [No dependencies]
     │
     ▼
TICKET-005 (Win Screen Display)  [Depends on 002, 004]
     │
     ▼
TICKET-006 (Improvement Message) [Depends on 005]

TICKET-007 (Leaderboard Age)     [No dependencies]
     │
     ▼
TICKET-008 (PersonalJourneyView) [Depends on 004, 007]
     │
     ▼
TICKET-009 (Feature Flag)        [No dependencies]

TICKET-010 (Age in Profile)      [No dependencies, but enables 007/008]
```

---

## 🎯 WEEK 1 COMPLETION CRITERIA

By end of Sunday, January 23:

- [ ] TICKET-001: No "XP" in UI ✅
- [ ] TICKET-002: Planning time state captured ✅
- [ ] TICKET-003: Planning time logged to Firebase ✅
- [ ] TICKET-004: Personal best storage working ✅
- [ ] TICKET-005: Win screen shows personal best + planning time ✅
- [ ] TICKET-006: Improvement messages display ✅
- [ ] TICKET-007: Leaderboard respects age ✅
- [ ] TICKET-008: PersonalJourneyView component exists ✅
- [ ] TICKET-009: Feature flag added ✅
- [ ] TICKET-010: Age field in profile ✅

**Verification:**
```bash
# Run after all tickets complete
grep -r "XP" src/ --include="*.tsx" | wc -l  # Should be 0
grep -r "Thinking Token" src/ --include="*.tsx" | wc -l  # Should be > 0
```

---

**Start with TICKET-001, TICKET-002, TICKET-004, TICKET-007, TICKET-009, TICKET-010 in parallel (no dependencies).**
