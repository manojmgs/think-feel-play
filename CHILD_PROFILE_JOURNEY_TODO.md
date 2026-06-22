# Child Profile & Child Journey — TODO

> Focused working board for the **child profile lifecycle** and the **kid's play journey**
> (select child → start playing → session → reflection). Keep this file updated as we go.
>
> Status legend: ✅ done · 🔄 in progress · ⬜ not started · 🐞 known bug

Last updated: 2026-06-22

---

## 0) Active focus — "How does a selected kid start playing?"

The end-to-end journey we are stabilizing:

```text
Parent dashboard → pick child → Home
  → "Who's playing?" child list (profile picker)
  → tap child
  → first-session onboarding (new child) OR mode-select (returning child)
  → play session → reflection → results → home
```

---

## 1) Immediate bugs

- ✅ **Child list never appeared after Home.** Root cause: the first-session guard
  (`renderThinkFeelGuardView`) ran *before* the profile picker and fired whenever a
  `currentProfile` was auto-resolved on mount, dropping the kid straight into onboarding
  for whichever profile was persisted — so the "Who's playing?" list was skipped.
  Fix: the guard no longer pre-empts the picker while `gamePhase === 'profile'`
  (`apps/web/src/components/game/ThinkFeelGameView.tsx`). Picker shows first; onboarding
  fires only *after* a child is explicitly selected.
- ⬜ **Verify live in browser**: parent → select kid → Home → child list shows → tap kid →
  play. (Blocked locally by offline-auth bounce to /login; verify on deployed preview.)
- ✅ **Picker showed "Create Profile" / rerouted to `/` despite existing children.**
  (commit 6d2bfd3) Two root causes: (1) `commitCanonicalProfiles` early-returned without
  calling `setProfiles` when the repository already matched the deduped list — on mount
  React state is empty, so the picker stayed empty and `useProfileMode(0)` rendered
  'create'. Fixed by always syncing React state via an equality-guarded setter and only
  persisting to the repo when it changed. (2) Null `user` (offline/unresolved auth) crashed
  `ThinkFeelGameView`, `TeacherEntryGuard`, `roleService.hasRole`, `useParentAccess`,
  preventing the picker from mounting — made all four null-safe. Verified end-to-end in
  browser: picker lists TestKid/Maya/Leo → tap TestKid → advances into the session.
  Regression test: `apps/web/src/hooks/profile/useProfileIdentity.commit.test.ts`.
- ⬜ **Parent "Home" button affordance**: button only navigates to `/` when `hasChildren`.
  Confirm it visibly reads as "go to child play area" (tooltip/label), not ambiguous.

## 2) Child selection / handoff

- ⬜ **Explicit dashboard → play handoff**: when a parent selects a kid in the dashboard
  and presses Home, optionally pre-select that kid in the picker (highlight) instead of a
  cold list. (Currently the picker lists all children with no pre-highlight.)
- ⬜ **Single-child fast path**: if there is exactly one child, consider auto-advancing the
  picker to that child (still surface a visible "switch child" affordance).
- ⬜ **"Switch profile" from mode-select** returns to the picker (verify `onSwitchProfile`
  → `gamePhase='profile'` works after the guard change).

## 3) First-session onboarding journey

- ⬜ Confirm `ChildFirstSessionFlow` runs once per child (keyed by
  `buildFirstSessionDoneKey(profileId)`) and correctly advances to `mode-select`.
- ⬜ Age-appropriate gating in the first session uses DOB-derived age (see data model below).

## 4) Child profile data model (foundation) — ✅ landed

- ✅ DOB canonical (`date_of_birth`), age + age_band derived (`ageFromDob`,
  `getAgeBandFromAge`). Gamified month/year birthday picker in `EditChildProfileModal`.
- ✅ One canonical create/edit modal; parent add-child routes through it.
- ⬜ **FTUE age step still a slider** (`AgeSelection.tsx`), not DOB — migrate to a birthday
  step so the FTUE-created child persists exact DOB. (Compliance-critical flow — scope carefully.)
- ⬜ **ParentQuestionManager** still persists children via a separate local store
  (`parentQuestionService`) instead of the cloud `child_profiles` path — unify source of truth.

## 5) Cross-device + DB sync (foundation) — ✅ landed

- ✅ Delete removes from local **and** cloud with tombstone + retry (no resurrection).
- ✅ Create/update queue a retry on failure (no lost writes).
- ✅ Multi-device convergence: force-flush on `online` + tab focus (throttled); "Sync Now"
  flushes both game progress and the profile CRUD queue.
- ⬜ **(Optional) true realtime**: Supabase Realtime subscription on `child_profiles` for
  instant two-way push between simultaneously-open devices. (Larger, separate task.)

## 6) Validation / tests to add

- ⬜ Test: at `gamePhase === 'profile'` the picker renders even when `currentProfile` is set
  and its first session is not done (guards the just-fixed regression).
- ⬜ Test: selecting a child advances to `mode-select` and persists
  `pequemente_current_profile_id`.
- ⬜ E2E (Playwright): parent → pick kid → Home → child list → tap kid → first session.

---

### Notes / source-of-truth pointers

- Profile picker UI: `apps/web/src/components/game/player/ProfileSelector.tsx`
  (rendered by `PlayerProfile` at `gamePhase === 'profile'`).
- Picker vs onboarding decision: `apps/web/src/components/game/ThinkFeelGameView.tsx`
  (guard now gated on `gamePhase`).
- Current-profile persistence: `selectProfile` in
  `apps/web/src/hooks/profile/useProfileCRUD.ts` → `pequemente_current_profile_id`;
  resolved on mount by `apps/web/src/hooks/profile/resolveInitialCurrentProfile.ts`.
