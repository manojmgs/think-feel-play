# Storage Hygiene Audit
**Source:** `04_STORAGE_HYGIENE_AUDIT.md` | **Date:** 2026-05-07

---

## Full Key Inventory

### localStorage Keys (15 keys)

| Key | Writer(s) | Reader(s) | Lifecycle | Purpose |
|---|---|---|---|---|
| `pequemente_ftue_state` | `FTUEFlow` | `FTUEFlow`, `PlayerProfile` | Cleared on complete | FTUE draft |
| `pequemente_ftue_completed` | `FTUEFlow`, `FTUEPage` | `useFtueCompletion`, `FTUE.tsx`, `AuthContext` | Persistent | FTUE done marker |
| `pequemente_ftue_required` | **UNKNOWN** | `DevFtuePanel` (cleared only) | — | ❌ Dead — no writer found |
| `pequemente_ftue_profile_created_v3` | **UNKNOWN** | `FTUEPage` (cleared only) | — | ❌ Dead — no writer found |
| `pequemente_demo_metadata` | `GuestDemoFlow`, `DevFtuePanel`, `PlayerProfile` | 15+ consumers | Cleared on sign-out | Demo session identity |
| `pequemente_demo_verified` | `GuestDemoFlow` | `AuthContext` | Cleared with demo | ⚠️ Misleading name — rename |
| `pequemente_demo_policy_accepted` | `GuestDemoFlow` | `AuthContext` | Cleared with demo | Demo policy bypass |
| `pequemente_parent_portal_enabled` | `PlayerProfile`, `FTUEFlow`, `FTUE.tsx` | `PlayerProfile` | Persistent | Enable parent portal |
| `pequemente_parent_ftue_redirect` | `FTUEPage` | `Index.tsx` | ✅ Consumed once | One-time parent redirect |
| `pequemente_parent_consent` | Privacy components | `PlayerProfile`, `FTUEFlow` | Persistent | Parent consent data |
| `pequemente_current_profile_id` | `usePlayerProfile` | `usePlayerProfile`, `ftueState` | Persistent | Active player profile |
| `pequemente_demo_continue_to_modes` | `FTUEPage` line 196 | **NOWHERE** | Unknown | ❌ Dead write — remove |
| `pequemente_profiles` | Profile system | Profile system | Persistent | Local profile store |
| `pequemente_sessions` | Session system | Session system | Persistent | Local session store |
| `userProfile` | `StorageService` | `StorageService` | Persistent | Firebase user cache |

### sessionStorage Keys (3 keys)

| Key | Writer | Reader | Lifecycle | Purpose |
|---|---|---|---|---|
| `pequemente_demo_session_active` | `GuestDemoFlow`, `DevFtuePanel` | `AuthContext` | Tab-scoped | Demo session alive marker |
| `pequemente_demo_local_only` | `GuestDemoFlow` | **NOWHERE** | Tab-scoped | ❌ Dead — no reader found |
| `pequemente_demo_progress_invite_dismissed` | `ftueState.ts` | `ftueState.ts` | Tab-scoped | Dismiss invite per session |

### IndexedDB Stores (3 stores)

| Store Key | Writer | Reader | Purpose |
|---|---|---|---|
| `ftue:draft:v1` | `ftueDraftStore` | `FTUEFlow` | FTUE draft (durable) |
| `ftue:completed:v1` | `ftueCompletionStore` | `useFtueCompletion` | Completion marker |
| `ftue:sync:v1` | `ftueSyncStore` | `FTUEPage` | Pending sync payload |

---

## Critical Findings

### Finding 1 — 22 storage entries across 3 backends

High cognitive load. Any new cleanup path must know all 22. Cross-concern leakage — `AuthContext`, `PlayerProfile`, `FTUEFlow`, `FTUE.tsx` all read raw localStorage instead of a central accessor.

### Finding 2 — 8+ direct `localStorage.getItem('pequemente_demo_metadata')` calls

Each with its own `try/catch` and `JSON.parse`. Every one is a maintenance risk when the metadata shape changes.

**Fix:** Replace ALL with `readDemoSessionMetadata()` from `ftueState.ts`.

### Finding 3 — 4 dead keys confirmed

| Key | Action |
|---|---|
| `pequemente_ftue_required` | Delete write (if any). Delete clear from `DevFtuePanel`. |
| `pequemente_ftue_profile_created_v3` | Delete clear from `FTUEPage`. |
| `pequemente_demo_continue_to_modes` | Delete write from `FTUE.tsx` line 196. |
| `pequemente_demo_local_only` (sessionStorage) | Delete write from `GuestDemoFlow`. |

### Finding 4 — Multiple writers for `demo_metadata`

`GuestDemoFlow`, `DevFtuePanel`, and `PlayerProfile` (2 handlers) all write to `pequemente_demo_metadata`. Only `PlayerProfile` mutates in a destructive way (the P0 bug). Fixed by `originalRole` + `currentView` separation.

### Finding 5 — `pequemente_demo_verified` is a misleading name

It implies email verification occurred. Demo sessions never verify any email. It's a consent bypass flag.

**Rename to:** `pequemente_demo_consent_bypassed`

---

## Cleanup Path Audit

### `clearDemoSessionState()` — gaps

✅ Clears: `demo_metadata`, `demo_verified`, `demo_policy_accepted`, `current_profile_id`, sessionStorage keys

❌ Does NOT clear:
- `pequemente_parent_portal_enabled` — stale flag survives demo cleanup
- `pequemente_demo_continue_to_modes` — dead key, harmless but noise

**Fix:** Add `parent_portal_enabled` to `clearDemoSessionState()`.

### `DevFtuePanel.fullReset()` — best in codebase

✅ Calls `resetFTUE()` + `clearDemoSessionState()` + clears profiles, sessions, parent portal, parent redirect, consent.

---

## Recommended: Centralised Storage Accessor

```typescript
// New file: src/services/storage/ftueStorage.ts
export const ftueStorage = {
  readDemoMeta(): DemoSessionMetadata | null { ... },
  writeDemoMeta(meta: DemoSessionMetadata): void { ... },
  clearDemo(): void { /* ALL demo keys + sessionStorage */ },

  readDraft(): FTUEState | null { ... },
  writeDraft(state: FTUEState): void { ... },
  clearDraft(): void { ... },

  isCompleted(): boolean { ... },
  markCompleted(role: string): void { ... },
  clearCompletion(): void { ... },

  resetAll(): Promise<void> { ... },
} as const;
```

---

## Action Items

| Priority | Action | File | LOC |
|---|---|---|---|
| P1 | Replace 8+ direct `getItem('demo_metadata')` with `readDemoSessionMetadata()` | Multiple | ~30 net |
| P2 | Delete 4 dead keys (writes and clears) | Multiple | ~8 |
| P2 | Add `parent_portal_enabled` to `clearDemoSessionState()` | `ftueState.ts` | ~1 |
| P2 | Rename `demo_verified` → `demo_consent_bypassed` | `GuestDemoFlow.tsx`, `AuthContext.tsx` | ~5 |
| P3 | Create centralised `ftueStorage` service | New file | ~60 |
| P3 | Migrate to namespaced keys (breaking change — migration required) | All files | ~40 |
