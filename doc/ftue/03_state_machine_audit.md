# FTUE State Machine Audit
**Source:** `01_FTUE_STATE_MACHINE_AUDIT.md` | **Date:** 2026-05-07

---

## Declared Steps vs Actual Usage

| Step | Rendered? | Reachable? | Notes |
|---|---|---|---|
| `splash` | ✅ | ✅ | Auto-advances to `language` |
| `language` | ✅ | ✅ | After splash |
| `age-gate` | ❌ DEAD | ❌ | Declared in type union, never rendered |
| `role` | ✅ | ✅ | After language |
| `parent-verification` | ✅ | ✅ | After role |
| `privacy-policy` | ✅ | ✅ | After parent-verification |
| `consent` | ✅ | ✅ | After privacy-policy |
| `create-profile` | ❌ DEAD | ❌ | Declared in type union, never rendered |
| `parent-pin` | ✅ | ✅ | After consent |
| `age` | ✅ | ✅ | After parent-pin |
| `avatar` | ✅ | ✅ | After age |
| `parent-setup` | ✅ | ✅ | After avatar |
| `teacher-setup` | ✅ | ✅ | After role (teacher path) |
| `tutorial` | ✅ | ✅ | After parent-setup |
| `complete` | logical only | ✅ | Not rendered — triggers `onComplete` |

**Action:** Remove `age-gate` and `create-profile` from `FTUEStep` union and `stepOrder` array.

---

## Step Sequencing per Role

### Kid and Parent Flows (currently identical — needs fix)
```
splash → language → role → parent-verification → privacy-policy →
consent → parent-pin → age → avatar → parent-setup → tutorial → complete
```

⚠️ A 5-year-old sees the same steps as a parent. Copy and TTS must vary by age. See `AGE_COGNITIVE_PROFILES.md`.

### Teacher Flow
```
splash → language → role → teacher-setup → complete
```
✅ Correct. Short path, no tutorial island, no parent-pin.

---

## Draft Persistence Model

Every state change triggers dual-write:
1. **IndexedDB** (`ftue:draft:v1`) — async, durable
2. **localStorage** (`pequemente_ftue_state`) — sync, fast fallback

Hydration order on mount: IndexedDB → localStorage → initialState.

If draft step is `splash`, `role`, or `language` → reset to `initialState` (no value resuming trivial steps).

### ⚠️ No schema version on draft

Stale drafts from old app versions hydrate silently with missing fields.

**Fix:**
```typescript
interface FTUEState {
  schemaVersion: 2;   // Increment on any interface change. Discard if mismatch.
  // ...rest of fields
}
```

---

## Completion Authority Problem

Two components both write FTUE completion. This is ambiguous and risky.

| Writer | When | What it writes |
|---|---|---|
| `FTUEFlow.handleTutorialComplete` | Tutorial island ends | `pequemente_ftue_completed` + IndexedDB |
| `FTUEPage.persistLocalCompletion` | API response or offline fallback | Same keys |

**Fix:** `FTUEFlow` calls `onComplete(finalState)` only. All persistence moves to `FTUEPage.handleComplete` exclusively.

---

## Dual Demo Flag Problem

`FTUEState.isDemoFlow` and `DemoSessionMetadata.isDemo` can disagree.

**Fix:** Remove `isDemoFlow` from `FTUEState`. Derive it at read time:
```typescript
const isDemoFlow = readDemoSessionMetadata()?.isDemo === true;
```

---

## Action Items

| Priority | Action | File | LOC |
|---|---|---|---|
| P1 | Remove duplicate completion write from `FTUEFlow` | `FTUEFlow.tsx` | ~8 |
| P2 | Remove dead step types from union and stepOrder | `FTUEFlow.tsx` | ~3 |
| P2 | Add `schemaVersion` to `FTUEState` | `FTUEFlow.tsx` | ~10 |
| P2 | Derive `isDemoFlow` from `DemoSessionMetadata` | `FTUEFlow.tsx`, `ftueState.ts` | ~12 |
| P2 | Add age-appropriate copy for kid FTUE steps | Step components | ~20 |
