# Firestore User Document Deduplication Fix

## Problem
Duplicate user documents were being created in Firestore `users` collection:
- One document keyed by `email` (e.g., `manojmgs@yahoo.com`)
- One document keyed by `firebaseUid` (e.g., `uKZX0i1rld80Thqfw2H5YqHjrkN1`)

This caused confusion and data inconsistency.

## Root Cause
Multiple places in the codebase were writing to `users` collection using different document keys:

| Location | Old Key | Problem |
|----------|---------|---------|
| `AuthContext.tsx` upgradeAdminRole | `user.id` | `user.id` might be a generated ID or email, not firebaseUid |
| `AuthContext.tsx` startTrial | `user.id` | Same issue |
| `ParentVerification.tsx` | `phone` | Created doc keyed by phone number before Firebase Auth |
| `AdminUpgradeModal.tsx` | `user.id` | Same issue |

## Solution

### Canonical Rule
**Always use `firebaseUid` as the Firestore document key for the `users` collection.**

Never use:
- `user.id` (might be generated or email)
- `email` as document key
- `phone` as document key

### Files Changed

#### 1. `src/contexts/AuthContext.tsx`

**`saveUserToFirestore()`** - Already correct, uses `profile.firebaseUid`
- Fixed: `id` field inside document now also set to `firebaseUid` for consistency
- Added `displayName` field to saved data

**`trackLogin()`** - Already correct, uses `profile.firebaseUid` (via `uid` variable)
- Fixed: `id` field inside document now set to `uid` (firebaseUid)

**`upgradeAdminRole()`** - Was using `user.id` fallback
- Fixed: Now only writes if `firebaseUid` is available, skips otherwise

**`startTrial()`** - Was using `user.id` fallback  
- Fixed: Now only writes if `firebaseUid` is available
- Subscription doc also uses `firebaseUid` as canonical ID

#### 2. `src/components/privacy/ParentVerification.tsx`
- **Removed** incorrect `setDoc(doc(db, 'users', phone), ...)` 
- User doc should only be created by AuthContext after Firebase Auth creates the user
- Phone is now stored in localStorage for later use during auth flow

#### 3. `src/components/admin/AdminUpgradeModal.tsx`
- Fixed: Now uses `user.firebaseUid` as document key
- Only writes if `firebaseUid` is available

## Data Structure (Canonical)

```typescript
// Firestore document path: /users/{firebaseUid}
{
  id: firebaseUid,           // Same as document key
  firebaseUid: firebaseUid,  // Explicit field for queries
  emailOrPhone: string | null,
  displayName: string | null,
  role: 'freePlayer' | 'parent' | 'teacher' | 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin',
  userType: 'player' | 'parent-admin' | 'teacher-admin' | 'college-admin',
  loginCount: number,
  lastLoginAt: Timestamp,
  createdAt: Timestamp,
  updatedAt: Timestamp,
}
```

## Cleanup Required

You may need to manually delete the orphan documents in Firestore that were created with wrong keys:
1. Documents keyed by email address
2. Documents keyed by phone number

These can be identified by checking if the document key doesn't match the `firebaseUid` field inside the document.

## Testing

After this fix:
1. New users should only create one document keyed by their Firebase UID
2. All updates (login tracking, role upgrades, trials) should update the same document
3. No duplicate documents should appear in Firestore

---
*Fixed: February 9, 2026*

