# QUICK REFERENCE: FTUE Demo Kid "Complete FTUE Setup" Fix

## The Fix (TL;DR)

**Problem**: Clicking "✨ Complete FTUE Setup" → redirect loop back to `/`

**Solution**: Properly reset demo state before navigating to real FTUE

**Files Changed**:
1. `apps/web/src/components/ftue/ftueState.ts` - Added `startKidFtueFromDemo()`
2. `apps/web/src/components/game/PlayerProfile.tsx` - Updated `handleCompleteFtue()`

---

## Code Changes

### Change 1: ftueState.ts

**Add this function**:
```typescript
export async function startKidFtueFromDemo(options?: { language?: string; age?: number }): Promise<void> {
  clearDemoSessionState();
  resetFTUE();

  const draft = {
    currentStep: 'language',
    role: FtueRole.Kid,
    isDemoFlow: false,  // ← KEY: Real FTUE, not demo
    parentEmail: null,
    parentName: null,
    consentSettings: null,
    language: options?.language ?? 'en',
    age: options?.age ?? 6,
    ageGroup: '5-7',
    avatar: null,
    parentSettings: null,
    tutorialCompleted: false,
    parentPinSet: false,
  };

  try {
    browserStorageAdapter.removeItem(COMPLETED_KEY);
    browserStorageAdapter.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }

  await ftueDraftStore.save(draft);
  await ftueCompletionStore.clear();
}
```

### Change 2: PlayerProfile.tsx

**Update this function**:
```typescript
// OLD (Broken):
const handleCompleteFtue = () => {
  navigate('/ftue?reentry=demo', { replace: true });
};

// NEW (Fixed):
const handleCompleteFtue = async () => {
  try {
    const demoMetaRaw = localStorage.getItem('pequemente_demo_metadata');
    const demoMeta = demoMetaRaw ? JSON.parse(demoMetaRaw) as { role?: string; age?: number } : null;
    const demoRole = demoMeta?.role;
    const demoAge = demoMeta?.age ?? 6;

    if (demoRole === 'kid') {
      await startKidFtueFromDemo({ age: demoAge });
      navigate('/ftue', { replace: true });
    } else {
      navigate('/ftue', { replace: true });
    }
  } catch (err) {
    console.error('[PlayerProfile] handleCompleteFtue failed:', err);
    toast({
      title: 'Error',
      description: 'Failed to start setup. Please try again.',
      variant: 'destructive',
    });
  }
};
```

**Also add import**:
```typescript
import { startKidFtueFromDemo } from '@/components/ftue/ftueState';
```

---

## Testing Checklist

Run these tests to verify:
```bash
# E2E test
npm run test:e2e -- e2e/ftue-complete-flow.spec.ts

# Build check
npm run build

# Type check
npx tsc --noEmit
```

---

## Expected Result

**Before Fix**:
```
DevFtuePanel "Kid Demo demo" → complete demo → profile screen
  → Click "Complete FTUE Setup" → STUCK/redirect to /
```

**After Fix**:
```
DevFtuePanel "Kid Demo demo" → complete demo → profile screen
  → Click "Complete FTUE Setup" → Real FTUE flow (language selection)
```

---

## Why This Works

| Component | Purpose |
|-----------|---------|
| `clearDemoSessionState()` | Removes demo metadata (isDemo, role, age, etc.) |
| `resetFTUE()` | Clears ftue_completed and ftue_state markers |
| Fresh draft with `isDemoFlow: false` | Signals real FTUE, enables account creation |
| Clean navigation `/ftue` | No invalid query parameters |
| Error handling | Toast feedback if something fails |

---

## Key Properties

✅ **Offline**: No Firebase, works locally  
✅ **Type-Safe**: Full TypeScript  
✅ **Error-Proof**: Try/catch + proper cleanup  
✅ **Age-Aware**: Preserves age from demo  
✅ **Pattern-Matched**: Mirrors `startParentFtueFromDemo()`  

---

## Deployment

After applying changes:

1. ✅ Code review
2. ✅ Build passes (`npm run build`)
3. ✅ E2E test passes (`npm run test:e2e`)
4. ✅ Deploy to staging
5. ✅ Manual QA: Test full demo kid flow
6. ✅ Deploy to production
7. ✅ Monitor for any errors

---

## Rollback Plan

If issues arise:
1. Revert both file changes
2. Old code remains functional (button just navigates back to FTUE)
3. End users just see repeated option to click button
4. No data loss or corruption possible

---

## Debugging

If issues occur, check:

```javascript
// Browser console
localStorage.getItem('pequemente_demo_metadata')     // Should be null after fix
localStorage.getItem('pequemente_ftue_completed')    // Should be null
localStorage.getItem('pequemente_ftue_state')       // Should have fresh draft
localStorage.getItem('pequemente_ftue_state').isDemoFlow  // Should be false
```

Look for console logs:
```
[PlayerProfile] handleCompleteFtue failed: ...
[FTUE] rendering FTUEFlow ...
[FTUE] mount check ...
```

---

## Documentation

Full details in:
- `ARCHITECTS_FIX_SUMMARY.md` - Executive overview
- `FTUE_COMPLETE_DEMO_KID_FIX.md` - Detailed analysis
- `FIX_VALIDATION_REPORT.md` - Testing strategy

---

## Questions?

**What if button click still causes loop?**
- Check if import is correct in PlayerProfile.tsx
- Verify ftueState.ts function is exported
- Check browser console for errors

**What if demo metadata doesn't clear?**
- Check browserStorageAdapter is working
- Verify localStorage.clear() not called elsewhere
- Check IndexedDB is readable

**What if age context lost?**
- Verify demoMeta?.age is parsed correctly
- Check fallback to 6 works
- Verify age persists in fresh FTUE draft

**Is this backward compatible?**
- Yes! Old FTUE flows unaffected
- Only affects this specific button click
- Safe to deploy anytime

