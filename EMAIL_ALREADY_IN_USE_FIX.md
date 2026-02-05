# Demo Account Email Already In Use - Fix

## Problem
When trying to create a demo account with an email that's already registered, user gets cryptic error:
```
FirebaseError: Firebase: Error (auth/email-already-in-use)
```

## Root Cause
- Demo accounts are created in Firebase Auth
- If the same email is used twice, Firebase rejects it as duplicate
- Original error message wasn't clear about what to do

## Solution
Improved error handling to:
1. Detect `auth/email-already-in-use` error specifically
2. Show clear, actionable error message
3. Guide user to try different email

## Changes Made

### File: `src/components/ftue/GuestDemoFlow.tsx`
**Lines**: 97-112 (error handling)

```typescript
// BEFORE: Generic error message
catch (error) {
  toast({
    title: 'Demo creation failed',
    description: 'This email may already be in use. Try another email.',
  });
}

// AFTER: Specific Firebase error codes handled
catch (error) {
  const firebaseError = error as { code?: string; message?: string };
  let errorMessage = 'Demo creation failed. Please try again.';
  
  if (firebaseError.code === 'auth/email-already-in-use') {
    errorMessage = 'This email is already in use. Try a different email or use existing account.';
  } else if (firebaseError.code === 'auth/invalid-email') {
    errorMessage = 'Please enter a valid email address.';
  } else if (firebaseError.code === 'auth/weak-password') {
    errorMessage = 'Password is too weak...';
  }
  
  toast({
    title: 'Demo creation failed',
    description: errorMessage,
    variant: 'destructive',
  });
}
```

## Testing

### Test Case: Email Already In Use
1. Create demo account with email: `demo1@example.com`
2. Try creating another demo account with same email: `demo1@example.com`
3. **Expected**: See clear error message: "This email is already in use. Try a different email or use existing account."
4. ✅ User understands what to do (use different email)

### Test Case: Invalid Email
1. Try creating demo with invalid email: `notanemail`
2. **Expected**: See error: "Please enter a valid email address."

### Test Case: Valid New Email
1. Create demo account with email: `uniquedemo2@example.com`
2. **Expected**: Account created successfully ✅

## How to Use Demo Flow

### First Time
```
1. Click "Guest Login" or "Try as Demo"
2. Select role (Kid, Teacher, Parent)
3. Enter email: demo1@example.com
4. Click "Start Demo"
5. ✅ Account created, redirected to game
```

### If Email Already Used
```
1. Click "Guest Login"
2. Select role
3. Enter email: demo1@example.com (already exists)
4. Click "Start Demo"
5. ❌ See error: "This email is already in use..."
6. Try different email: demo2@example.com
7. ✅ Now it works
```

## Solution for Repeated Demo Testing

If you keep getting "email-already-in-use" errors:

### Option 1: Use Different Email Each Time
```
demo1@example.com ✓
demo2@example.com ✓
demo3@example.com ✓
```

### Option 2: Use Email with Timestamp
```
demo${Date.now()}@example.com
Example: demo1738531200000@example.com
```

### Option 3: Use Plus Addressing (Gmail)
```
your.email+demo1@gmail.com
your.email+demo2@gmail.com
your.email+demo3@gmail.com
(All go to same inbox)
```

### Option 4: Clear Firebase Emulator Data
If using Firebase emulator locally:
```bash
firebase emulators:stop
rm -rf ~/.firebase/emulators  # or Windows equivalent
firebase emulators:start
```

## Build Status
✅ **PASSED** - No TypeScript errors

## Files Modified
- `src/components/ftue/GuestDemoFlow.tsx` (lines 97-112)

---

**Status**: ✅ FIXED  
**Date**: February 2, 2026  
**Fix Type**: Error handling improvement
