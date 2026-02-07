# Phase 5: Mobile Sync (Firestore) - Optional

**Goal**: Sync MariaDB data to Firestore for offline-first mobile clients (React Native, Flutter).

**Status**: 🔴 NOT STARTED

**Estimated Time**: 1-2 days

**Prerequisites**: Phase 1, 2, 3, 4 complete

**Priority**: 🟢 LOW (Optional feature for mobile apps)

---

## Architecture Decision

### Why Firestore Sync?
- Mobile apps need offline-first capabilities
- Firestore provides real-time sync and offline persistence
- MariaDB remains source of truth, Firestore is read-replica

### Sync Strategy
- **Write path**: Client → MariaDB API → Success → Async sync to Firestore
- **Read path** (mobile): Firestore (cached) → fallback to API if missing
- **Read path** (web): API only (no Firestore)
- **Conflict resolution**: MariaDB wins (Firestore is read-only mirror)

---

## Tasks

### Task 5.1: Add syncToFirestore Utility Function

**Priority**: 🔴 HIGH

**File**: `backend/src/utils/firestoreSync.ts` (new)

**Purpose**: Helper to sync DB records to Firestore after successful DB writes

**Implementation**:
```typescript
import { firebaseAdmin } from '../config/firebase-admin';

let db: any = null;

function getFirestore() {
  if (!db) {
    try {
      if (typeof (firebaseAdmin as any).firestore === 'function') {
        db = (firebaseAdmin as any).firestore();
      } else if ((firebaseAdmin as any).firestore) {
        db = (firebaseAdmin as any).firestore;
      }
    } catch (e) {
      console.warn('[FirestoreSync] Firestore not available', e);
    }
  }
  return db;
}

export async function syncUserToFirestore(user: any): Promise<void> {
  const db = getFirestore();
  if (!db) return; // Firestore not configured
  
  try {
    await db.collection('users').doc(String(user.id)).set({
      id: user.id,
      firebase_uid: user.firebase_uid,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
      avatar: user.avatar,
      synced_at: new Date().toISOString()
    }, { merge: true });
    
    console.log(`[FirestoreSync] Synced user ${user.id}`);
  } catch (err) {
    console.warn('[FirestoreSync] Failed to sync user', err);
    // Don't throw - sync is best-effort
  }
}

export async function syncProfileToFirestore(profile: any): Promise<void> {
  const db = getFirestore();
  if (!db) return;
  
  try {
    await db.collection('profiles').doc(String(profile.id)).set({
      id: profile.id,
      user_id: profile.user_id,
      name: profile.name,
      age: profile.age,
      avatar: profile.avatar,
      created_by_role: profile.created_by_role,
      is_active: profile.is_active,
      synced_at: new Date().toISOString()
    }, { merge: true });
    
    console.log(`[FirestoreSync] Synced profile ${profile.id}`);
  } catch (err) {
    console.warn('[FirestoreSync] Failed to sync profile', err);
  }
}

export async function syncSessionToFirestore(session: any): Promise<void> {
  const db = getFirestore();
  if (!db) return;
  
  try {
    await db.collection('game_sessions').doc(String(session.id)).set({
      id: session.id,
      profile_id: session.profile_id,
      game_type: session.game_type,
      score: session.score,
      time_spent_seconds: session.time_spent_seconds,
      is_completed: session.is_completed,
      started_at: session.started_at,
      synced_at: new Date().toISOString()
    }, { merge: true });
    
    console.log(`[FirestoreSync] Synced session ${session.id}`);
  } catch (err) {
    console.warn('[FirestoreSync] Failed to sync session', err);
  }
}

export async function deleteFromFirestore(collection: string, docId: string): Promise<void> {
  const db = getFirestore();
  if (!db) return;
  
  try {
    await db.collection(collection).doc(docId).delete();
    console.log(`[FirestoreSync] Deleted ${collection}/${docId}`);
  } catch (err) {
    console.warn('[FirestoreSync] Failed to delete from Firestore', err);
  }
}
```

---

### Task 5.2: Add Sync Calls After DB Writes

**Priority**: 🔴 HIGH

**Files to modify**:
- `backend/src/routes/parent.ts` (after link-pending)
- `backend/src/routes/profiles.ts` (after create/update profile)
- `backend/src/routes/sessions.ts` (after create/update session)

**Example**: In POST /parent/link-pending after transaction commit:

```typescript
import { syncUserToFirestore } from '../utils/firestoreSync';

// After transaction.commit()
await transaction.commit();

// Sync to Firestore (best-effort, non-blocking)
syncUserToFirestore(user).catch(err => 
  console.warn('[link-pending] Firestore sync failed', err)
);

res.json({ merged: true, user: {...}, consumedAt: pending.consumed_at });
```

**Example**: In POST /profiles after profile creation:

```typescript
import { syncProfileToFirestore } from '../utils/firestoreSync';

const profile = await Profile.create({...});

// Sync to Firestore
syncProfileToFirestore(profile).catch(err => 
  console.warn('[profiles] Firestore sync failed', err)
);

res.json({ id: profile.id, ... });
```

---

### Task 5.3: Update Firestore Security Rules

**Priority**: 🔴 HIGH

**File**: `firestore.rules`

**Purpose**: Ensure users can only read their own data

**Rules**:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection - read own user by firebase_uid
    match /users/{userId} {
      allow read: if request.auth != null && 
                     resource.data.firebase_uid == request.auth.uid;
      allow write: if false; // Write from backend only
    }
    
    // Profiles collection - read own profiles by user_id
    match /profiles/{profileId} {
      allow read: if request.auth != null && 
                     exists(/databases/$(database)/documents/users/$(resource.data.user_id)) &&
                     get(/databases/$(database)/documents/users/$(resource.data.user_id)).data.firebase_uid == request.auth.uid;
      allow write: if false; // Write from backend only
    }
    
    // Game sessions - read own sessions by profile ownership
    match /game_sessions/{sessionId} {
      allow read: if request.auth != null &&
                     exists(/databases/$(database)/documents/profiles/$(resource.data.profile_id)) &&
                     get(/databases/$(database)/documents/profiles/$(resource.data.profile_id)).data.user_id == request.auth.uid;
      allow write: if false; // Write from backend only
    }
    
    // Deny all other collections
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

**Deploy rules**:
```bash
firebase deploy --only firestore:rules
```

---

### Task 5.4: Add Bulk Sync Script (Initial Migration)

**Priority**: 🟡 MEDIUM

**File**: `backend/scripts/bulk_sync_to_firestore.ts` (new)

**Purpose**: One-time sync of existing DB data to Firestore

**Implementation**:
```typescript
import { sequelize, User, Profile, GameSession } from '../src/models';
import { syncUserToFirestore, syncProfileToFirestore, syncSessionToFirestore } from '../src/utils/firestoreSync';

async function bulkSync() {
  try {
    await sequelize.authenticate();
    console.log('[BulkSync] Connected to database');
    
    // Sync users
    const users = await User.findAll({ where: { is_active: true } });
    console.log(`[BulkSync] Syncing ${users.length} users...`);
    for (const user of users) {
      await syncUserToFirestore(user);
    }
    
    // Sync profiles
    const profiles = await Profile.findAll({ where: { is_active: true } });
    console.log(`[BulkSync] Syncing ${profiles.length} profiles...`);
    for (const profile of profiles) {
      await syncProfileToFirestore(profile);
    }
    
    // Sync recent sessions (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sessions = await GameSession.findAll({ 
      where: { 
        started_at: { [Op.gte]: thirtyDaysAgo },
        is_completed: true
      } 
    });
    console.log(`[BulkSync] Syncing ${sessions.length} sessions...`);
    for (const session of sessions) {
      await syncSessionToFirestore(session);
    }
    
    console.log('[BulkSync] ✅ Bulk sync complete');
    process.exit(0);
  } catch (err) {
    console.error('[BulkSync] ❌ Error:', err);
    process.exit(1);
  }
}

bulkSync();
```

**Run**:
```bash
cd backend
npm run bulk-sync
```

---

### Task 5.5: Add Mobile Client Helper (React Native Example)

**Priority**: 🟢 LOW (documentation)

**File**: `docs/mobile-firestore-usage.md` (new)

**Content**:
````markdown
# Mobile Firestore Usage

## Setup

```bash
npm install @react-native-firebase/app @react-native-firebase/firestore @react-native-firebase/auth
```

## Read User Profiles (Offline-First)

```typescript
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

async function getMyProfiles() {
  const currentUser = auth().currentUser;
  if (!currentUser) throw new Error('Not authenticated');
  
  // Query Firestore (cached offline)
  const snapshot = await firestore()
    .collection('profiles')
    .where('user_id', '==', currentUser.uid)
    .get({ source: 'cache' }); // Try cache first
  
  return snapshot.docs.map(doc => doc.data());
}
```

## Fallback to API

```typescript
async function getProfilesWithFallback() {
  try {
    // Try Firestore cache
    return await getMyProfiles();
  } catch (err) {
    console.warn('Firestore failed, falling back to API', err);
    // Fallback to REST API
    const response = await fetch('https://api.pequemente.com/api/v1/profiles', {
      headers: { Authorization: `Bearer ${await auth().currentUser?.getIdToken()}` }
    });
    return response.json();
  }
}
```

## Write (Always via API)

```typescript
async function createProfile(name: string, age: number) {
  // Always write to API (which will sync to Firestore)
  const token = await auth().currentUser?.getIdToken();
  
  const response = await fetch('https://api.pequemente.com/api/v1/profiles', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name, age })
  });
  
  return response.json();
}
```
````

---

### Task 5.6: Add Firestore Sync Monitor Dashboard

**Priority**: 🟢 LOW (nice to have)

**File**: `src/components/admin/FirestoreSyncMonitor.tsx` (new)

**Purpose**: Admin can see sync status and trigger manual re-sync

```tsx
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

export function FirestoreSyncMonitor() {
  const [isRunning, setIsRunning] = useState(false);

  const triggerBulkSync = async () => {
    setIsRunning(true);
    try {
      // Call backend endpoint that runs bulk sync
      const response = await fetch('/api/v1/admin/trigger-firestore-sync', {
        method: 'POST',
        headers: { Authorization: `Bearer ${await getToken()}` }
      });
      
      if (response.ok) {
        toast({ title: 'Sync started', description: 'Firestore sync running in background.' });
      } else {
        throw new Error('Sync failed');
      }
    } catch (err) {
      toast({ title: 'Sync failed', variant: 'destructive' });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Firestore Sync Monitor</h1>
      
      <div className="space-y-4">
        <div className="border p-4 rounded">
          <p className="text-sm text-muted-foreground mb-2">Last sync: 2 hours ago</p>
          <p className="text-sm text-muted-foreground">Status: ✅ Healthy</p>
        </div>
        
        <Button onClick={triggerBulkSync} disabled={isRunning}>
          {isRunning ? 'Syncing...' : 'Trigger Manual Sync'}
        </Button>
      </div>
    </div>
  );
}
```

---

## Testing

### Integration Test

**File**: `backend/tests/firestore-sync.test.ts`

- [ ] syncUserToFirestore creates/updates Firestore doc
- [ ] syncProfileToFirestore creates/updates Firestore doc
- [ ] syncSessionToFirestore creates/updates Firestore doc
- [ ] deleteFromFirestore removes Firestore doc
- [ ] Sync gracefully handles Firestore unavailable

### E2E Test (Mobile)

**File**: `mobile/tests/e2e/offline-sync.spec.ts` (if mobile app exists)

```typescript
test('Mobile offline sync', async ({ device }) => {
  // Sign in
  await device.signIn();
  
  // Load profiles (online)
  const profiles = await device.getProfiles();
  expect(profiles.length).toBeGreaterThan(0);
  
  // Go offline
  await device.setNetworkConnection(false);
  
  // Load profiles again (should work from Firestore cache)
  const cachedProfiles = await device.getProfiles();
  expect(cachedProfiles.length).toBe(profiles.length);
  
  // Go online
  await device.setNetworkConnection(true);
});
```

---

## Configuration

**Environment Variables**:
```env
# Enable Firestore sync
FIRESTORE_SYNC_ENABLED=true

# Sync delay (ms) - add slight delay to avoid rate limits
FIRESTORE_SYNC_DELAY=100
```

**Update sync functions to check config**:
```typescript
export async function syncUserToFirestore(user: any): Promise<void> {
  if (process.env.FIRESTORE_SYNC_ENABLED !== 'true') return;
  
  // Add delay if configured
  const delay = parseInt(process.env.FIRESTORE_SYNC_DELAY || '0', 10);
  if (delay > 0) {
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  
  // ... rest of sync logic
}
```

---

## Performance Considerations

### Batch Writes
For bulk operations, use Firestore batch writes:

```typescript
export async function syncMultipleProfiles(profiles: any[]): Promise<void> {
  const db = getFirestore();
  if (!db) return;
  
  const batch = db.batch();
  
  profiles.forEach(profile => {
    const ref = db.collection('profiles').doc(String(profile.id));
    batch.set(ref, {
      id: profile.id,
      user_id: profile.user_id,
      name: profile.name,
      age: profile.age,
      avatar: profile.avatar,
      synced_at: new Date().toISOString()
    }, { merge: true });
  });
  
  await batch.commit();
  console.log(`[FirestoreSync] Batched ${profiles.length} profiles`);
}
```

### Rate Limiting
Firestore has rate limits (10,000 writes/sec per database). For high-volume apps:
- Queue sync operations using a background job queue (Bull, BullMQ)
- Batch multiple writes together
- Add exponential backoff on rate limit errors

---

## Definition of Done ✅

- [ ] firestoreSync utility functions created
- [ ] Sync calls added after user/profile/session writes
- [ ] Firestore security rules updated and deployed
- [ ] Bulk sync script created and tested
- [ ] Mobile client documentation written
- [ ] Admin sync monitor created (optional)
- [ ] Integration tests pass
- [ ] E2E mobile test passes (if mobile app exists)

---

## When NOT to Use Firestore Sync

Skip Phase 5 if:
- You only have a web app (no mobile)
- Your backend API is fast enough for all use cases
- You don't need offline-first capabilities
- You want to minimize Firebase dependencies

---

## Completion

After Phase 5 → **All FTUE phases complete!** 🎉

Return to `FTUE-plan.md` for overview and next steps.
