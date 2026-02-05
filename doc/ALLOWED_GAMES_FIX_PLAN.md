# Fix Allowed Learning Areas - Clean Architecture Plan

## Problem Summary

The "Allowed Learning Areas" feature in the parent dashboard is broken due to a mismatch between:

1. **`ALL_CATEGORIES`** in `EditChildProfileModal.tsx` uses keys like `think-feel`, `language-games`, `spanish-sudoku`
2. **`GameCategory`** in `GameLibrary.tsx` uses values like `algo`, `logic`, `critical`, `habits`
3. **`ALLOWED_KEY_MAP`** in `gameConfig.ts` is an incomplete mapping layer that doesn't cover all games

**Result:** When a parent selects only "Think & Feel", the filtering fails and all games are still shown to the child.

---

## Solution: Clean Canonical Architecture

Use `GAME_DEFINITIONS` from `skillsConfig.ts` as the **single source of truth**. Remove all indirection layers.

### Data Flow (After Fix)

```
GAME_DEFINITIONS (skillsConfig.ts)  ← SINGLE SOURCE OF TRUTH
       ↓
getAllGameIds(), getGamePrimarySkillNames(), isValidGameId()  ← Helper functions
       ↓
EditChildProfileModal → allowedGames: string[] (game IDs, [] = all allowed)
       ↓                 (only shows games from GAME_DEFINITIONS)
localStorage: pequemente_child_settings_{id}
       ↓
GameLibrary:
  - Playable games: filter by allowedGames (empty = all allowed)
  - Coming Soon: always shown at bottom, locked, grayed out
```

---

## Implementation Steps

### Step 1: Add Helper Functions to `skillsConfig.ts`

Add the following functions at the end of `skillsConfig.ts`:

```typescript
// ============================================================================
// GAME SELECTION HELPERS (for Parental Controls)
// ============================================================================

/**
 * Get all valid game IDs from GAME_DEFINITIONS
 */
export function getAllGameIds(): GameTypeId[] {
  return Object.keys(GAME_DEFINITIONS) as GameTypeId[];
}

/**
 * Check if a game ID is valid (exists in GAME_DEFINITIONS)
 */
export function isValidGameId(id: string): id is GameTypeId {
  return id in GAME_DEFINITIONS;
}

/**
 * Get primary skill display names for a game
 */
export function getGamePrimarySkillNames(gameId: GameTypeId): string[] {
  const game = GAME_DEFINITIONS[gameId];
  if (!game) return [];
  
  return game.primarySkills.map(skillId => getSubSkillDetails(skillId).name);
}

/**
 * Get games grouped by UI category for parental controls
 */
export function getGamesGroupedByCategory(): Record<GameDefinition['category'], GameDefinition[]> {
  const groups: Record<GameDefinition['category'], GameDefinition[]> = {
    eq: [],
    logic: [],
    language: [],
    strategy: [],
  };
  
  for (const game of Object.values(GAME_DEFINITIONS)) {
    groups[game.category].push(game);
  }
  
  return groups;
}

/**
 * UI category labels for display
 */
export const GAME_CATEGORY_LABELS: Record<GameDefinition['category'], { name: string; emoji: string }> = {
  eq: { name: 'Emotional Intelligence', emoji: '❤️' },
  logic: { name: 'Logic & Reasoning', emoji: '🧩' },
  language: { name: 'Language & Learning', emoji: '📚' },
  strategy: { name: 'Strategy & Planning', emoji: '🎯' },
};
```

---

### Step 2: Delete Broken Mapping from `gameConfig.ts`

Remove from `gameConfig.ts`:
- `ALLOWED_KEY_MAP`
- `AllowedKeyMapEntry` interface
- `buildAllowedSets()` function

Keep only:
- `GAME_CONFIG`
- `isSystemQuestion()`
- `DIFFICULTY_MAP`

---

### Step 3: Update `GameLibrary.tsx`

#### 3.1 Update `GAMES` array to use canonical IDs

| Old ID | New Canonical ID | Status |
|--------|------------------|--------|
| `santa` | `santa-delivery` | ✅ In GAME_DEFINITIONS |
| `hanoi` | `tower-of-hanoi` | ✅ In GAME_DEFINITIONS |
| `sudoku` | `spanish-sudoku` | ✅ In GAME_DEFINITIONS |
| `logic-detectives` | `logic-detectives` | ✅ Already correct |
| `think-feel` | `think-feel` | ✅ Already correct |
| `probability` | — | 🚧 Coming Soon |
| `tictactoe` | — | 🚧 Coming Soon |
| `perspective` | — | 🚧 Coming Soon |
| `focus-master` | — | 🚧 Coming Soon |
| `hydration` | — | 🚧 Coming Soon |

#### 3.2 Update `GameCategory` type

Change from:
```typescript
type GameCategory = 'algo' | 'logic' | 'critical' | 'habits';
```

To match `GAME_DEFINITIONS`:
```typescript
type GameCategory = 'eq' | 'logic' | 'language' | 'strategy' | 'coming-soon';
```

#### 3.3 Simplify filtering logic

```typescript
const filteredGames = GAMES.filter(game => {
  // Coming soon games are always shown (at bottom)
  if (game.isComingSoon) return true;
  
  // Apply filter tabs
  if (filter === 'logic' && game.category !== 'logic') return false;
  if (filter === 'algo' && game.category !== 'strategy') return false;
  
  // If no active settings or empty allowedGames → all allowed
  if (!activeSettings?.allowedGames?.length) return true;
  
  // Direct ID check - no mapping needed
  return activeSettings.allowedGames.includes(game.id);
});
```

#### 3.4 Add "Coming Soon" section at bottom

```tsx
{/* Coming Soon Section */}
{comingSoonGames.length > 0 && (
  <motion.section className="mb-6 opacity-60">
    <h3 className="text-sm font-bold text-muted-foreground flex items-center gap-2 mb-3">
      🚀 Coming Soon
    </h3>
    <div className="flex gap-3 overflow-x-auto pb-2">
      {comingSoonGames.map(game => (
        <div key={game.id} className="relative flex-shrink-0 w-24 p-4 rounded-2xl border-2 bg-muted border-muted cursor-not-allowed">
          <span className="text-3xl block mb-2 grayscale">{game.emoji}</span>
          <span className="text-xs font-bold text-muted-foreground block truncate">{game.name}</span>
          <span className="absolute -top-2 -right-2 bg-slate-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Soon</span>
        </div>
      ))}
    </div>
  </motion.section>
)}
```

---

### Step 4: Update `EditChildProfileModal.tsx`

#### 4.1 Update `ChildSettings` interface

```typescript
interface ChildSettings {
  screenTimeLimit: number;
  allowedGames: string[];  // ← RENAMED from allowedCategories, stores game IDs
  startingDifficulty: 'easy' | 'medium' | 'hard' | 'expert';
}
```

#### 4.2 Update `DEFAULT_SETTINGS`

```typescript
const DEFAULT_SETTINGS: ChildSettings = {
  screenTimeLimit: 30,
  allowedGames: [],  // Empty = all games allowed
  startingDifficulty: 'medium',
};
```

#### 4.3 Replace `ALL_CATEGORIES` with dynamic game list

Import from skillsConfig:
```typescript
import { 
  GAME_DEFINITIONS, 
  getGamesGroupedByCategory, 
  getGamePrimarySkillNames,
  GAME_CATEGORY_LABELS,
  type GameTypeId 
} from '@/config/skillsConfig';
```

Remove hardcoded `ALL_CATEGORIES` and use:
```typescript
const groupedGames = getGamesGroupedByCategory();
```

#### 4.4 Update UI to show games with skills

```tsx
{/* Allowed Games */}
<div className="space-y-3">
  <Label className="text-sm font-bold">Allowed Games</Label>
  <p className="text-xs text-muted-foreground">
    Select which games your child can play. Leave all unchecked to allow everything.
  </p>
  
  {Object.entries(groupedGames).map(([category, games]) => (
    <div key={category} className="space-y-2">
      <h4 className="text-xs font-semibold text-muted-foreground">
        {GAME_CATEGORY_LABELS[category].emoji} {GAME_CATEGORY_LABELS[category].name}
      </h4>
      {games.map(game => {
        const isSelected = settings.allowedGames.includes(game.id);
        const skillNames = getGamePrimarySkillNames(game.id);
        return (
          <button
            key={game.id}
            onClick={() => toggleGame(game.id)}
            className={`flex items-start justify-between px-4 py-3 rounded-xl border-2 transition-all text-left w-full ${
              isSelected 
                ? 'bg-primary/5 border-primary' 
                : 'bg-white border-slate-100 hover:border-slate-200'
            }`}
          >
            <div>
              <span className="font-medium">{game.emoji} {game.name}</span>
              <p className="text-xs text-muted-foreground mt-1">
                Skills: {skillNames.slice(0, 2).join(', ')}
              </p>
            </div>
            {isSelected && <Check className="w-4 h-4 text-primary mt-1" />}
          </button>
        );
      })}
    </div>
  ))}
</div>
```

---

### Step 5: Add "Reset All Settings" Button to `ParentDashboard.tsx`

Add a button in the header/settings area:

```tsx
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, 
         AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, 
         AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Trash2 } from 'lucide-react';

// In the component:
const [showResetConfirm, setShowResetConfirm] = useState(false);

const handleResetAllSettings = () => {
  // Clear all pequemente_ prefixed keys
  const keysToRemove = Object.keys(localStorage).filter(k => k.startsWith('pequemente_'));
  keysToRemove.forEach(k => localStorage.removeItem(k));
  
  toast({ title: 'Settings Reset', description: 'All settings have been cleared.' });
  window.location.reload();
};

// In JSX (near other settings buttons):
<AlertDialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
  <AlertDialogTrigger asChild>
    <Button variant="outline" size="sm" className="text-destructive">
      <Trash2 className="w-4 h-4 mr-2" />
      Reset All Settings
    </Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Reset All Settings?</AlertDialogTitle>
      <AlertDialogDescription>
        This will clear all parental controls, child settings, and preferences. 
        Child profiles and progress will NOT be deleted. This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction onClick={handleResetAllSettings} className="bg-destructive text-destructive-foreground">
        Reset Everything
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

---

## Files to Modify

| File | Action |
|------|--------|
| `src/config/skillsConfig.ts` | Add helper functions (Step 1) |
| `src/config/gameConfig.ts` | Remove `ALLOWED_KEY_MAP`, `buildAllowedSets` (Step 2) |
| `src/components/home/GameLibrary.tsx` | Update game IDs, categories, filtering (Step 3) |
| `src/components/dashboard/EditChildProfileModal.tsx` | Rename field, dynamic game list (Step 4) |
| `src/components/dashboard/ParentDashboard.tsx` | Add Reset button (Step 5) |

---

## Games Reference

### Available Games (from GAME_DEFINITIONS)

| ID | Name | Category | Primary Skills |
|----|------|----------|----------------|
| `think-feel` | Think & Feel | eq | Emotion Awareness, Empathy, Emotion Understanding |
| `eq-scenario` | Emotion Scenarios | eq | Emotion Understanding, Self-Regulation, Conflict Resolution |
| `logic-detectives` | Logic Detectives | logic | Deductive Reasoning, Problem Solving, Cause & Effect |
| `logic-puzzle` | Logic Puzzles | logic | Problem Solving, Deductive Reasoning, Strategic Planning |
| `pattern-recognition` | Pattern Master | logic | Patterns, Classification, Comparing |
| `tower-of-hanoi` | Tower of Hanoi | logic | Problem Solving, Strategic Planning, Conditional Reasoning |
| `spanish-sudoku` | Language Sudoku | language | Problem Solving, Patterns, Classification |
| `language-games` | Language Games | language | Classification, Patterns |
| `santa-delivery` | Santa's Delivery | strategy | Strategic Planning, Problem Solving, Systems Thinking |

### Coming Soon Games (in GameLibrary but not in GAME_DEFINITIONS)

| ID | Name | Emoji |
|----|------|-------|
| `probability` | Probability | 🎲 |
| `tictactoe` | Tic-Tac-Toe Pro | ❌ |
| `perspective` | Perspective Puzzles | 👁️ |
| `focus-master` | Focus Master | 🎯 |
| `hydration` | Water Champion | 💧 |

---

## Default Behavior

- **Empty `allowedGames` array = ALL games allowed** (no restrictions)
- Selecting specific games restricts the child to only those games
- "Coming Soon" games are always visible but locked/grayed out at the bottom

---

## Migration Strategy

1. On first load after update, detect old `allowedCategories` key
2. Clear it and use empty `allowedGames` (reset to all allowed)
3. Show toast: "Game settings have been reset. Please re-configure if needed."

OR simply:
- Add "Reset All Settings" button to ParentDashboard
- Users can manually reset if filtering is broken
