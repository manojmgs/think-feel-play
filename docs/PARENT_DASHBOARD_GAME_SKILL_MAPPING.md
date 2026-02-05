# Parent Dashboard – Canonical Game → Skills Mapping (Runtime)

This doc explains how **all games** map to **skills / sub-skills** so the **Parent Dashboard** can show a correct learning story.

## Goals
- One canonical mapping source.
- Zero hardcoding in dashboard widgets.
- Adding a new game should require **one change**: register it in a single place.
- Session saving must **never** be blocked by ReflectionGate.

## Sources of Truth
### 1) `src/config/skillsConfig.ts`
- Defines canonical `GAME_DEFINITIONS` and each game’s:
  - `primarySkills` (sub-skill IDs)
  - `secondarySkills` (sub-skill IDs)

### 2) `src/services/skills/GameSkillRegistry.ts`
A thin adapter used by:
- `UnifiedSessionService` (write-time normalization)
- `useParentDashboard` (read-time display)

It also provides minimal fallback labels for games that aren’t yet in `GAME_DEFINITIONS` (ex: some LanguageBee modes).

## Session Persistence Contract
### `UnifiedSessionService.saveSession()`
- Always stores `gameId` (normalized via `GameSkillRegistry.normalizeGameId()`)
- Stores `subSkillIdsPracticed` as:
  1) caller-provided `subSkillIdsPracticed` **if present**, else
  2) derived from `GAME_DEFINITIONS[gameId].primarySkills + secondarySkills`

This guarantees the Parent Dashboard can compute skill progress consistently.

## Parent Dashboard Consumption
`useParentDashboard`:
- Uses `subSkillIdsPracticed` if present.
- Falls back to legacy `skillsPracticed` if not.
- Uses `GameSkillRegistry.getDisplayInfo(gameId)` for name/emoji so display isn’t hardcoded.

## Adding a New Game (Plug-in Steps)
1. Add it to `GAME_DEFINITIONS` in `src/config/skillsConfig.ts`:
   - `id`, `name`, `emoji`, `category`, ages, difficulties
   - `primarySkills`, `secondarySkills`
2. In the game completion flow call `UnifiedSessionService.saveSession({ ... })`.
   - You don’t need to manually provide `subSkillIdsPracticed`.

That’s it. The Parent Dashboard will automatically show:
- Game progress rows
- Skills practiced
- Pillar aggregation (via `SkillMappingService.calculateAllPillars`)

## ReflectionGate Rule
ReflectionGate must be **UX only**.
- It can add reflection metadata later.
- It must never prevent session persistence.

Current design: game routes save sessions first, then open reflection.
