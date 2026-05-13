# FTUE Bug — P0 Root Cause & Fix
**Date:** 2026-05-07 | **Resolved:** 2026-05-10
**Status:** ✅ FIXED — Sprint 0 implemented and all 15 regression tests pass. See `SPRINT_TRACKER.md`.

---

## Symptom

Clicking **"Complete FTUE Setup"** from a demo profile routes to:
```
http://localhost:8080/parent   ← WRONG
```
Instead of continuing the FTUE onboarding journey.

---

## Code Path Trace

### 1. Button location
**File:** `apps/web/src/components/game/PlayerProfile.tsx` line 437
```tsx
{isInDemoMode && (
  <Button onClick={handleCompleteFtue} variant="outline">
    ✨ Complete FTUE Setup
  </Button>
)}
```

### 2. Handler fires
**File:** `PlayerProfile.tsx` line 112–114
```tsx
const handleCompleteFtue = () => {
  navigate('/ftue?reentry=demo', { replace: true });
};
```

### 3. FTUE.tsx reads mutated role
**File:** `apps/web/src/pages/FTUE.tsx` line 29–42
```tsx
function getDemoSessionRoute() {
  const raw = localStorage.getItem('pequemente_demo_metadata');
  const role = JSON.parse(raw).role ?? null;
  if (role === 'parent') return '/parent';   // ← BUG FIRES HERE
  if (role === 'teacher') return '/teacher';
  if (role === 'kid') return '/';
  return null;
}
```

### 4. Root mutation — PlayerProfile.handleParentAccess
**File:** `PlayerProfile.tsx` line 217–231
```tsx
if (isInDemoMode) {
  const meta = JSON.parse(raw);
  meta.role = 'parent';  // ← DESTROYS original identity
  localStorage.setItem('pequemente_demo_metadata', JSON.stringify(meta));
  navigate('/parent', { replace: true });
}
```

---

## Root Cause

**`DemoSessionMetadata.role` is mutable and serves two conflicting purposes:**
1. Original persona identity — "I started this demo as a kid"
2. Current view mode — "I am currently viewing the parent dashboard"

When `handleParentAccess` writes `meta.role = 'parent'`, the original identity is permanently destroyed. All subsequent routing reads the mutated value.

---

## Mutation Chain

```
1. User starts demo as KID        →  meta.role = 'kid'
2. User clicks "Demo Parent"      →  meta.role = 'parent'  ← MUTATED
3. User clicks "Complete FTUE"    →  navigate('/ftue?reentry=demo')
4. FTUE.tsx reads meta.role       →  'parent'  ← WRONG
5. getDemoSessionRoute()          →  '/parent'
6. User lands on /parent          →  Never sees FTUE
```

---

## Surgical Fix (~16 lines total)

### Fix 1 — Add `originalRole` to `DemoSessionMetadata` type
**File:** `apps/web/src/components/ftue/ftueState.ts`
```typescript
interface DemoSessionMetadata {
  isDemo?: boolean;
  role?: DemoSessionRole;
  originalRole?: DemoSessionRole;   // ADD — immutable, set once at creation
  currentView?: DemoSessionRole;    // ADD — mutable view tracker
  localOnly?: boolean;
  createdAt?: string;               // ADD
  // ...existing fields
}
```

### Fix 2 — Set `originalRole` at demo creation
**File:** `GuestDemoFlow.tsx` — inside `persistDemoSession`
```typescript
const demoMetadata = {
  isDemo: true,
  role,
  originalRole: role,   // ADD — never overwrite this
  currentView: role,    // ADD — safe to mutate
  createdAt: new Date().toISOString(),
  // ...rest
};
```
Same fix in `DevFtuePanel.tsx` — inside `setDemoPersona`.

### Fix 3 — Stop mutating `meta.role` in PlayerProfile
**File:** `PlayerProfile.tsx` — `handleParentAccess` and `handleTeacherAccess`
```typescript
// BEFORE:
meta.role = 'parent';

// AFTER:
meta.currentView = 'parent';  // DO NOT touch meta.role
```

### Fix 4 — Read `originalRole` in routing
**File:** `ftueState.ts` — `getDemoSessionRoute`
```typescript
const role = meta.originalRole ?? meta.role ?? null;
```

### Fix 5 — Delete duplicate functions in FTUE.tsx
**File:** `FTUE.tsx`
- Delete local `getDemoSessionRoute()` (lines 29–42)
- Delete local `isDemoSessionActive()` (lines 19–27)
- Import both from `ftueState.ts`

---

## Future-Proof Architecture

```typescript
interface DemoSessionMetadata {
  isDemo: true;
  identity: {
    readonly originalRole: 'kid' | 'parent' | 'teacher';  // NEVER mutated
    readonly createdAt: string;
    readonly age: number;
  };
  viewState: {
    currentView: 'kid' | 'parent' | 'teacher';  // freely mutated by UI
  };
}
```

**Invariant:** `getDemoSessionRoute()` reads `identity.originalRole`. UI handlers write `viewState.currentView`. These are structurally separate — no handler can corrupt routing decisions.

---

## Regression Tests Required

**File:** `apps/web/src/__tests__/ftue/demoRouting.test.ts`

```typescript
describe('getDemoSessionRoute — originalRole takes precedence', () => {
  it('routes kid to / even if role was mutated to parent')
  it('routes kid to / even if role was mutated to teacher')
  it('routes parent to /parent when originalRole is parent')
  it('routes teacher to /teacher when originalRole is teacher')
  it('falls back to role when originalRole absent (backward compat)')
  it('returns null when localStorage is empty')
  it('returns null when metadata is corrupt JSON')
});

describe('PlayerProfile — role mutation prevention', () => {
  it('handleParentAccess sets currentView not role')
  it('handleTeacherAccess sets currentView not role')
});
```

---

## Smoke Test Checklist (5 Scenarios)

```
A. Kid demo → visits parent view → clicks "Complete FTUE Setup"
   EXPECTED: lands on /ftue, NOT /parent

B. Kid demo → visits teacher view → clicks "Complete FTUE Setup"
   EXPECTED: lands on /ftue, NOT /teacher

C. Parent demo → clicks "Complete FTUE Setup"
   EXPECTED: lands on /parent (correct for parent originalRole)

D. Hard refresh mid-demo → clicks "Complete FTUE Setup"
   EXPECTED: still routes correctly

E. Old session without originalRole (backward compat)
   EXPECTED: falls back to role field, no crash
```
