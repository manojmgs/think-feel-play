# Manual QA Testing Flow - Demo Kid Login

**Time Required**: 10-15 minutes
**Credentials Needed**: None (guest access)
**Environment**: Local development or staging

---

## Setup (2 minutes)

### Option 1: Using Docker Compose (Recommended)
```bash
# Start Firebase emulator in docker-compose
docker-compose up -d pequemente-firebase

# In another terminal, start the app
npm run dev

# The app should be available at http://localhost:5173
```

### Option 2: Using Local Emulator
```bash
# If not using docker, start Firebase emulator directly
firebase emulators:start

# In another terminal, start the app
VITE_FIREBASE_USE_EMULATOR=true npm run dev
```

### Option 3: Production Build
```bash
# Build and serve production build
npm run build
npm run preview

# App available at http://localhost:4173
```

---

## Test Execution (10 minutes)

### Test 1: Demo Kid Login (Primary Test)

**Start Time**: ___________

1. **Open Application**
   - [ ] Navigate to http://localhost:5173 (or your test URL)
   - [ ] See login page with "Guest Login" button
   - [ ] Note the time

2. **Click Guest Login**
   - [ ] Click "Guest Login" or "Try as Demo" button
   - [ ] See role selection page (Kid, Teacher, Parent icons)

3. **Select Kid Role**
   - [ ] Click "Kid" icon/button
   - [ ] See email entry form
   - [ ] "No password needed for demo" message visible

4. **Enter Email**
   - [ ] Click email input field
   - [ ] Type: `demokid_001_$(date).example.com` (or any unique email)
   - [ ] Example: `demokid_001_2026_02_02@example.com`
   - [ ] Verify email format is valid (shows green checkmark or no error)

5. **Submit Demo Request**
   - [ ] Click "🚀 Start Demo" button
   - [ ] **CRITICAL**: Watch for screen hang
     - Should see "✨ Creating account..." message
     - Should NOT freeze/hang

6. **Monitor Creation Process**
   - [ ] **Timing**: Should complete in 2-3 seconds max
   - [ ] **Console Check** (F12):
     - No `ERROR` messages
     - Should see: `[GuestDemoFlow] Created demo account: demokid_001@example.com`
     - No network errors
   - [ ] **Toast Message**: Success toast appears ("Demo account created! 🎉")

7. **Verify Success**
   - [ ] Screen is responsive (not frozen)
   - [ ] Redirected to kid dashboard within 3 seconds
   - [ ] Can see game options or demo kid content
   - [ ] Stop time: ___________
   - [ ] **Duration**: Should be ≤ 3 seconds

**Result**: 
- [ ] ✅ PASS (No hang, instant creation)
- [ ] ❌ FAIL (Screen hung or took > 5 seconds)
- [ ] ⚠️ PARTIAL (Some issues but account created)

---

### Test 2: Demo Teacher Login (Regression Check)

**Start Time**: ___________

1. [ ] Go back to login page (click logout or back button)
2. [ ] Click "Guest Login"
3. [ ] Select "Teacher" role
4. [ ] Enter email: `demoteacher_001@example.com`
5. [ ] Click "Start Demo"
6. [ ] **Verify**: No screen hang, redirects in ≤ 3 seconds
7. [ ] Check teacher dashboard loads
8. [ ] Stop time: ___________

**Result**: 
- [ ] ✅ PASS
- [ ] ❌ FAIL
- [ ] ⚠️ PARTIAL

---

### Test 3: Demo Parent Login (Regression Check)

**Start Time**: ___________

1. [ ] Go back to login page
2. [ ] Click "Guest Login"
3. [ ] Select "Parent" role
4. [ ] Enter email: `demoparent_001@example.com`
5. [ ] Click "Start Demo"
6. [ ] **Verify**: No screen hang, redirects in ≤ 3 seconds
7. [ ] Check parent dashboard loads
8. [ ] Stop time: ___________

**Result**: 
- [ ] ✅ PASS
- [ ] ❌ FAIL
- [ ] ⚠️ PARTIAL

---

## Verification Steps (3 minutes)

### Browser Console Check
```
Press: F12 → Console tab

Look for:
✅ "[GuestDemoFlow] Created demo account: demokid_001@example.com"
✅ No error messages starting with "Error:" or "ERROR"
✅ No "Failed to create profile" messages
❌ No "sendEmailVerification failed" messages (email should be skipped)
❌ No network timeouts
```

### LocalStorage Check
```
Press: F12 → Application → LocalStorage → http://localhost:5173

Look for:
✅ pequemente_demo_verified = "true"
✅ pequemente_demo_policy_accepted = "true"
✅ pequemente_demo_metadata contains:
   - email: "demokid_001@example.com"
   - role: "kid"
   - isDemo: true
```

### Firestore Check (If accessible)
```
Go to: http://localhost:4000/firestore (Firebase Emulator UI)
Or: Firebase Console → Firestore

Navigate to: users/{uid_of_demo_account}

Verify document has:
✅ displayName: "Demo Kid"
✅ role: "freePlayer"
✅ userType: "player"
✅ subscriptionStatus: "inactive"
```

### Network Tab Check
```
Press: F12 → Network tab

Observations:
✅ Should see requests to:
   - /api/v1/users (account creation)
   - Firebase auth endpoints
❌ Should NOT see hanging requests
❌ Should NOT see failed email requests
✅ All requests should complete in < 3 seconds
```

---

## Edge Cases to Test (Optional, 5 minutes)

### Test 4: Duplicate Email
1. [ ] Try creating demo with same email twice
2. [ ] **Expected**: Error message "This email may already be in use"
3. [ ] [ ] ✅ PASS / [ ] ❌ FAIL

### Test 5: Invalid Email Format
1. [ ] Enter email without "@": `demokid`
2. [ ] Click "Start Demo"
3. [ ] **Expected**: Toast error "Please enter a valid email address"
4. [ ] [ ] ✅ PASS / [ ] ❌ FAIL

### Test 6: Empty Email
1. [ ] Leave email field empty
2. [ ] Click "Start Demo"
3. [ ] **Expected**: Toast error "Please enter a valid email address"
4. [ ] [ ] ✅ PASS / [ ] ❌ FAIL

---

## Regression Tests (Optional, 5 minutes)

### Test 7: Normal Email Signup (Not Demo)
1. [ ] Go to Sign Up page (not Guest Login)
2. [ ] Create account with real credentials
3. [ ] [ ] Account should be created
4. [ ] [ ] Email verification should be attempted (if email service configured)
5. [ ] [ ] ✅ PASS / [ ] ❌ FAIL

### Test 8: Existing User Login
1. [ ] Go to Login page
2. [ ] Enter existing user credentials
3. [ ] [ ] Should login successfully
4. [ ] [ ] Should redirect to dashboard
5. [ ] [ ] ✅ PASS / [ ] ❌ FAIL

---

## Performance Measurements

| Test Case | Start Time | End Time | Duration | Max Duration | Status |
|-----------|-----------|----------|----------|--------------|--------|
| Demo Kid | _______ | _______ | ____s | 3s | [ ] ✅ / [ ] ❌ |
| Demo Teacher | _______ | _______ | ____s | 3s | [ ] ✅ / [ ] ❌ |
| Demo Parent | _______ | _______ | ____s | 3s | [ ] ✅ / [ ] ❌ |

---

## Issues Found

**Issue #1**
- [ ] Type: Screen hang / Error / Performance / Other: _______
- [ ] Reproduction Steps: 
  
  ___________________________________________________________________
  
- [ ] Expected: 
  
  ___________________________________________________________________
  
- [ ] Actual: 
  
  ___________________________________________________________________
  
- [ ] Screenshots/Logs: [Attach files]

**Issue #2**
- [ ] Type: _________________________________
- [ ] Details: 
  
  ___________________________________________________________________

---

## Overall Test Summary

### Test Results
- **Total Tests Executed**: ___ / 8
- **Passed**: ___ 
- **Failed**: ___
- **Partial**: ___

### Primary Objective (Demo Kid No Hang)
- [ ] ✅ PASS - Demo kid account creation is instant (≤3 seconds), no screen hang
- [ ] ❌ FAIL - Screen still hangs or takes too long
- [ ] ⚠️ NEEDS INVESTIGATION - Mixed results

### Secondary Objectives
- [ ] ✅ All 3 demo roles (kid, teacher, parent) work
- [ ] ✅ No errors in console
- [ ] ✅ Accounts saved to Firestore
- [ ] ✅ Regular signup still works (email verification enabled)

### Sign-Off

**Tester Name**: _________________________

**Test Date**: _________________________

**Test Environment**: 
- [ ] Local Development
- [ ] Staging Server  
- [ ] Production

**Browser Used**: _________________________

**OS**: _________________________

**Overall Result**:
- [ ] ✅ PASS - Ready to merge/deploy
- [ ] ⚠️ PARTIAL - Some issues but minor
- [ ] ❌ FAIL - Do not merge, issues found

**Comments**:

___________________________________________________________________

___________________________________________________________________

___________________________________________________________________

---

## Notes for Development Team

### If PASS ✅
- Fix is working as expected
- Demo accounts are created instantly without hanging
- No email verification attempt for demo accounts
- Ready for production deployment

### If FAIL ❌
- Issue still exists: Demo kid login hangs
- Check:
  - [ ] Email verification still being called
  - [ ] Firebase auth emulator configuration
  - [ ] Network connectivity
  - [ ] Console logs for errors
- Action: Review `src/contexts/AuthContext.tsx` line 397-434

### If PARTIAL ⚠️
- Some demo roles work, others don't
- Or: First attempt hangs, second attempt works
- Action: Check localStorage and Firebase state cleanup

---

## Cleanup After Testing

### Clear Demo Accounts
```bash
# If using Firebase emulator, delete all users:
# Go to: http://localhost:4000/auth
# Select and delete demo accounts

# Or clear localStorage in browser:
# F12 → Application → LocalStorage → Clear all
```

### Reset Database (Optional)
```bash
# Stop emulators
docker-compose down

# Remove emulator data
rm -rf ~/Library/Firebase/emulators/ # macOS
# or
rmdir %APPDATA%\Firebase\emulators # Windows

# Restart
docker-compose up -d pequemente-firebase
```

---

## Success Criteria Summary

✅ **Must Pass**:
1. Demo kid account creation in ≤ 3 seconds
2. No screen hang or freeze
3. Success toast notification appears
4. Redirected to dashboard
5. No console errors

✅ **Should Pass**:
1. All 3 demo roles (kid, teacher, parent) work
2. Accounts saved in Firestore
3. Demo metadata in localStorage

⚠️ **Can Investigate Later**:
1. Email verification for regular signups
2. Analytics tracking
3. Demo account cleanup

---

End of Manual QA Testing Flow
