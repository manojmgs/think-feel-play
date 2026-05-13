# Demo Mode Architecture Audit
**Source:** `03_DEMO_MODE_AUDIT.md` | **Date:** 2026-05-07 | **Sprint 0 Fixed:** 2026-05-10

---

## Demo Session Lifecycle

```
GuestDemoFlow.persistDemoSession()
  └── writes: pequemente_demo_metadata (role, age, isDemo, localOnly)
              pequemente_demo_verified
              pequemente_demo_policy_accepted
              sessionStorage: demo_session_active, demo_local_only

FTUEFlow.handleDemoComplete()
  └── sets isDemoFlow=true, calls onComplete()

FTUEPage.handleComplete()
  └── Demo branch: skip backend, route by role

PlayerProfile.handleParentAccess()  ← ⚠️ MUTATES meta.role (THE BUG)
PlayerProfile.handleTeacherAccess() ← ⚠️ MUTATES meta.role (THE BUG)
```

---

## `DemoSessionMetadata` — Current vs Required

### Current (broken)
```typescript
interface DemoSessionMetadata {
  isDemo?: boolean;
  role?: DemoSessionRole;    // ⚠️ MUTABLE — mutated by PlayerProfile
  localOnly?: boolean;
  demoProfileId?: string;
  demoEmail?: string;
  demoDisplayName?: string;
  age?: number;
  ageGroup?: string;
  language?: string;
}
```

### Required (fixed)
```typescript
interface DemoSessionMetadata {
  isDemo: true;                       // required — not optional
  role: DemoSessionRole;              // required
  originalRole: DemoSessionRole;      // ADD — immutable, never overwrite
  currentView: DemoSessionRole;       // ADD — mutable view tracker
  localOnly: true;                    // required
  demoProfileId?: string;
  demoEmail?: string;
  demoDisplayName?: string;
  age?: number;
  ageGroup?: string;
  language?: string;
  createdAt: string;                  // ADD
  schemaVersion: number;              // ADD
}
```

---

## Three Demo Entry Paths

### Path 1 — GuestDemoFlow from FTUEFlow (main)
```
Landing → Try Demo → GuestDemoFlow → role + age → persistDemoSession()
→ onDemoComplete() → FTUEFlow.handleDemoComplete() → FTUEPage.handleComplete()
```
✅ Full flow. All data written correctly.

### Path 2 — GuestDemoFlow from PlayerProfile (secondary)
```
ThinkFeelGame → PlayerProfile → "Login as Guest" → GuestDemoFlow
→ handleGuestDemoComplete() → direct navigate (bypasses FTUEPage)
```
⚠️ Skips `FTUEPage.handleComplete`. `ensureDemoProfile` may not be called. Player profile may not exist until next page load.

**Fix:** Ensure Path 2 triggers `ensureDemoProfile` before navigating.

### Path 3 — DevFtuePanel (dev-only)
```
DevFtuePanel → fullReset() → setDemoPersona(role, age) → navigate('/ftue')
```
⚠️ Creates metadata with missing fields: `demoProfileId`, `demoEmail`, `demoDisplayName`. Structurally different from Path 1.

**Fix:** `setDemoPersona` must produce the full `DemoSessionMetadata` shape including `originalRole`.

---

## Demo Cleanup Paths

| Trigger | What's Cleared |
|---|---|
| Firebase sign-in | Demo metadata, verified, policy |
| Firebase sign-out | Demo metadata, verified, policy |
| `DevFtuePanel.fullReset()` | Everything (most complete path) |
| `startParentFtueFromDemo()` | Demo state (to transition to real FTUE) |

### Gap: `clearDemoSessionState()` does NOT clear
- `pequemente_parent_portal_enabled` — stale flag persists after demo ends
- `pequemente_demo_continue_to_modes` — dead key, still written but never read

---

## `DemoProgressInvite` Component

✅ Age-band-aware copy (all 5 bands)
✅ Identity language (not points/scores)
✅ 3 languages: en, es, hi
✅ Dismiss stored in sessionStorage (resets per session)

⚠️ Missing languages: `fr`, `ar`, `de`. Current fallback `INVITE_COPY[language] ?? INVITE_COPY.en` handles gracefully but gap must be tracked.

---

## Session Expiry Behaviour

Demo session is preserved across page load only if:
- `sessionStorage.demo_session_active === 'true'` OR
- `pequemente_ftue_completed` is set

If sessionStorage is cleared (tab close) AND ftue not completed → **demo session silently destroyed**.

This is by design for short demos but may confuse users who expected persistence. The 7-day localStorage TTL is the correct persistence mechanism — sessionStorage should not be the gating condition.

---

## Action Items

| Priority | Action | File | LOC | Status |
|---|---|---|---|---|
| P0 | Add `originalRole` + `currentView` to `DemoSessionMetadata` | `ftueState.ts` | ~5 | ✅ Done |
| P0 | Write `originalRole` in `GuestDemoFlow.persistDemoSession` | `GuestDemoFlow.tsx` | ~2 | ✅ Done |
| P0 | Write `originalRole` in `DevFtuePanel.setDemoPersona` | `DevFtuePanel.tsx` | ~2 | ✅ Done |
| P0 | Stop mutating `meta.role` in both PlayerProfile handlers | `PlayerProfile.tsx` | ~4 | ✅ Done |
| P1 | Make `isDemo`, `role`, `localOnly` required (not optional) | `ftueState.ts` | ~5 | 🔲 Sprint 2 |
| P1 | Ensure Path 2 (PlayerProfile guest) calls `ensureDemoProfile` | `PlayerProfile.tsx` | ~5 | 🔲 Sprint 2 |
| P2 | Add `fr`, `ar`, `de` to `DemoProgressInvite` | `DemoProgressInvite.tsx` | ~60 | 🔲 Sprint 2 |
| P2 | Add `pequemente_parent_portal_enabled` to `clearDemoSessionState()` | `ftueState.ts` | ~1 | ✅ Done |
| P2 | Full `DemoSessionMetadata` shape in `DevFtuePanel.setDemoPersona` | `DevFtuePanel.tsx` | ~5 | ✅ Done |
