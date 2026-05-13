# Offline & PWA Architecture Audit
**Source:** `06_OFFLINE_PWA_AUDIT.md` | **Date:** 2026-05-07

---

## Dual-Storage Strategy (Current)

| Data | localStorage (sync, fast) | IndexedDB (async, durable) |
|---|---|---|
| FTUE draft | `pequemente_ftue_state` | `ftue:draft:v1` via `ftueDraftStore` |
| FTUE completion | `pequemente_ftue_completed` | `ftue:completed:v1` via `ftueCompletionStore` |
| Pending sync payload | — | `ftue:sync:v1` via `ftueSyncStore` |

✅ **Good pattern.** localStorage for speed. IndexedDB for durability.

---

## Hydration-Gated Rendering

`FTUEFlow` does not render until `draftHydrated === true`.

Hydration sequence:
```
mount → try IndexedDB → if found, use it → setDraftHydrated(true)
      ↓ if IDB fails
      try localStorage → parse → setState → setDraftHydrated(true)
      ↓ if both fail
      set initialState → setDraftHydrated(true)
```

`FTUEPage` waits for `completionHydrated` before rendering. Shows `<HydrationLoadingCard />` during wait.

✅ Prevents flash-of-incomplete-state (FOIS).

---

## Offline FTUE Completion

`FTUEPage.completeLocally()` runs when backend API fails:

```typescript
const completeLocally = async (state: FTUEState) => {
  if (state.role === 'kid' || state.role === 'teacher') {
    await ensureDemoProfile(state.role);   // 1. Create local profile
  }
  persistLocalRoleDetails(state);          // 2. Save role data
  await queuePendingFtueCompletion(state); // 3. Queue for sync
  await persistLocalCompletion(state);     // 4. Mark complete
  await clearFtueDraft();                  // 5. Clean up draft
  navigate(route, { replace: true });      // 6. Navigate
};
```

⚠️ `queuePendingFtueCompletion` enqueues to `offlineSyncQueue` but no visible consumer is confirmed in the FTUE subsystem. Verify retry path for `ftue:complete` events on reconnection.

---

## IndexedDB Write Frequency Problem

Every React state change triggers a dual-write:
```typescript
useEffect(() => {
  if (!draftHydrated) return;
  void ftueDraftStore.save(state);                            // async IDB
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));  // sync LS
}, [state, draftHydrated]);
```

During rapid UI interactions (avatar selection, age slider) → 10+ writes/second to IndexedDB.

**Impact:** Low on modern devices. Noticeable on budget Android phones in PWA mode.

**Fix:** Debounce IndexedDB writes (500ms trailing). Keep localStorage writes synchronous for crash recovery.

---

## `useFtueCompletion` Hydration Race

When localStorage says "completed" but IndexedDB hasn't loaded yet:
- `isCompleted` is `true`
- `role` is still `null` for a brief window

Any component reading `role` before `hydrated` is true will see `null`. Components must gate on `hydrated`, not just `isCompleted`.

---

## Sync Payload — Consent Staleness

`ftueSyncStore` stores `FtueSyncPayload` including consent data. If the app goes offline for days and then syncs, consent data could be stale (user may have changed preferences).

**Fix:** Add `consentAcceptedAt: string` to the sync payload. Backend validates that consent is not older than 7 days before processing.

---

## IndexedDB Version Migration

Stores are named `ftue:draft:v1`, `ftue:completed:v1`, `ftue:sync:v1`. No migration strategy exists for version increments.

If incremented to `v2`, old `v1` data is orphaned — never cleaned up.

**Fix:** Add cleanup logic: when opening `v2`, delete `v1` store data.

---

## Full Storage Strategy (Target State)

| Data Type | Primary | Durable | Cloud | Sync Trigger |
|---|---|---|---|---|
| Demo session data | `demo:kid` localStorage | `demo:kid` IndexedDB | ❌ Never (unless converted) | On explicit conversion |
| FTUE draft | `ftue:draft` localStorage | `ftue:draft:v1` IndexedDB | ❌ Not until complete | — |
| GDPR consent | localStorage | `consentStore` IndexedDB (**required**) | ✅ Via SyncQueue | On reconnect |
| Child profile | localStorage | IndexedDB | ✅ Via SyncQueue | On reconnect |
| Session answers | localStorage (per-answer) | IndexedDB | ✅ On session end | Session complete |
| Subscription status | localStorage (cache) | IndexedDB | ✅ Source of truth in DB | On plan change |

---

## GDPR Offline Rule (Binding)

> Cloud sync is **BLOCKED** until analytics consent is explicitly given.
> Essential consent alone = local storage only.
> A child can play and a parent can see their dashboard entirely offline — sync to cloud happens only when the parent opts in to analytics.

---

## Action Items

| Priority | Action | File | LOC |
|---|---|---|---|
| P1 | Verify offline sync queue consumer for `ftue:complete` events | Sync queue service | Audit |
| P2 | Debounce IndexedDB draft writes (500ms trailing) | `FTUEFlow.tsx` | ~10 |
| P2 | Add `consentAcceptedAt` to `FtueSyncPayload` | `ftueSyncStore.ts`, `FTUEPage.tsx` | ~5 |
| P2 | Block cloud sync until analytics consent given | `SyncQueue`, FTUE completion | ~15 |
| P3 | Add `v1` cleanup when opening `v2` IndexedDB stores | `indexedDbKeyValueStore.ts` | ~10 |
