# Tower of Hanoi (LEGO) — Architecture & Product Document

**Project:** Think‑Feel‑Play (Vite + React + TS, mobile‑first)

**Goal:** Add a new educational mini‑game (Tower of Hanoi) as a **new main Game Mode** (`GameModeId`) with tap‑to‑select / tap‑to‑move interactions (no drag/drop), age‑tier difficulty (3/4/6 bricks), kid‑friendly UX, and a trust‑first premium layer.

---

## 1) Product goals

### 1.1 Child goals (psychology + classroom lens)
- Build confidence through clear rules and quick wins.
- Practice executive function: planning, inhibition (rule constraint), working memory.
- Encourage persistence without shame language.

### 1.2 Parent goals
- See measurable improvement over time.
- Feel subscription is educational and safe.
- Get a unified view of progress across games.

### 1.3 Business goals (ethical conversion)
- Free tier is complete and joyful.
- Premium expands depth and proof:
  - higher difficulty
  - richer analytics
  - extra themes later

---

## 2) Placement in the app

### 2.1 Mode introduction
- Add **Tower of Hanoi** as a new `GameModeId` (e.g. `tower-hanoi`).
- It appears alongside existing modes in the main mode select.

### 2.2 Future scalability
- Keep `GameModeId` representing **mechanics** (not content variants).
- Model future “sets” as **variants/packs** inside each game.

---

## 3) Difficulty tiers (confirmed)

| Tier | Target age | Default bricks | Guidance | Undo |
|---|---:|---:|---|---|
| Starter | 5–8 | 3 | Hints ON, highlight legal towers | OFF |
| Builder | 8–12 | 4 | Hints optional | ON (single-step) |
| Strategist | 13–17 | 6 | Minimal hints, optional timer | ON (single-step) |

Premium (later): 7–8 bricks + challenge variants.

---

## 4) Rules & logic

### 4.1 Rules
- Move exactly **one brick at a time**.
- Never place a **bigger brick on a smaller brick**.

### 4.2 Win condition
- All bricks moved from source tower to goal tower (default: rightmost).

### 4.3 Optimal moves
- Optimal moves for `n` bricks: `2^n - 1`.

---

## 5) Interaction model (mobile-first; no drag/drop)

### 5.1 Primary interaction
1. Tap the **top brick** on a tower to select.
2. Tap a destination tower to attempt move.
3. If legal → animate and increment moves.
4. If illegal → gentle shake + soft message (no harsh red error).

### 5.2 Accessibility
- Tap-and-hold selects the top brick.

### 5.3 Anti-frustration
- Only top brick selectable.
- Towers have large tap zones.
- Starter tier: highlight legal destination towers.

---

## 6) Hint system (must never say “no blocks available”)

Tower of Hanoi always has at least one legal move.

### 6.1 Hint types
- Starter: suggest **one legal move** (highlight brick + destination tower).
- Builder: suggest **next best** (or legal move).
- Strategist: strategy tip (e.g., “free the biggest brick”) and optional one-step reveal.

### 6.2 Fallback
If hint algorithm fails: suggest moving the smallest brick.

---

## 7) UI wireframes (Option A: game-specific start screen)

### Screen A — Mode Select (existing)
Tower of Hanoi card:
- Title: “LEGO Hanoi”
- Subtitle: “Plan & Build”
- Description: “Move bricks to build the tower.”

### Screen B — Hanoi Start Screen (new)
- Tier selector cards: Starter / Builder / Strategist
- Toggles:
  - Hints (default ON for Starter)
  - Timer (Strategist only)
- CTA: “Start Building”
- Secondary: “How to Play” modal
- **No theme selector in v1**.

### Screen C — Gameplay
Top:
- Back (confirm)
- Moves counter
- Optional timer
- Hint button

Center:
- 3 towers + stacked bricks

Bottom:
- Reset (all tiers)
- Undo single-step (Builder + Strategist)

### Screen D — Win
- Confetti
- Moves used vs optimal
- Buttons: Next Challenge / Replay / Back

---

## 8) Reward loop (healthy engagement)

### 8.1 Kid rewards
- Micro sparkles + click sound for valid moves.
- Big confetti on completion.
- Meta reward (future): palace piece unlock.

### 8.2 Parent rewards
Unified Progress Hub:
- sessions per week
- move efficiency (moves vs optimal)
- hint usage trend
- time-to-solve trend

---

## 9) Premium packaging (trust-first)

Free:
- 3- and 4-brick play
- hints
- win stats

Premium:
- 6+ bricks
- advanced challenges
- deeper parent analytics
- themes later

Guardrails:
- no frustration paywalls
- no shame streak messaging

---

## 10) Analytics events

Track:
- `HANOI_START (tier, bricks, hints, timer)`
- `HANOI_MOVE_VALID`
- `HANOI_MOVE_INVALID`
- `HANOI_HINT_USED`
- `HANOI_RESET`
- `HANOI_UNDO`
- `HANOI_WIN (moves, optimal, time)`
- `HANOI_EXIT_EARLY`

---

## 11) Implementation plan (stepwise)

### Phase 1 (MVP)
- Add new GameModeId
- Add mode card + translations
- Implement Start Screen + Gameplay + Win
- Tap-to-select / tap-to-move
- Hints (basic)
- Single-step undo for Builder/Strategist
- Build + local smoke test

### Phase 2 (Retention + Premium)
- Daily challenge mode
- Progress hub tiles and analytics
- Themes and palace meta rewards
- Premium gating

---

## 12) Integration files (expected)

- `src/data/contentTemplates.ts` (add `tower-hanoi` to `GameModeId` union)
- `src/components/game/ThinkFeelGame.tsx` (route to Hanoi)
- `src/components/game/GameModeSelect.tsx` or equivalent (add mode card)
- `src/components/game/tower-hanoi/*` (new)
- `src/locales/*/game.ts` (add translations)

---

## 13) Deployment checklist

Local:
- `npm run build`
- `npx netlify dev` and open app + Hanoi flow

Netlify:
- deploy
- verify payment still works
- verify Hanoi loads and is touch-friendly

