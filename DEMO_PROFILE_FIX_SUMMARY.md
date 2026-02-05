# Demo Profile Isolation Fix Summary

**Date:** 2026-02-02  
**Issue:** Demo Kid profile appearing on refresh & UI inconsistencies in demo mode

---

## 🔴 Final Problems Identified & Fixed

### 1. Demo Kid profile still appearing on refresh
**Root Cause:** Demo cleanup was happening in React `useEffect` AFTER profiles loaded from localStorage.

**Fix:** Moved demo cleanup to **SYNCHRONOUS module-level code** that runs BEFORE React renders:
```typescript
// At module load (before React component mounts):
const { expired, metadata } = isDemoSessionExpiredOrRefresh();
if (expired && metadata) {
  syncClearDemoLocalData();  // Clears localStorage BEFORE React sees it
  void signOut(auth);        // Fire-and-forget Firebase signout
}
```

### 2. "Login as Guest" showing in demo mode
**Issue:** Redundant - user is already in demo.

**Fix:** Hide the button when `isInDemoMode === true`:
```typescript
{!isInDemoMode && (
  <Button onClick={handleLoginAsGuest}>🎮 Login as Guest</Button>
)}
```

### 3. Demo profiles in localStorage not being cleaned
**Root Cause:** Only metadata was cleared, not the actual profiles in `thinkfeel_profiles`.

**Fix:** Added profile cleanup to `syncClearDemoLocalData()`:
```typescript
const profiles = JSON.parse(localStorage.getItem('thinkfeel_profiles'));
const filtered = profiles.filter(p => !p.id?.startsWith('demo_'));
localStorage.setItem('thinkfeel_profiles', JSON.stringify(filtered));
```

---

## ✅ Architecture Overview

### Execution Order (Critical)
```
1. Browser loads Index.tsx module
2. SYNCHRONOUS: isDemoSessionExpiredOrRefresh() checks if demo expired
3. SYNCHRONOUS: syncClearDemoLocalData() clears all demo data from localStorage
4. ASYNC (fire-and-forget): signOut(auth) + logDemoSessionEnd()
5. React component mounts with CLEAN localStorage
6. usePlayerProfile loads profiles (no demo profiles exist anymore)
7. FTUE shows because ftue_completed was reset
```

### Files Changed
1. **src/pages/Index.tsx**
   - Synchronous demo cleanup at module load
   - Removed useEffect-based async cleanup (too late)
   - Removed `demoCleared` state (not needed)

2. **src/components/game/PlayerProfile.tsx**
   - Hide "Login as Guest" in demo mode
   - Updated help text for demo mode users

3. **src/hooks/usePlayerProfile.ts**
   - Demo profile filtering (backup, but primary cleanup is in Index.tsx)

4. **src/components/ftue/GuestDemoFlow.tsx**
   - Sets `sessionStorage.pequemente_demo_session_active = 'true'` on demo start

---

## 🧪 QA Verification Steps

### Test 1: Refresh clears demo and shows FTUE
1. Start demo as Kid → play game
2. Refresh page (F5)
3. **Expected:**
   - FTUE (onboarding) shows, NOT "Welcome Back" or "Create Profile"
   - Console shows: `[Index] Demo session expired on page load - clearing synchronously`
   - No "Demo Kid" profile in UI

### Test 2: "Login as Guest" hidden in demo mode
1. Start demo as Kid
2. Look at profile screen
3. **Expected:**
   - "Login as Guest" button NOT visible
   - Text shows: "You are in demo mode. Select your profile above to continue playing!"
   - "Demo Parent" and "Demo Teacher" buttons visible

### Test 3: Demo session active within same browser session
1. Start demo as Kid
2. Navigate around the app (don't refresh)
3. Return to profile screen
4. **Expected:**
   - Demo Kid profile still visible (session active)
   - No FTUE shown

### Test 4: Demo timeout (30 min)
1. Start demo
2. Wait 30+ minutes (or manually set `createdAt` to old date)
3. Navigate or refresh
4. **Expected:**
   - Demo session cleared
   - FTUE shows

### Test 5: Firestore logging
1. Start demo → refresh (to expire)
2. Check Firestore `demo_logs` collection
3. **Expected:**
   - `session_started` entry (from demo start)
   - `session_expired` entry (from refresh)

---

## 📊 Impact Analysis

### Affected
- Demo session lifecycle (start, expire, cleanup)
- Profile list display (no orphaned demo profiles)
- UI buttons in demo mode

### Not Affected
- Real user login/profiles
- Parent/Teacher profile creation
- Backend sync
- FTUE for non-demo users

### Risk Level
**LOW** - Changes are defensive and isolated to demo flow.

---

## 🚀 Deployment Checklist

- [x] TypeScript compiles (`tsc -b`)
- [x] Build passes (`npm run build`)
- [x] Demo cleanup happens synchronously before React renders
- [x] "Login as Guest" hidden in demo mode
- [x] Demo profiles cleaned from localStorage on expire
- [ ] Manual QA: Tests 1-5 above

---

## 🔴 Problems Identified

### 1. Demo Kid persisting after demo session ends
- **Root cause:** `localStorage.thinkfeel_profiles` contained old demo profiles (`demo_kid_*`)
- **Symptom:** "Demo Kid" appeared in profile list even after logging in with real account
- **Risk:** Demo data leaking into real user sessions, confusing UX, polluting analytics

### 2. Missing "Create New Profile" button
- **Root cause:** Role gating logic initially blocked anonymous users
- **Symptom:** Fresh users (not logged in) saw only "A parent can add profiles" message
- **Impact:** No way for new users to create a profile without logging in first

---

## ✅ Solutions Implemented

### Fix 1: Demo Profile Isolation (`usePlayerProfile.ts`)

#### A) Demo session validation
- Demo profiles only appear if **current Firebase user email matches stored `demoEmail`**
- Added `getActiveDemoRole()` check that validates:
  1. `pequemente_demo_metadata.isDemo === true`
  2. `pequemente_demo_metadata.demoEmail` exists
  3. `auth.currentUser.email === demoEmail`

#### B) Auto-cleanup of orphaned demo profiles
On mount, `usePlayerProfile` now:
```typescript
// Filter out orphaned demo profiles
const filteredProfiles = localProfiles.filter(p => {
  // Keep non-demo profiles
  if (!p.id.startsWith('demo_')) return true;
  // Keep demo profiles ONLY if we're in an active demo session
  return !!demoRole;
});

// Clean up localStorage if orphaned demos were found
if (!demoRole && filteredProfiles.length !== localProfiles.length) {
  playerRepository.saveProfiles(filteredProfiles.map(fromPlayerProfile));
}
```

#### C) Demo metadata cleared on auth state change (`AuthContext.tsx`)
When a user signs in/out:
```typescript
clearDemoLocalStateIfNotMatchingUser(fbUser);
// Clears:
// - pequemente_demo_metadata
// - pequemente_demo_verified
// - pequemente_demo_policy_accepted
// ... if current user email ≠ demoEmail
```

Also clears demo keys explicitly on `logout()`.

---

### Fix 2: Strict Profile Creation Permissions

#### Permission model (FINAL)
**Only parent or teacher admins can create profiles:**

**PlayerProfile.tsx:**
```typescript
const canCreateChildProfiles = isParent || isTeacher;
```

**usePlayerProfile.ts:**
```typescript
const isParent = user.role === 'parentAdmin' || userType === 'parent-admin';
const isTeacher = user.role === 'teacherAdmin' || userType === 'teacher-admin';

if (!isParent && !isTeacher) {
  throw new Error('Only parents or teachers can create profiles');
}
```

#### UI behavior
- **Parent/Teacher Admin:** Sees "➕ Create New Profile" button
- **Anonymous/Kid/Other:** Sees message: "A parent can add profiles. Continue to play or use Guest/Demo."
- **Teacher:** Sees: "Profiles are managed by parents. Continue to play or open the Teacher portal."

---

## 🧪 QA Verification Steps

### Test 1: Demo Kid does NOT appear after demo session
**Steps:**
1. Run demo flow once (creates `demo_xxx@pequemente.demo` account)
2. Logout
3. Refresh browser (F5)
4. **Expected:** "Demo Kid" profile does NOT appear in profile list

**Why it works:** Demo metadata cleared on logout, and orphaned demo profiles auto-filtered.

---

### Test 2: Demo Kid appears ONLY when logged in as demo user
**Steps:**
1. Start demo flow → Kid → enter email → creates demo account
2. Refresh page
3. **Expected:** "Demo Kid" profile appears (because `auth.currentUser.email === demoEmail`)

---

### Test 3: Switch from demo to real account
**Steps:**
1. Be logged into demo user
2. Logout
3. Login as real user (e.g., your Gmail)
4. **Expected:**
   - Demo Kid disappears from profile list
   - Demo localStorage keys are cleared
   - No demo-only behavior

---

### Test 4: Parent Admin can create profiles
**Steps:**
1. Login as Parent Admin
2. Go to profile screen
3. **Expected:** "➕ Create New Profile" button visible
4. Click → create profile → should succeed

---

### Test 5: Anonymous/non-admin user cannot create profiles
**Steps:**
1. Be logged out (anonymous) or logged in as `freePlayer`
2. Go to profile screen
3. **Expected:**
   - "Create New Profile" button NOT visible
   - Message shown: "A parent can add profiles. Continue to play or use Guest/Demo."
   - Guest/Demo button available

---

### Test 6: Teacher Admin can create profiles
**Steps:**
1. Login as Teacher Admin
2. Go to profile screen
3. **Expected:** "➕ Create New Profile" button visible
4. Click → create profile → should succeed

---

## 📊 Impact Analysis

### Files Changed
1. `src/hooks/usePlayerProfile.ts`
   - Demo profile auto-filtering on load
   - Auto-cleanup orphaned demo profiles
   - Strict parent/teacher permission for `createProfile()`

2. `src/contexts/AuthContext.tsx`
   - `clearDemoLocalStateIfNotMatchingUser()` on auth state change
   - Clear demo keys on logout

3. `src/components/game/PlayerProfile.tsx`
   - Strict role gating: `canCreateChildProfiles = isParent || isTeacher`

### Not Affected
- Backend sync behavior
- Parent dashboard profile management
- FTUE (First Time User Experience) kid profile creation
- Game session saving

### Risk Level
**LOW** - Changes are defensive (filter & clean) and don't break existing features.

---

## 🚀 Deployment Checklist

- [x] TypeScript compiles (`tsc -b`)
- [x] Build passes (`npm run build`)
- [x] No runtime errors in dev server
- [ ] Manual QA: Test 1-6 above (YOU MUST DO THIS)
- [ ] Clear localStorage in production (one-time migration): Remove old `demo_` profiles
- [ ] Monitor analytics: Ensure demo accounts are tagged correctly

---

## 🔮 Future Improvements (Optional)

1. **Visual demo badge:** Add a "🎭 Demo" badge on demo profiles in the UI
2. **Admin clear demo button:** Add dev-only button to clear all demo data
3. **Demo session timeout:** Auto-clear demo metadata after 24h inactivity
4. **Backend demo tracking:** Log demo user actions separately for analytics

---

## ✅ Additional Fix: Demo Mode Button Labels

### Problem
When logged in as a Demo Kid, the "Parent" and "Teacher" buttons showed as regular login buttons, confusing users about whether they lead to demo or real portals.

### Solution
Added demo mode detection in `PlayerProfile.tsx`:

```typescript
// Check if we're in demo mode (demo kid logged in)
const isInDemoMode = (() => {
  try {
    const raw = localStorage.getItem('pequemente_demo_metadata');
    if (!raw) return false;
    const meta = JSON.parse(raw) as { isDemo?: boolean };
    return !!meta?.isDemo;
  } catch {
    return false;
  }
})();
```

### UI Changes
- **Normal mode:** Shows "Parent" and "Teacher" buttons with label "Are you a parent or teacher?"
- **Demo mode:** Shows "Demo Parent" and "Demo Teacher" buttons with label "Try other demo modes:"

### Behavior Changes
- Demo users clicking "Demo Parent" → Updates demo role to `parent` → Navigates to `/parent` (demo view)
- Demo users clicking "Demo Teacher" → Updates demo role to `teacher` → Navigates to `/teacher` (demo view)
- No role permission check for demo users (they can freely explore demo portals)

---

## 📝 Summary

**Before:** Demo profiles persisted across sessions and leaked into real accounts.  
**After:** Demo profiles only appear during active demo sessions and are auto-cleaned when not in demo mode.

**Result:** Clean separation between demo and real user data. ✅

---

## ✅ Demo Session Timeout & Logging (Latest)

### Problem
After demo session, refreshing the page showed "Create Profile" screen instead of FTUE (onboarding).

### Solution: Demo Session Expiry

**File:** `src/pages/Index.tsx`

1. **30-minute timeout:** Demo sessions expire after 30 minutes
2. **Page refresh clears demo:** Any browser refresh or new tab clears demo session
3. **FTUE reset:** When demo expires, FTUE is reset so new users see onboarding

```typescript
const DEMO_SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

function isDemoSessionExpiredOrRefresh() {
  // Checks:
  // 1. Demo older than 30 min → expired
  // 2. sessionStorage flag missing (page refresh) → expired
  // Returns { expired: boolean, metadata: object }
}

async function clearDemoSession(logout) {
  // Clears:
  // - pequemente_demo_metadata
  // - pequemente_demo_verified
  // - pequemente_demo_policy_accepted
  // - Resets FTUE (so user sees onboarding again)
  // - Signs out demo Firebase user
}
```

### Solution: Demo Session Logging to Firestore

**Files:** `src/pages/Index.tsx`, `src/components/ftue/GuestDemoFlow.tsx`

#### On Demo Start (GuestDemoFlow)
```typescript
// Logged to: demo_logs/start_{userId}_{timestamp}
{
  demoEmail,
  originalEmail,
  role: 'kid' | 'parent' | 'teacher',
  action: 'session_started',
  marketingOptIn: boolean,
  userId,
  createdAt
}
```

#### On Demo Expire/Refresh (Index)
```typescript
// Logged to: demo_logs/session_{timestamp}
{
  demoEmail,
  originalEmail,
  role,
  action: 'session_expired',
  createdAt,
  expiredAt: serverTimestamp()
}
```

### SessionStorage Flag
- When demo starts: `sessionStorage.pequemente_demo_session_active = 'true'`
- On page refresh: sessionStorage is cleared (browser behavior)
- Index.tsx checks for missing flag → triggers demo expiry

### Behavior After Fix
1. **User completes demo** → plays for up to 30 min
2. **User refreshes page** → Demo session cleared, FTUE shown
3. **User opens new tab** → Demo session cleared, FTUE shown
4. **30 min timeout** → Demo session cleared automatically
5. **All demo sessions logged** to `demo_logs` collection for marketing

### QA Steps
1. Start demo as Kid
2. Play game
3. Refresh page (F5)
4. **Expected:** FTUE (onboarding) shows, not "Create Profile" screen
5. Check Firestore `demo_logs` collection → should have `session_started` and `session_expired` entries

