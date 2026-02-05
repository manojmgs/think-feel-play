# Demo Kid Login - QA Testing Checklist

## Fix Summary
**Issue**: Demo kid login screen hanging after account creation
**Root Cause**: Email verification being attempted on demo accounts
**Solution**: Skip email verification for demo accounts only

---

## Pre-Test Setup
- [ ] Application built successfully (`npm run build`)
- [ ] Firebase emulator running (if using emulator)
- [ ] Application started (`npm run dev`)
- [ ] Browser dev tools open (F12) to check console for errors

---

## Test Case 1: Demo Kid Login (No Screen Hang)
**Objective**: Verify demo kid creation completes without hanging

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to http://localhost:5173 | Login/Home page loads |
| 2 | Click "Guest Login" or "Demo" button | Guest role selection page shows |
| 3 | Select "Kid" role | Kid demo flow starts |
| 4 | Enter valid email (e.g., `demokid1@test.com`) | Email field accepts input |
| 5 | Click "Start Demo" button | Account created, redirected within 2-3 seconds |
| 6 | Verify no errors in console (F12) | Console shows no "hang" or network errors |
| 7 | Check localStorage | `pequemente_demo_metadata` contains `isDemo: true` |

**Pass Criteria**: 
- ✅ No screen hang/freeze
- ✅ Success toast appears
- ✅ Redirected to kid dashboard
- ✅ Console shows no errors

---

## Test Case 2: Demo Teacher Login
**Objective**: Verify demo teacher creation also works

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to http://localhost:5173 | Login/Home page loads |
| 2 | Click "Guest Login" button | Role selection shows |
| 3 | Select "Teacher" role | Teacher demo flow starts |
| 4 | Enter valid email (e.g., `demoteacher1@test.com`) | Email field accepts input |
| 5 | Click "Start Demo" button | Account created, redirected within 2-3 seconds |

**Pass Criteria**: 
- ✅ No screen hang
- ✅ Can access teacher dashboard

---

## Test Case 3: Demo Parent Login
**Objective**: Verify demo parent creation works

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to http://localhost:5173 | Login/Home page loads |
| 2 | Click "Guest Login" button | Role selection shows |
| 3 | Select "Parent" role | Parent demo flow starts |
| 4 | Enter valid email (e.g., `demoparent1@test.com`) | Email field accepts input |
| 5 | Click "Start Demo" button | Account created, redirected within 2-3 seconds |

**Pass Criteria**: 
- ✅ No screen hang
- ✅ Can access parent dashboard

---

## Test Case 4: Normal Email Signup Still Works
**Objective**: Verify email verification still works for regular signups

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Go to sign-up page | Regular signup form shows |
| 2 | Enter email, password, display name | Fields accept input |
| 3 | Click "Sign Up" | Account created (may attempt email verification) |
| 4 | Verify Firebase user created | Check Firebase Auth console |

**Pass Criteria**: 
- ✅ Regular signup still functions
- ✅ Email verification email sent (if not in emulator)

---

## Test Case 5: Firebase Firestore Record Check
**Objective**: Verify demo account data saved correctly

**Action**: Check Firestore after demo login

```
Path: users/{uid}
Expected Fields:
{
  "id": "{uid}",
  "firebaseUid": "{uid}",
  "displayName": "Demo Kid" | "Demo Teacher" | "Demo Parent",
  "emailOrPhone": "demo@example.com",
  "role": "freePlayer",
  "userType": "player",
  "subscriptionStatus": "inactive",
  "createdAt": "{timestamp}"
}
```

**Pass Criteria**: 
- ✅ Document exists
- ✅ Role is "freePlayer"
- ✅ DisplayName matches selected role

---

## Regression Tests
- [ ] Real email signup still sends verification emails
- [ ] Google login still works
- [ ] Phone login still works (if implemented)
- [ ] Existing user login still works
- [ ] Admin/Teacher portal access unaffected

---

## Performance Check
- [ ] Page loads in < 3 seconds
- [ ] Demo account creation < 2 seconds
- [ ] No network hangs visible in Network tab (F12)
- [ ] No console errors

---

## Sign-Off
- **Tester Name**: ________________
- **Date Tested**: ________________
- **Build Version**: ________________
- **Environment**: [ ] Local Dev [ ] Staging [ ] Production
- **Overall Result**: [ ] PASS [ ] FAIL [ ] PARTIAL

**Notes**: 
___________________________________________________________________________
___________________________________________________________________________

---

## Rollback Plan
If issues arise:
1. Revert changes to `src/contexts/AuthContext.tsx` (lines 56, 397-434)
2. Revert changes to `src/components/ftue/GuestDemoFlow.tsx` (line 73)
3. Rebuild: `npm run build`
