# Mobile-First Redesign Plan — LEGO Builder (Think·Feel·Play)

Summary
-------
This document captures a mobile-first redesign for the LEGO Builder mini-game in the Think·Feel·Play repository. Target audience: children 5–10 years old. The design emphasizes tap-to-place interaction, a clear multi-mode Hint system, a safe and explicit “view/edit allowed” flow for revisiting past levels (with warnings about breaking dependencies), accessibility, and lightweight persistence.

High-level checklist
--------------------
- [ ] Provide tap-to-place interactions only (no drag-and-drop).
- [ ] Implement a prominent multi-mode Hint button (Highlight, Auto-place, Explanation/Nudge).
- [ ] Allow revisiting and editing earlier levels; show explicit warnings and list dependent levels that may break.
- [ ] Keep touch targets large and controls accessible; portrait-first layout.
- [ ] Provide per-level undo, contextual toolbar for placed pieces, and selection clearing.
- [ ] Default audio & vibration OFF (user-configurable); gentle positive feedback when enabled.
- [ ] Persist progress and provide migration helpers when edits may break later levels.

1) Target audience & design principles
-------------------------------------
- Audience: children aged 5–10 and caregivers/teachers.
- Key principles (informed by child psychology):
  - Positive reinforcement and short, clear praise messaging.
  - Low-friction interactions (single-tap flows, minimal modes).
  - Gentle, constructive correction (nudges, not harsh failure sounds).
  - Short sessions and visible micro-goals.

Microcopy tone samples:
- "Nice! Try placing the shell here." (positive, concrete)
- "Heads up — editing this level may break some later levels. Export first if you want to keep a copy." (caregiver-facing warning)

2) Core features (requirements -> implementation pointers)
---------------------------------------------------------
- Tap-to-place only
  - Select a piece from the bottom tray; tap a grid cell to place.
  - Deselect by tapping the selected piece or tapping off-grid.
  - File references: `src/components/game/lego/LegoBuilder.tsx` (main), consider `BottomTray.tsx`.

- Hint button (multi-mode)
  - Large floating circular button on the bottom-right, visible on mobile.
  - Modes: Highlight -> Auto-place -> Explanation (nudge text).
  - Single tap cycles modes; long-press opens hint menu.
  - File references: `src/components/game/lego/HintButton.tsx`, `src/services/HintService.ts`.

- Revisit earlier levels & edit with warning
  - Level progress bar shows completed levels and allows tapping past levels.
  - "View" and "Edit" options when opening a past level.
  - Edit modal shows dependent levels and a clear confirm button: "Edit anyway — I understand".
  - File references: `src/components/game/lego/LegoGameList.tsx`, `RevisitModal.tsx`.

- Accessibility & large targets
  - Minimum touch target: 48–56px.
  - Screen-reader labels for hints and grid cells; localized copy via `locales/`.

3) Game flow (user-facing)
---------------------------
- Linear progression: Complete level N to unlock N+1.
- Free-build: unlocked after completing all or the last level; free placement, no constraints.
- Revisit & edit:
  - On "Edit" show modal warning and list of dependent levels.
  - Editing allowed; show banner about potential broken placements and offer a migration preview.

4) Hint system (behavior & UX)
------------------------------
- Hint types:
  1. Highlight — flashes valid target cell(s) visually.
  2. Nudge (text) — short actionable message ("Try placing the red shell one cell left").
  3. Auto-place — places one piece automatically (counts against hint allowance).

- Hint button UX:
  - Single-tap cycles modes: Highlight -> Auto-place -> Explanation.
  - Long-press opens hint menu with brief descriptions.
  - Visual badge shows remaining hints or cooldown.

- Limits & learning nudges:
  - Per-level soft limit (e.g., 3 hints), per-session cap (e.g., 10), small cooldown for Auto-place.
  - After repeated Auto-place uses, recommend "Highlight" as a learning aid.

5) Interaction details (contracts & practical rules)
--------------------------------------------------
- Selection & placement
  - Tap tray item -> selected state with pulsing visual.
  - Tap grid cell -> attempt placement; use `canPlaceBlock` validation.
  - If invalid: gentle shake + nudge text; no harsh negative sound.

- Overlap & swap
  - Tapping a placed block while another piece is selected opens a small overlay offering Swap or Cancel.
  - Swaps allowed for decoration/character level (e.g., as existing code does for level 5).

- Removal & Undo
  - Select a placed block -> contextual toolbar -> Remove (undoable).
  - Undo stack per-level (max N, e.g., 20).

- Vibration & sound
  - Default OFF for both; allow user toggle in header.
  - Short vibration patterns only (<= 100 ms) if enabled.

6) Mobile UI layout (portrait-first)
-----------------------------------
- Header: back, level title, progress strip, audio toggle.
- Progress strip: tappable level circles; tap past circle -> view/edit modal.
- Main area: large square grid, responsive cell size (min 48px).
- Bottom tray: horizontal scroll tray of block tiles (min 56px tile width).
- Hint button: bottom-right floating above the tray.
- Contextual toolbar: bottom-left or near selected block with Undo/Remove/Clear.

Suggested files to add/improve:
- `src/components/game/lego/BottomTray.tsx`
- `src/components/game/lego/HintButton.tsx`
- `src/components/game/lego/RevisitModal.tsx`
- `src/components/game/lego/LevelProgressStrip.tsx`

7) Accessibility (detailed)
---------------------------
- Text sizes: base 16px, buttons 18–20px.
- All buttons and interactive elements use `aria-label` and are keyboard-focusable.
- Screen reader announces hint modes, number of hints left, and dependent-level warnings.
- Provide localized strings in `locales/` for hint messages and warnings.

8) Data & persistence
---------------------
- Progress stored in local storage / indexedDB via existing `storageService`.
- Data shape (summary): per-level placements with piece id, x/y coordinates, rotation and meta, hint usage counters, lastUpdated.
- When editing earlier levels, run a dependency scan and present a preview of broken placements in later levels; allow export/backup before saving.

9) Developer tasks & roadmap (concrete)
--------------------------------------
Prioritized tasks (short-term):
- Implement Hint button UI and cycling modes (low-risk).
- Implement Revisit/Edit modal with explicit warning and "Edit anyway" confirmation.
- Implement selection clearing, large tap targets and basic a11y labels.

Mid-term tasks:
- Implement `HintService` (Highlight/Auto-place/Nudge), `canPlaceBlock` contract refinements.
- Implement undo stack, per-level persistence, and migration helper.

Longer-term:
- Add level dependency checker and preview of broken placements.
- Add export/import and remote sync with conflict resolution UI.

10) Code-level contracts (short)
--------------------------------
- Hint API: `useHint(levelState, hintMode, context) -> Promise<HintResult>`
  - HintResult: { type, targets[], message?, applied: boolean, cost }.
- `canPlaceBlock(block, x, y, placedBlocks[]) -> { valid: boolean, reason?: string }` (existing module in `src/data/legoContent.ts` fits this contract; extend with suggestedFix optional return)

11) Edge cases & test cases (selected)
---------------------------------------
- Occupied cell placement must be rejected with nudge.
- Editing earlier levels can break dependencies — preview and migration required.
- Rapid hint spamming must be rate-limited with friendly messaging.
- Small-screen layouts must scale controls but keep targets >= 48px.
- Undo stack overflow must be handled; show truncation notice if needed.
- Auto-place must re-check `canPlaceBlock` at execution time in case of race conditions.

12) QA checklist & commands
---------------------------
Suggested commands (replace `npm` with your package manager if needed):

```powershell
npm install
npm run dev
npm test
npm run lint
npm run typecheck
```

Manual smoke test: open the app in a mobile emulator, select a tray piece, tap grid to place, use hint button, undo, revisit a completed level and choose Edit (confirm the warning modal displays).

13) Requirements coverage mapping
---------------------------------
All explicit user requests are covered in this document:
- Tap-and-place only: yes.
- Hint button: yes (multi-mode, prominent).
- Revisit earlier builds: yes (view/edit allowed with explicit warnings).
- Mobile-first design and child-psychology principles: yes.

14) UX microcopy (quick reference)
----------------------------------
- Edit warning: "Editing this level may break later levels that depend on its pieces. Export first if you want a backup. Edit anyway?"
- Hint highlight: "Look — try here!"
- Auto-place confirm: "I’ll place one block for you. OK?"
- Incorrect placement: "Try moving the blue shell one cell left."
- Level complete: "Great job! You finished the level."

Next steps
----------
- Approve the prioritized work (Hint UI, Revisit Modal, Selection clearing) and I will start implementing the first low-risk PR.
- Confirm preferred package manager for scripts (npm/pnpm/yarn).
- If you'd like, I can also scaffold the `HintButton` UI and add the revisit modal in small, reviewable commits.

---

File created: `LEGO_BUILDER_REDESIGN_PLAN.md` — please review and tell me which parts you'd like me to implement first (I recommend starting with the Hint button + selection clearing).

