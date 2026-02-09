# FTUE Completion Routing (Kid / Parent / Teacher)

This document is the *source-of-truth* mapping of **FTUE completion → next route** for the three roles.

> **PWA note (important):** FTUE state and completion are now **offline-resumable**.
> - Draft (in-progress FTUE): **IndexedDB** primary + localStorage fallback
> - Completion marker: **IndexedDB** fallback + localStorage fast-path

## 0) Route table (where the app can go)

**File:** `src/App.tsx`

```tsx
// src/App.tsx
<Route path="/" element={<Index />} />
<Route path="/teacher" element={<TeacherDashboard />} />
<Route path="/parent" element={<ParentDashboard />} />
<Route path="/ftue" element={<FTUEPage />} />
```

---

## 1) FTUE required vs completed (the gate)

### Contract
FTUE is considered **required** when:
- there is **no current profile**, AND
- the user is **not completed** (completion marker is false)

### Completion source-of-truth (PWA-safe)
Completion is resolved in this order:
1) `localStorage['pequemente_ftue_completed'] === 'true'` (fast)
2) `IndexedDB(ftue:completed:v1)` via `ftueCompletionStore` (durable fallback)

**Source of truth:**
- `src/hooks/useFtueCompletion.ts`
- `src/hooks/usePlayerProfile.ts`

```ts
// src/hooks/useFtueCompletion.ts
// 1) localStorage fast-path
// 2) IndexedDB fallback (ftueCompletionStore)

// src/hooks/usePlayerProfile.ts
const { hydrated: ftueCompletionHydrated, isCompleted: ftueIsCompleted } = useFtueCompletion();

const isAuthenticated = !!auth.currentUser && user?.role !== 'anonymous';

// Gate is hydration-aware to avoid false FTUE after localStorage clears.
const gateReady = profilesHydrated && ftueCompletionHydrated;

const ftueRequired = isAuthenticated
  ? (gateReady && currentProfile === null && !ftueIsCompleted)
  : (ftueCompletionHydrated && currentProfile === null && !ftueIsCompleted);
```

**Key files:**
- `src/hooks/useFtueCompletion.ts`
- `src/services/storage/ftueCompletionStore.ts`

---

## 2) Root shell (`/`) behavior: game shell vs FTUE redirect

**File:** `src/pages/Index.tsx`

### 2.1 Parent one-time redirect flag (post-FTUE routing)
Parent routing is handled via a one-time redirect flag checked *immediately*.

```ts
// src/pages/Index.tsx
const parentFtueRedirect = (() => {
  try {
    return localStorage.getItem('pequemente_parent_ftue_redirect');
  } catch {
    return null;
  }
})();

useEffect(() => {
  if (parentFtueRedirect === 'true') {
    localStorage.removeItem('pequemente_parent_ftue_redirect');
    navigate('/parent', { replace: true });
  }
}, [parentFtueRedirect, navigate]);
```

### 2.2 Deterministic FTUE redirect (hydration-gated)
`Index` redirects to `/ftue` only when `usePlayerProfile()` says FTUE is required.
`ftueRequired` is already hydration-gated (profiles + completion hydration), so this avoids redirect loops.

```ts
// src/pages/Index.tsx
useEffect(() => {
  if (profilesHydrated && ftueRequired) {
    navigate('/ftue', { replace: true });
  }
}, [profilesHydrated, ftueRequired, navigate]);
```

### 2.3 Post-FTUE: game shell + teacher guard
```tsx
// src/pages/Index.tsx
<TeacherEntryGuard />
<ThinkFeelGame />
```

---

## 3) Explicit FTUE route (`/ftue`) behavior

**File:** `src/pages/FTUE.tsx`

### 3.1 Completion hydration prevents “stuck in FTUE” after localStorage clears
`/ftue` uses `useFtueCompletion()` and waits for hydration. If completion is true and FTUE is not required, it redirects home.

```ts
// src/pages/FTUE.tsx
const { hydrated: completionHydrated, isCompleted: isCompletedHydrated } = useFtueCompletion();

useEffect(() => {
  if (!completionHydrated) return;
  if (!ftueRequired && isCompletedHydrated) {
    navigate('/', { replace: true });
  }
}, [completionHydrated, ftueRequired, isCompletedHydrated, navigate]);
```

### 3.2 Authenticated users skip FTUE (and persist completion durably)
```ts
// src/pages/FTUE.tsx
useEffect(() => {
  if (isAuthenticated) {
    localStorage.setItem('pequemente_ftue_completed', 'true');
    void ftueCompletionStore.set({ completed: true, completedAtIso: new Date().toISOString(), role: 'authenticated' });
    navigate('/', { replace: true });
  }
}, [isAuthenticated, navigate]);
```

---

## 4) FTUEFlow: what “complete” means, and what gets persisted

**File:** `src/components/ftue/FTUEFlow.tsx`

### 4.1 Draft persistence (offline resume)
Draft is persisted to:
- IndexedDB: `ftue:draft:v1` (primary)
- localStorage: `pequemente_ftue_state` (fallback)

**Files:**
- `src/services/storage/ftueDraftStore.ts`
- `src/services/storage/indexedDbKeyValueStore.ts`

### 4.2 Completion persistence (durable)
On completion (demo complete OR tutorial complete):
- `localStorage['pequemente_ftue_completed']='true'`
- `IndexedDB(ftue:completed:v1)` via `ftueCompletionStore`

```ts
// src/components/ftue/FTUEFlow.tsx
localStorage.setItem('pequemente_ftue_completed', 'true');
void ftueCompletionStore.set({ completed: true, completedAtIso: new Date().toISOString(), role: finalState.role });
```

### 4.3 Parent continuation: PIN setup enables parent portal locally
```ts
// src/components/ftue/FTUEFlow.tsx
if (state.role === 'parent' || consentIsParentGuardian || storedConsentIsParentGuardian) {
  localStorage.setItem('pequemente_parent_portal_enabled', 'true');
}
```

### 4.4 Final step avoids stale closure (explicit finalState)
```ts
// src/components/ftue/FTUEFlow.tsx
const finalState: FTUEState = { ...state, tutorialCompleted: true, currentStep: 'complete' };
updateState({ tutorialCompleted: true, currentStep: 'complete' });
onComplete(finalState);
```

---

## 5) Teacher routing (post-FTUE)

Teachers are routed to `/teacher` via an entry guard (safety net).

**File:** `src/components/auth/TeacherEntryGuard.tsx`

```ts
// src/components/auth/TeacherEntryGuard.tsx
const isTeacherAdmin = user.role === 'teacherAdmin' || user.userType === 'teacher-admin';
const isCollegeAdmin = user.role === 'collegeAdmin' || user.userType === 'college-admin';

if (isTeacherAdmin || isCollegeAdmin) {
  if (location.pathname.startsWith('/teacher')) return;
  navigate('/teacher', { replace: true });
}
```

---

## 6) Role → route matrix (what happens when FTUE completes)

### Kid
- **FTUE complete event**: completion marker is written (localStorage + IndexedDB).
- **At `/ftue`**: if avatar chosen and there are no profiles, a kid profile is created, then navigates to `/`.
- **Result**: kid sees the game shell at `/`.

**Code anchors:**
- `src/pages/FTUE.tsx` (kid profile creation + navigate `/`)
- `src/hooks/usePlayerProfile.ts` (hydration-gated ftueRequired)

### Parent
- **FTUE complete event**: completion marker is written (localStorage + IndexedDB).
- **At `/ftue`**: parent sets a one-time redirect flag and is navigated to `/parent`.
- **Also**: `/` honors `pequemente_parent_ftue_redirect` as a safety net if parent completes from a different entry point.

**Code anchors:**
- `src/pages/FTUE.tsx` (parent navigate `/parent`)
- `src/pages/Index.tsx` (redirect flag consumption)

### Teacher
- **FTUE complete event**: completion marker is written (localStorage + IndexedDB).
- **At `/ftue`**: routes directly to `/teacher`.
- **Safety net**: authenticated teacher/college admins are still redirected by `TeacherEntryGuard`.

---

## 7) Reset behavior (dev / demo)

**File:** `src/components/ftue/ftueState.ts`

Reset clears:
- localStorage draft + completed
- IndexedDB draft + completion

```ts
// src/components/ftue/ftueState.ts
void ftueDraftStore.clear();
void ftueCompletionStore.clear();
```
