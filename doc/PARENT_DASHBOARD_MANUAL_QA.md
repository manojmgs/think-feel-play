# Parent Dashboard — Manual QA (Mobile-first)

Date: 2026-02-05

## Scope
This guide verifies that Parent Dashboard shows **real, current sessions** from **all games**, and that game → skill + reflection signals are visible for parents.

### Data sources
- Sessions: `localStorage.pequemente_unified_sessions_v1`
- Profiles:
  - `playerRepository` (local)
  - Guest profile key: `localStorage.pequemente_guest_profile`

### Primary contract
A game is considered integrated when it calls:
- `UnifiedSessionService.saveSession(createXSession(profileId, result))`

…and the dashboard can read it via:
- `UnifiedSessionService.getRecentSessions(profileId, limit)`

---

## Quick sanity (1 minute)
1. Open Parent dashboard (`/parent`).
2. Open DevTools Console.
3. Run:
   - `localStorage.getItem('pequemente_unified_sessions_v1')`
4. Expect a JSON array with recent sessions.

---

## Test A — Tower of Hanoi session shows up as “Today”
### Steps
1. Start Tower of Hanoi.
2. Win one round.
3. Go to Parent dashboard.

### Expected
- **Recent Activity** shows **Tower of Hanoi** entry.
- “Today” label should appear for that item.
- **Game Progress** includes Tower of Hanoi with updated Avg/Best.

### Debug if failing
- Console should include:
  - `[TowerHanoiRoute] Saving session with profileId: ...`
  - `[UnifiedSessionService] Saved session: tower-hanoi Tower of Hanoi`
- Also call:
  - `UnifiedSessionService.debugLogAllSessions()`

Common causes:
- `profileId` mismatch (game saved with one profileId, dashboard reads another)
- `gameId` normalization mismatch (alias vs canonical)

---

## Test B — LanguageBee sessions
### Steps
1. Play Word Match.
2. Finish 1 session.
3. Go to Parent dashboard.

### Expected
- Recent Activity shows `Word Match`.
- Highlights sessions count increases.

---

## Test C — Highlights ranges
### Steps
1. On Parent dashboard, use the Highlights switcher.
2. Tap **Week**, **Month**, **Year**.

### Expected
- Session count / avg score / skills count update.
- No UI glitches on small screens.

---

## Test D — Multi-kid switching
### Steps
1. Create 2 child profiles.
2. Play 1 game with child #1.
3. Play 1 game with child #2.
4. Go to Parent dashboard.
5. Switch children.

### Expected
- Recent Activity and Game Progress change per selected child.

---

## Debug checklist (copy/paste)
Run these in console when Parent dashboard shows 0:

1. List stored sessions:
- `UnifiedSessionService.debugLogAllSessions()`

2. Verify selected profileId used by dashboard:
- Look for `[ParentDashboard] Found X sessions for profileId:` log

3. Compare that id with the saved session profileId:
- In `debugLogAllSessions()` output, confirm `profileId:` matches.

---

## Notes
- The dashboard UI is mobile-first and should avoid redundant header actions.
- Deleting a child profile should be available only near child selectors, not in the global header.
