# FTUE Routing & Redirect Audit
**Source:** `02_ROUTING_REDIRECT_AUDIT.md` | **Date:** 2026-05-07 | **Sprint 0 Fixed:** 2026-05-10

---

## Route Table

| Path | Component | Guard |
|---|---|---|
| `/` | `Index` → `ThinkFeelGame` | `ftueRequired` → redirect `/ftue` |
| `/ftue` | `FTUEPage` → `FTUEFlow` | None (public) |
| `/parent` | `ParentDashboard` | Role or demo check |
| `/teacher` | `TeacherDashboard` | Role or `TeacherEntryGuard` |

---

## FTUE.tsx — 4 Redirect Mechanisms (Priority Order)

### Priority 1 — Demo reentry redirect (THE BUG)
```
IF searchParams.reentry === 'demo' AND isDemoSessionActive()
  → getDemoSessionRoute() → navigate to /parent, /teacher, or /
```
**⚠️ Bug:** Reads mutable `meta.role`. Fixed by reading `meta.originalRole`. See `00_bug_root_cause.md`.

### Priority 2 — Authenticated DB-authoritative check
```
IF isAuthenticated AND !isDemoReentry
  → ApiClient.ftue.getStatus()
  → IF userExists AND !ftueRequired → navigate('/')
```
✅ Correct. Only real database existence bypasses FTUE.

### Priority 3 — Completion hydration redirect
```
IF completionHydrated AND !isDemoReentry AND !ftueRequired
  → resolveRouteForRole(completedRole) → navigate
```
⚠️ `completedRole` can be `null` when IndexedDB read fails. When null, falls back to `/`. A parent who clears IndexedDB lands on game screen instead of `/parent`. Add warning log.

### Priority 4 — Render-time bail-out
```
IF isAuthenticated AND completionHydrated AND !ftueRequired AND dbUserExists
  → return null (don't render FTUEFlow while redirect is in-flight)
```
✅ Prevents flash of FTUE form during redirect.

---

## Duplicate Functions — Critical Finding

There are **two implementations** of both `getDemoSessionRoute` and `isDemoSessionActive`:

| Function | In `FTUE.tsx` | In `ftueState.ts` |
|---|---|---|
| `getDemoSessionRoute` | ✅ local copy | ✅ exported |
| `isDemoSessionActive` | ✅ local copy | ✅ exported |

**Fix:** Delete both local copies from `FTUE.tsx`. Import from `ftueState.ts`. If only one is patched, the other remains broken.

---

## localStorage Flag Inventory for Routing

| Key | Set by | Read by | Consumed? | Purpose |
|---|---|---|---|---|
| `pequemente_ftue_completed` | `FTUEFlow`, `FTUEPage` | `useFtueCompletion`, `Index`, `FTUE.tsx` | No (persistent) | FTUE done marker |
| `pequemente_parent_ftue_redirect` | `FTUEPage.handleComplete` | `Index.tsx` | ✅ One-time | Post-FTUE parent redirect |
| `pequemente_parent_portal_enabled` | `PlayerProfile`, `FTUEFlow`, `FTUE.tsx` | `PlayerProfile` | No (persistent) | Enable parent portal |
| `pequemente_demo_metadata` | `GuestDemoFlow`, `DevFtuePanel`, `PlayerProfile` | 15+ consumers | Cleared on sign-out | Demo session identity |
| `pequemente_ftue_state` | `FTUEFlow` | `FTUEFlow`, `PlayerProfile` | Cleared on complete | FTUE draft |
| `pequemente_demo_continue_to_modes` | `FTUEPage` line 196 | **NOWHERE** | ❌ Dead write | Remove |

---

## Post-FTUE Route Matrix

### Real user completion

| Role | Final Route | Flag Set |
|---|---|---|
| kid | `/` | — |
| parent | `/parent` | `pequemente_parent_ftue_redirect` |
| teacher | `/teacher` | — |

### Demo reentry (`?reentry=demo`) — after fix

| `originalRole` | Route | Correct? |
|---|---|---|
| `kid` | `/` | ✅ |
| `parent` | `/parent` | ✅ |
| `teacher` | `/teacher` | ✅ |
| `null` | FTUE form shown | ✅ |

---

## Action Items

| Priority | Action | File | LOC | Status |
|---|---|---|---|---|
| P0 | Delete duplicate `getDemoSessionRoute` and `isDemoSessionActive` from `FTUE.tsx` | `FTUE.tsx` | -20 | ✅ Done |
| P1 | Deduplicate route resolution: single `resolveRouteForRole` for demo and real | `FTUE.tsx`, `ftueState.ts` | ~10 | ✅ Done |
| P2 | Remove dead `pequemente_demo_continue_to_modes` write | `FTUE.tsx` | ~3 | ✅ Done |
| P2 | Guard against double `navigate()` when Priority 2 and 3 both fire | `FTUE.tsx` | ~5 | ✅ (isDemoReentry guard exists) |
| P2 | Log warning when `completedRole` is null during redirect | `FTUE.tsx` | ~3 | 🔲 Sprint 3 |
