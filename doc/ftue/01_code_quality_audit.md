# Code Quality & Tech Debt Audit
**Source:** `07_CODE_QUALITY_AUDIT.md` | **Date:** 2026-05-07

---

## Function Size Violations

Project rule: **≤ 30 lines per function. Cyclomatic complexity ≤ 10.**

| Function | File | Lines | Complexity | Action |
|---|---|---|---|---|
| `FTUEFlow` component | `FTUEFlow.tsx` | ~630 | 14+ branches | Split into 4 files |
| `handleComplete` | `FTUE.tsx` | ~135 | 8+ branches | Extract hook |
| `FTUEPage` component | `FTUE.tsx` | ~400 | 12+ branches | Split into 3 files |
| `PlayerProfile` component | `PlayerProfile.tsx` | ~550 | 10+ branches | Split into 4 files |
| `handleTutorialComplete` | `FTUEFlow.tsx` | ~70 | 6 | Extract |

---

## Recommended File Splits

### `FTUEFlow.tsx` (763 lines → 4 files)
```
useFtueDraft.ts              — draft hydration + persistence hook
useFtueStepHandlers.ts       — all step handler callbacks
FTUEStepRenderer.tsx         — switch/map for rendering current step
FTUEFlow.tsx                 — slim orchestrator (~80 lines)
```

### `FTUE.tsx` / `FTUEPage` (445 lines → 3 files)
```
useFtueRedirects.ts          — 4 redirect decision hooks
useFtueComplete.ts           — completion handler (API + offline fallback)
FTUEPage.tsx                 — slim page that wires hooks (~60 lines)
```

### `PlayerProfile.tsx` (579 lines → 4 files)
```
ProfileSelector.tsx          — profile list + selection UI
ProfileCreator.tsx           — avatar + age + name form
usePortalAccess.ts           — parent/teacher access control logic
DemoModeBar.tsx              — demo-specific buttons (parent/teacher demo, FTUE complete)
```

---

## Type Safety Issues

### 15+ unvalidated `JSON.parse` casts

```typescript
// Current (unsafe):
const meta = JSON.parse(raw) as DemoSessionMetadata;

// Required (safe):
export function parseDemoMetadata(raw: string): DemoSessionMetadata | null {
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    if (parsed.isDemo !== true) return null;
    // Validate required fields
    if (!parsed.role || !parsed.originalRole) return null;
    return parsed as DemoSessionMetadata;
  } catch {
    console.warn('[ftueState] Failed to parse demo metadata');
    return null;
  }
}
```

### `FTUEState` — flat union instead of discriminated union

All role-specific fields are optional on the shared interface. A teacher carries `parentEmail`, `consentSettings`, `parentSettings` — all null.

**Fix (P3):**
```typescript
type FTUEState = FTUEStateBase & (
  | { role: 'parent'; parentEmail: string; consentSettings: ConsentSettings }
  | { role: 'teacher'; teacherEmail: string; teacherName: string }
  | { role: 'kid'; parentEmail: string; consentSettings: ConsentSettings }
  | { role: null }
);
```

---

## 30+ Silent `catch {}` Blocks

```typescript
// Current (dangerous):
} catch {
  // ignore
}

// Required minimum:
} catch (err) {
  console.warn('[FTUEFlow] localStorage write failed:', err);
}

// For critical paths (consent write, completion write):
} catch (err) {
  console.error('[FTUEFlow] Critical write failed:', err);
  toast({ title: 'Storage unavailable', description: 'Check browser settings.' });
  return; // Block progression
}
```

---

## Dead Code

| Code | File | Action |
|---|---|---|
| `FTUEStep = 'age-gate'` | `FTUEFlow.tsx:57` | Delete |
| `FTUEStep = 'create-profile'` | `FTUEFlow.tsx:62` | Delete |
| `FTUEGuard.tsx` | `FTUEGuard.tsx` | Delete (empty file with deprecation comment) |
| `DEMO_CONTINUE_TO_MODES_KEY` | `FTUE.tsx:17` | Delete write. Key has no readers. |
| `pequemente_demo_local_only` write | `GuestDemoFlow.tsx` | Delete. No readers. |

---

## Testing Gaps

### Existing tests found
| File | Coverage |
|---|---|
| `GuestDemoFlow.localFirst.test.tsx` | ✅ Demo session persistence |

### Critical missing tests

| Test | Priority |
|---|---|
| `getDemoSessionRoute` returns correct route per `originalRole` | P0 |
| `handleParentAccess` does not corrupt `originalRole` | P0 |
| `FTUEPage` redirect priority chain (4 competing redirects) | P1 |
| `FTUEFlow` step sequencing (kid vs parent vs teacher) | P1 |
| `useFtueCompletion` hydration with missing IndexedDB | P1 |
| `clearDemoSessionState` clears all 8 expected keys | P2 |
| Draft schema migration (stale draft discard on version mismatch) | P2 |
| Consent blocked until IndexedDB write succeeds | P1 |

---

## Action Items by Priority

| Priority | Action | File(s) | LOC |
|---|---|---|---|
| P1 | Extract `FTUEFlow` (763 lines → 4 files) | `FTUEFlow.tsx` | ~100 refactor |
| P1 | Extract `FTUEPage` (445 lines → 3 files) | `FTUE.tsx` | ~60 refactor |
| P1 | Extract `PlayerProfile` concerns (579 lines → 4 files) | `PlayerProfile.tsx` | ~80 refactor |
| P1 | Add `parseDemoMetadata` with runtime validation | `ftueState.ts` | ~20 |
| P1 | Write P0 regression tests | New test file | ~60 |
| P1 | Write P1 missing tests | New test files | ~100 |
| P2 | Replace 30+ silent `catch {}` with `console.warn` | All FTUE files | ~30 |
| P2 | Delete dead code (guard, step types, dead key writes) | Multiple | ~10 |
| P2 | Move completion write authority to `FTUEPage` only | `FTUEFlow.tsx` | ~15 |
| P3 | Discriminated union for `FTUEState` | `FTUEFlow.tsx` | ~30 |
