# Demo Kid Login Screen Hang Fix

## Issue
When logging in as a demo kid, the screen would hang after account creation because the system was attempting to send an email verification email.

## Root Cause
In `src/contexts/AuthContext.tsx`, the `signUpWithEmail()` function always calls `sendEmailVerification()` regardless of account type. For demo accounts:
- The email sending operation could hang or fail
- Demo accounts don't need email verification (they're temporary)
- This blocked the flow from completing

## Solution
Added an optional `skipEmailVerification` parameter to `signUpWithEmail()` function:

### Changes Made

1. **Updated AuthContext.tsx** (line 56)
   - Added `skipEmailVerification?: boolean` parameter to function signature
   - Defaults to `false` for normal signup (email verification enabled)
   - Can be set to `true` for demo accounts (email verification skipped)

2. **Updated AuthContext.tsx implementation** (lines 397-434)
   - Wrapped `sendEmailVerification()` call in conditional check
   - Only sends verification if `skipEmailVerification` is not true

3. **Updated GuestDemoFlow.tsx** (line 73)
   - Changed: `await signUpWithEmail(email, tempPassword, displayName);`
   - To: `await signUpWithEmail(email, tempPassword, displayName, true);`
   - Passes `true` to skip email verification for demo accounts

## Testing

### Prerequisites
- Firebase emulator running (if using emulator)
- App running locally with `npm run dev`

### Manual Testing Steps

1. **Navigate to Login Page**
   - Go to http://localhost:5173 (or your app URL)
   
2. **Select Guest Login**
   - Click "Guest Login" or "Try as Demo" button
   
3. **Select Role**
   - Choose "Kid" role
   
4. **Enter Email**
   - Enter any valid email (e.g., demokid@test.com)
   - Email should be different each time or use unique suffix
   
5. **Complete Creation**
   - Click "Start Demo" or "Create Account"
   - Screen should NOT hang
   - Should see success toast message
   - Should be redirected to demo game/dashboard within 2-3 seconds

### Expected Behavior
- ✅ No email sent (skipped for demo)
- ✅ Account created instantly
- ✅ Screen responds immediately
- ✅ User is logged in as demo kid
- ✅ Can access kid demo dashboard/games

### Credentials for Testing
- **Demo Account Type**: Kid
- **Email**: Any valid email (e.g., `testdemo1@example.com`, `demokid2@test.com`)
- **Password**: Auto-generated (user doesn't enter it)
- **Role**: Automatically set to "kid"

### Database Check (Firebase Firestore)
After successful demo login, verify in Firestore:
1. Check `users/{uid}` document exists
2. Verify `displayName` = "Demo Kid"
3. Verify `role` = "freePlayer"
4. Verify `isDemo` flag in localStorage

## Files Modified
- `src/contexts/AuthContext.tsx`
  - Function signature (line 56)
  - Function implementation (lines 397-434)

- `src/components/ftue/GuestDemoFlow.tsx`
  - Demo account creation call (line 73)

## Notes
- Normal email/password signup still sends verification emails (default behavior unchanged)
- Only demo accounts skip email verification
- Backward compatible - existing code doesn't pass the parameter
