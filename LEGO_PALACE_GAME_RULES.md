# LEGO Palace Builder (Ariel) — Game Rules, Level Logic, and UX Contract (Ages 5–10)

This document describes the **intended rules**, **success criteria**, and **player guidance (hint system)** for the LEGO-style **Ariel’s Magical Palace** build.

It’s written as a **product + engineering contract** so the game behaves consistently across mobile devices.

---

## 1) Target Audience & Design Principles (Child Psychology)

**Age target:** 5–10

### Core principles
- **Predictability**: one clear next action; no surprise state changes.
- **Low cognitive load**: tap-to-select + tap-to-place only (no drag).
- **Positive feedback**: rewards for progress; avoid “error sounds”.
- **Safe exploration**: completed work can be re-visited in **View Mode** without breaking anything.

### Interaction model (current)
- **Tap a block in the tray** → becomes selected.
- **Tap a grid cell** → attempts to place block.
- **Tap a placed block** → removes it (**Play mode only**, not view).

---

## 2) World / Narrative Goal

**Narrative:** Build a beautiful underwater palace for Ariel.

The child builds in steps:
1. Foundation + grotto (base)
2. Coral columns + shell walls (structure)
3. Golden arches + door + balcony (detail)
4. Roofs + towers + boat (top structure)
5. Ariel + friends + decorations (final play)

---

## 3) Data Model Summary

Each level has:
- `level` (integer)
- `blocks[]` each with:
  - `id`, `emoji`, `width`, `height`
  - `validPositions[]` (allowed coordinates)
  - optional `requiredBlocks[]` (dependency gating)
  - `order` (optional; lower appears earlier)

Placement is valid when:
- the tapped grid coordinate is in the block’s `validPositions`
- and all `requiredBlocks` are already placed

---

## 4) Progress & Navigation Rules

### Progress state
Stored in local persistence:
- `currentLevel`: the furthest unlocked playable level
- `placedBlocks[]`: placed blocks across all levels
- `freeBuildUnlocked`: once the final story level is complete

### Unlock rule
- Level N becomes completed when **every block in Level N exists on the grid in a valid position**.
- When completed, game advances to Level N+1 (or Free Build after final).

### Revisit rule (safety)
- Completed levels are **View-only**.
- View-only means:
  - tray hidden
  - block add/remove disabled
  - explicit **Exit View** button to return to current playable level

### Current level
- Only the current unlocked level is *playable*.

---

## 5) Hint System (What it Facilitates)

The hint system exists to **reduce frustration** and keep flow.

### What the hint does
The hint button can:
- **Highlight** the correct target cell for the next valid block
- **Auto-place** the next valid block (limited uses)
- **Nudge** the player with a verbal suggestion (emoji + short phrase)

### How the next move is chosen (logic)
- Hint scans **current level blocks**.
- It finds the first unplaced block by `order`.
- It checks each of that block’s `validPositions`.
- It returns the first position that passes `canPlaceBlock()`.

If no hint move exists, the hint response is:
- “Place earlier pieces first” (dependency locked)

### Hint limits
- 3 hints per level by default
- short cooldown to prevent spam

---

## 6) Level-by-Level Content & Success Criteria

Game: `ariel-palace`
Grid: `8 x 8`

> Note: `validPositions` are authored coordinates. Success is *not* “looks correct” — it’s “matches valid position rules”.

### Level 1 — Base & Grotto
**Theme goal:** Put the palace base pieces down.

**Blocks (5)**
1. `base-1` (🐚) (4x1) @ (2,7)
2. `shell-base-left` (🐚) (2x1) @ (1,9)
3. `grotto` (🪨) (2x2) @ (3,8)
4. `shell-base-right` (🦪) (2x1) @ (5,9)
5. `shell-base-center` (💎) (2x1) @ (3,9)

**Success criteria**
- All 5 blocks are placed at their valid positions.

**Player guidance**
- Show target highlights (`showHighlights: true`)
- Hint focuses on “tap tray block → tap grid”.

---

### Level 2 — Coral Columns & Shell Walls
**Theme goal:** Grow coral supports and walls.

**Blocks (4)**
1. `coral-column-left` (🪸) (1x2) @ (1,7)
   - requires: `shell-base-left`
2. `coral-column-right` (🪸) (1x2) @ (6,7)
   - requires: `shell-base-right`
3. `shell-wall-left` (🌊) (2x2) @ (2,7)
   - requires: `coral-column-left`
4. `shell-wall-right` (💎) (2x2) @ (4,7)
   - requires: `coral-column-right`

**Success criteria**
- All 4 blocks placed satisfying dependency order.

**What hint facilitates**
- If child tries walls first, hint will nudge to place coral columns first.

---

### Level 3 — Golden Arches, Door, Balcony
**Theme goal:** Connect structure and add entrance.

**Blocks (4)**
1. `golden-arch-left` (🌟) (2x1) @ (1,5)
   - requires: `coral-column-left`, `shell-wall-left`
2. `golden-arch-right` (✨) (2x1) @ (5,5)
   - requires: `coral-column-right`, `shell-wall-right`
3. `palace-door` (🚪) (2x2) @ (3,5)
4. `shell-balcony` (🦪) (1x1) @ (7,5)
   - requires: `golden-arch-right`

**Success criteria**
- All 4 blocks placed.

---

### Level 4 — Roofs & Towers (and Boat)
**Theme goal:** Add roof and towers.

**Blocks (3)**
1. `dome-roof` (🔮) (2x1) @ (3,4)
2. `tower-left` (🗼) (1x2) @ (1,3)
3. `tower-right` (💎) (1x2) @ (6,3)
4. `boat` (⛵) (2x1) @ (0,8)

**Success criteria**
- All blocks placed.

---

### Level 5 — Ariel & Friends + Decorations
**Theme goal:** Celebrate by placing characters and items.

**Blocks (6)**
1. `ariel` (🧜‍♀️) (1x1) multiple allowed spots
2. `flounder` (🐠) (1x1) multiple allowed spots
3. `sebastian` (🦀) (1x1) multiple allowed spots
4. `treasure-chest` (💰) (1x1) @ (3,9) or (4,9)
5. `magic-key` (🗝️) (1x1) @ (4,4) or (3,3)
6. `dinglehopper` (🍴) (1x1) @ (0,7) or (7,7)

**Success criteria**
- All blocks placed.
- Free Build unlocked.

---

## 7) UX Decisions Implemented to Help Kids

### Implemented safeguards
- Removed duplicate level numbering (prevents confusing UI)
- Completed levels open in **View Mode** only
- View Mode has explicit "Exit View" button
- Hint finds next move from `level.blocks` (robust)

### Friendly feedback
- Wrong moves shake gently, no harsh sounds
- Micro rewards (bubbles/feedback) for correct placements

---

## 8) Known Constraints / Future Enhancements

### Current constraints
- Tap-to-place only (no drag)
- No true 2D physics engine

### Potential enhancements
- Add a “Level Map” screen inside Builder for easier navigation
- Add an in-game tutorial overlay per level (very short)
- Add “parent settings” for hint limits and difficulty

---

## 9) QA Checklist (Manual)

1. Start game fresh → Level 1 shows 5 blocks in tray.
2. Place base blocks in order → Level Complete overlay appears → Next Level works.
3. Level 2: verify coral columns not placeable until base blocks exist.
4. Hint on Level 2 (before placing prerequisites) should guide to prerequisites.
5. Completing level unlocks next.
6. From game list: tapping completed level opens View-only.
7. In View-only: tray hidden, cannot place/remove, Exit View returns to current.

---

If you want, the next iteration can add a **kid-friendly “palace map”** UI so jumping between unlocked levels feels like a storybook.

