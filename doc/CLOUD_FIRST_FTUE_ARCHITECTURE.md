# 🏗️ Cloud-First FTUE Architecture: Complete System Design

## Vision: Single Source of Truth for FTUE Data

**Current State (Before):**
- Language: localStorage only → Not synced ❌
- Consent: Each persona has different consent flow
- FTUE choices: Draft stored, synced later → Late consistency
- PIN: Separate flow, not integrated

**Target State (After):**
- **ALL FTUE data** is database-first (online-first with offline fallback)
- **Single unified FTUE engine** for all personas (kid, parent, teacher)
- **Real-time consistency** between what user sees and what's stored
- **Cross-device sync** automatically via DB
- **Offline-safe** with automatic retry queue

---

## Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    FTUE User Interface                       │
│  ┌────────────────┬──────────────────┬──────────────────┐   │
│  │ Parent FTUE    │ Kid FTUE         │ Teacher FTUE     │   │
│  └────────────────┴──────────────────┴──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│            FTUE State Management Layer                       │
│  ┌────────────────┬──────────────────┬──────────────────┐   │
│  │ useFTUEState   │ useConsentSync   │ useFTUEProgress  │   │
│  │ (unified)      │ (all personas)   │ (real-time)      │   │
│  └────────────────┴──────────────────┴──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│        Cloud-First FTUE Services (Sync Engine)              │
│  ┌────────────────┬──────────────────┬──────────────────┐   │
│  │ FTUECloudSync  │ ConsentCloudSync │ LanguageCloud    │   │
│  │ (parent data)  │ (all personas)   │ (language)       │   │
│  └────────────────┴──────────────────┴──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│    API Layer (Serverless Endpoints)                         │
│  ┌────────────────┬──────────────────┬──────────────────┐   │
│  │ /api/ftue-*    │ /api/consent-*   │ /api/user-*      │   │
│  │ (parent/kid)   │ (all personas)   │ (language)       │   │
│  └────────────────┴──────────────────┴──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│            Database Layer (Supabase)                         │
│  ┌────────────────┬──────────────────┬──────────────────┐   │
│  │ ftue_state     │ consent_records  │ user_profiles    │   │
│  │ (all personas) │ (all personas)   │ (language)       │   │
│  └────────────────┴──────────────────┴──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Core Principles

### 1. **Database-First (Not localStorage-First)**
```
Write Flow:
  User action
    ↓
  localStorage (immediate)
    ↓
  Queue for DB
    ↓
  Try POST /api/...
    ├─ Success → DB updated, queue cleared
    └─ Failure → Queued for later
```

### 2. **Real-Time Consistency (Not Eventual)**
```
Read Flow:
  Check if authenticated
    ├─ YES → GET /api/... (DB lookup)
    │        └─ Fallback to localStorage if offline
    └─ NO → Read from localStorage cache
```

### 3. **Single FTUE Engine for All Personas**
```
Before:
├─ ParentFTUE.tsx (parent flow)
├─ KidFTUE.tsx (kid flow)
└─ TeacherFTUE.tsx (teacher flow)

After:
└─ FTUEFlow.tsx (universal, persona-agnostic)
   ├─ Role selection determines persona
   └─ All data stored in unified schema
```

### 4. **Offline Queue Pattern**
```
pendingFTUESyncs = [
  { type: 'language', value: 'hi', timestamp: ... },
  { type: 'consent', value: {...}, timestamp: ... },
  { type: 'parent_name', value: 'John', timestamp: ... }
]

When online: retry all, clear completed items
```

---

## Data Model (Database Schema)

### Table 1: ftue_state (Universal FTUE Data)
```sql
CREATE TABLE ftue_state (
  id UUID PRIMARY KEY,
  auth_user_id UUID REFERENCES auth.users(id),
  role VARCHAR(20), -- 'parent', 'kid', 'teacher'
  
  -- Universal fields (all personas)
  language VARCHAR(10), -- 'en', 'hi', 'es', etc.
  age_group VARCHAR(50),
  completed_at TIMESTAMP,
  
  -- Parent-specific
  parent_email VARCHAR(255),
  parent_name VARCHAR(255),
  parent_pin_set BOOLEAN DEFAULT FALSE,
  parent_consent_version VARCHAR(10),
  
  -- Kid-specific
  kid_name VARCHAR(255),
  kid_age INT,
  avatar_config JSONB,
  
  -- Teacher-specific
  teacher_name VARCHAR(255),
  teacher_email VARCHAR(255),
  teacher_institution VARCHAR(255),
  teacher_path VARCHAR(50), -- 'school', 'independent'
  school_code VARCHAR(255),
  
  -- Sync metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_synced_at TIMESTAMP,
  sync_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'synced', 'failed'
  
  UNIQUE(auth_user_id, role)
);

CREATE INDEX idx_ftue_state_role ON ftue_state(role);
CREATE INDEX idx_ftue_state_auth_user_id ON ftue_state(auth_user_id);
```

### Table 2: consent_records (Universal Consent)
```sql
CREATE TABLE consent_records (
  id UUID PRIMARY KEY,
  auth_user_id UUID REFERENCES auth.users(id),
  persona_role VARCHAR(20), -- which persona gave consent
  
  consent_type VARCHAR(50), -- 'privacy', 'marketing', 'data_sharing', etc.
  consent_version VARCHAR(10),
  accepted BOOLEAN DEFAULT FALSE,
  rejected_at TIMESTAMP,
  accepted_at TIMESTAMP,
  
  -- Track where consent was given
  given_in_ftue BOOLEAN DEFAULT FALSE,
  ip_address INET,
  user_agent TEXT,
  
  -- Document
  consent_document_url TEXT,
  consent_hash VARCHAR(64), -- SHA256 of document
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(auth_user_id, consent_type, persona_role)
);

CREATE INDEX idx_consent_user_id ON consent_records(auth_user_id);
CREATE INDEX idx_consent_type ON consent_records(consent_type);
```

### Table 3: ftue_sync_queue (Pending Syncs)
```sql
CREATE TABLE ftue_sync_queue (
  id UUID PRIMARY KEY,
  auth_user_id UUID,
  
  operation_type VARCHAR(50), -- 'create', 'update', 'delete'
  entity_type VARCHAR(50), -- 'ftue_state', 'consent', 'language', etc.
  entity_id VARCHAR(255),
  payload JSONB, -- { language: 'hi', ... }
  
  retry_count INT DEFAULT 0,
  last_retry_at TIMESTAMP,
  next_retry_at TIMESTAMP DEFAULT NOW(),
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT retry_limit CHECK (retry_count < 5)
);

CREATE INDEX idx_sync_queue_user ON ftue_sync_queue(auth_user_id);
CREATE INDEX idx_sync_queue_next_retry ON ftue_sync_queue(next_retry_at);
```

---

## Cloud Services Architecture

### Service 1: FTUECloudSync (Universal FTUE Sync)
```typescript
export class FTUECloudSync {
  /**
   * Save FTUE state to cloud (or queue if offline)
   * Works for ALL personas (parent, kid, teacher)
   */
  static async saveFTUEState(
    state: FTUEState,
    role: 'parent' | 'kid' | 'teacher',
    isAuthenticated: boolean
  ): Promise<SyncResult> {
    // 1. Immediate localStorage save (for offline users)
    await FTUEOfflineStore.cacheFTUEState(state, role);
    
    // 2. If authenticated, try cloud sync
    if (isAuthenticated) {
      try {
        const response = await fetch(`/api/ftue-${role}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state)
        });
        
        if (response.ok) {
          return { success: true, source: 'database' };
        }
      } catch (error) {
        // Queue for retry
        await FTUESyncQueue.enqueue({
          operation: 'upsert',
          entity: `ftue_state_${role}`,
          payload: state
        });
        return { success: false, queued: true };
      }
    }
  }

  /**
   * Fetch FTUE state from cloud (with fallback)
   */
  static async loadFTUEState(
    role: 'parent' | 'kid' | 'teacher',
    isAuthenticated: boolean
  ): Promise<FTUEState | null> {
    if (isAuthenticated) {
      try {
        const response = await fetch(`/api/ftue-${role}`, { method: 'GET' });
        if (response.ok) {
          return await response.json();
        }
      } catch (error) {
        console.warn('[FTUECloudSync] DB fetch failed, trying cache');
      }
    }
    
    // Fallback to localStorage
    return await FTUEOfflineStore.loadFTUEState(role);
  }

  /**
   * Retry all pending FTUE syncs (call on auth)
   */
  static async retrySyncQueue(isAuthenticated: boolean): Promise<void> {
    if (!isAuthenticated) return;
    
    const queue = await FTUESyncQueue.getPending();
    for (const item of queue) {
      try {
        const response = await fetch(`/api/ftue-sync`, {
          method: 'POST',
          body: JSON.stringify(item.payload)
        });
        
        if (response.ok) {
          await FTUESyncQueue.markComplete(item.id);
        }
      } catch (error) {
        // Retry later
        await FTUESyncQueue.updateNextRetry(item.id);
      }
    }
  }
}
```

### Service 2: ConsentCloudSync (Universal Consent)
```typescript
export class ConsentCloudSync {
  /**
   * Accept/Reject consent (works for all personas)
   */
  static async recordConsent(
    consentType: string,
    accepted: boolean,
    persona: 'parent' | 'kid' | 'teacher',
    isAuthenticated: boolean
  ): Promise<void> {
    const payload = {
      consent_type: consentType,
      accepted,
      persona_role: persona,
      given_in_ftue: true,
      user_agent: navigator.userAgent,
      ip_address: (await fetch('/api/get-ip').then(r => r.json())).ip
    };

    // Immediate local save
    await ConsentOfflineStore.recordConsent(payload);

    // Cloud sync if authenticated
    if (isAuthenticated) {
      try {
        const response = await fetch('/api/consent-accept', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          await ConsentSyncQueue.enqueue(payload);
        }
      } catch (error) {
        await ConsentSyncQueue.enqueue(payload);
      }
    }
  }

  /**
   * Get pending consent items (for FTUE display)
   */
  static async getPendingConsents(
    isAuthenticated: boolean
  ): Promise<ConsentRecord[]> {
    if (isAuthenticated) {
      try {
        const response = await fetch('/api/consent-pending');
        if (response.ok) return await response.json();
      } catch (error) {
        console.warn('[ConsentCloudSync] DB fetch failed');
      }
    }
    
    return await ConsentOfflineStore.getPending();
  }
}
```

---

## FTUE Hooks (State Management for All Personas)

### Hook 1: useFTUECloudSync (Main FTUE State)
```typescript
export function useFTUECloudSync(role: 'parent' | 'kid' | 'teacher') {
  const { isAuthenticated } = useAuth();
  const [state, setState] = useState<FTUEState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load FTUE state on mount
  useEffect(() => {
    const loadState = async () => {
      const loaded = await FTUECloudSync.loadFTUEState(role, isAuthenticated);
      setState(loaded || getInitialFTUEState(role));
      setIsLoading(false);
    };
    loadState();
  }, [role, isAuthenticated]);

  // Save FTUE state whenever it changes (debounced)
  useEffect(() => {
    if (!state) return;
    
    const timer = setTimeout(async () => {
      await FTUECloudSync.saveFTUEState(state, role, isAuthenticated);
    }, 1000); // debounce

    return () => clearTimeout(timer);
  }, [state, role, isAuthenticated]);

  // Retry sync queue when user authenticates
  useEffect(() => {
    if (isAuthenticated) {
      FTUECloudSync.retrySyncQueue(true);
    }
  }, [isAuthenticated]);

  return {
    state,
    setState,
    isLoading,
    updateField: (key: keyof FTUEState, value: any) => {
      setState(prev => ({ ...prev, [key]: value }));
    }
  };
}
```

### Hook 2: useConsentSync (All Personas Consent)
```typescript
export function useConsentSync() {
  const { isAuthenticated } = useAuth();
  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadConsents = async () => {
      const loaded = await ConsentCloudSync.getPendingConsents(isAuthenticated);
      setConsents(loaded);
      setIsLoading(false);
    };
    loadConsents();
  }, [isAuthenticated]);

  const recordConsent = async (
    consentType: string,
    accepted: boolean,
    persona: 'parent' | 'kid' | 'teacher'
  ) => {
    await ConsentCloudSync.recordConsent(
      consentType,
      accepted,
      persona,
      isAuthenticated
    );
    
    // Remove from pending list
    setConsents(prev => 
      prev.filter(c => c.consent_type !== consentType)
    );
  };

  return { consents, isLoading, recordConsent };
}
```

---

## Unified FTUEFlow Component

```typescript
export function FTUEFlow({ onComplete }: FTUEFlowProps) {
  const { isAuthenticated, user } = useAuth();
  const { language, setLanguage } = useLanguage();
  
  // Single FTUE state management for ALL personas
  const [selectedRole, setSelectedRole] = useState<'parent' | 'kid' | 'teacher' | null>(null);
  const { state, setState, updateField, isLoading } = useFTUECloudSync(
    selectedRole || 'parent'
  );
  const { consents, recordConsent } = useConsentSync();

  return (
    <div>
      {/* Shared steps for all personas */}
      {!selectedRole && <RoleSelection onSelect={setSelectedRole} />}
      
      {selectedRole === 'parent' && (
        <>
          <ParentVerification 
            state={state}
            onChange={updateField}
            onConsent={recordConsent}
          />
          <ParentPINSetup 
            state={state}
            onChange={updateField}
          />
          <ParentProfileCreation 
            state={state}
            onChange={updateField}
          />
        </>
      )}
      
      {selectedRole === 'kid' && (
        <>
          <KidAgeSelection 
            state={state}
            onChange={updateField}
          />
          <KidAvatarCreation 
            state={state}
            onChange={updateField}
          />
          <KidParentLinking 
            state={state}
            onChange={updateField}
          />
        </>
      )}
      
      {selectedRole === 'teacher' && (
        <>
          <TeacherInfo 
            state={state}
            onChange={updateField}
          />
          <TeacherSchoolPath 
            state={state}
            onChange={updateField}
          />
          <TeacherClassSetup 
            state={state}
            onChange={updateField}
          />
        </>
      )}
      
      {/* Shared consent for all personas */}
      {consents.length > 0 && (
        <ConsentPanel 
          consents={consents}
          onConsent={recordConsent}
        />
      )}
    </div>
  );
}
```

---

## API Endpoints (Serverless)

### Parent FTUE
```typescript
// api/ftue-parent.ts
// POST /api/ftue-parent
// GET /api/ftue-parent
// Schema: { parent_email, parent_name, parent_pin_set, ... }
```

### Kid FTUE
```typescript
// api/ftue-kid.ts
// POST /api/ftue-kid
// GET /api/ftue-kid
// Schema: { kid_name, kid_age, avatar_config, ... }
```

### Teacher FTUE
```typescript
// api/ftue-teacher.ts
// POST /api/ftue-teacher
// GET /api/ftue-teacher
// Schema: { teacher_name, teacher_email, teacher_path, ... }
```

### Consent (Universal)
```typescript
// api/consent-accept.ts
// POST /api/consent-accept
// Body: { consent_type, accepted, persona_role, ... }

// api/consent-pending.ts
// GET /api/consent-pending
// Returns: All pending consents for current user
```

### Sync Queue (Async)
```typescript
// api/ftue-sync.ts
// POST /api/ftue-sync (retry queued items)
// GET /api/ftue-sync-status (check queue status)
```

---

## Offline-First Storage

### Local Cache (IndexedDB + localStorage)
```typescript
class FTUEOfflineStore {
  static async cacheFTUEState(
    state: FTUEState,
    role: string
  ): Promise<void> {
    // Try IndexedDB first (larger capacity)
    try {
      await db.ftue_cache.put({
        role,
        state,
        timestamp: Date.now()
      });
    } catch {
      // Fallback to localStorage for small data
      localStorage.setItem(`ftue_${role}`, JSON.stringify(state));
    }
  }

  static async loadFTUEState(role: string): Promise<FTUEState | null> {
    // Try IndexedDB first
    const indexed = await db.ftue_cache.get(role);
    if (indexed) return indexed.state;

    // Fallback to localStorage
    const local = localStorage.getItem(`ftue_${role}`);
    return local ? JSON.parse(local) : null;
  }
}
```

### Sync Queue (IndexedDB)
```typescript
class FTUESyncQueue {
  static async enqueue(item: QueueItem): Promise<void> {
    await db.sync_queue.add({
      ...item,
      createdAt: Date.now(),
      retryCount: 0,
      nextRetry: Date.now() + 5000 // Retry in 5 seconds
    });
  }

  static async getPending(): Promise<QueueItem[]> {
    return db.sync_queue
      .where('nextRetry')
      .belowOrEqual(Date.now())
      .toArray();
  }

  static async markComplete(id: string): Promise<void> {
    await db.sync_queue.delete(id);
  }

  static async updateNextRetry(id: string): Promise<void> {
    await db.sync_queue.update(id, {
      retryCount: item => item.retryCount + 1,
      nextRetry: item => Date.now() + Math.pow(2, item.retryCount) * 1000
    });
  }
}
```

---

## Migration Strategy

### Phase 1: Database Schema (Week 1)
```bash
✅ Create ftue_state table
✅ Create consent_records table
✅ Create ftue_sync_queue table
✅ Add RLS policies
```

### Phase 2: Cloud Services (Week 2)
```bash
✅ FTUECloudSync service
✅ ConsentCloudSync service
✅ API endpoints (/api/ftue-parent, /api/ftue-kid, etc.)
✅ Sync retry queue
```

### Phase 3: Unified Hooks (Week 3)
```bash
✅ useFTUECloudSync (replaces useFtueDraft)
✅ useConsentSync (new)
✅ useLanguageSyncOnAuth (refactor)
```

### Phase 4: Integration (Week 4)
```bash
✅ Update FTUEFlow to use new hooks
✅ Update ParentVerification for cloud sync
✅ Update RoleSelection for cloud sync
✅ Test all personas (parent, kid, teacher)
```

---

## Benefits

| Aspect | Before | After |
|--------|--------|-------|
| **Data Persistence** | localStorage only | Database-first |
| **Multi-device** | Not synced | Automatic sync |
| **Consistency** | Eventual (slow) | Real-time |
| **FTUE Personas** | 3 separate flows | 1 unified engine |
| **Offline Support** | No offline queue | Smart retry queue |
| **Consent Tracking** | Per-persona | Unified records |
| **Language Sync** | Manual (your fix) | Automatic |
| **PIN Status** | Separate API | Integrated |

---

## Success Criteria

- [x] Build passes (no errors)
- [x] Provider ordering fixed
- [ ] Database schema created
- [ ] Cloud services implemented
- [ ] API endpoints deployed
- [ ] All FTUE personas use unified engine
- [ ] Consent works across all personas
- [ ] Language syncs for everyone
- [ ] Offline queue works
- [ ] Multi-device sync verified

---

## Files to Create/Modify

```
NEW:
├─ api/ftue-parent.ts
├─ api/ftue-kid.ts
├─ api/ftue-teacher.ts
├─ api/consent-accept.ts
├─ api/consent-pending.ts
├─ api/ftue-sync.ts
├─ services/ftue/FTUECloudSync.ts
├─ services/consent/ConsentCloudSync.ts
├─ services/ftue/FTUEOfflineStore.ts
├─ services/ftue/FTUESyncQueue.ts
├─ hooks/useFTUECloudSync.ts
├─ hooks/useConsentSync.ts
└─ supabase/migrations/2026051904_ftue_universal_schema.sql

MODIFY:
├─ components/ftue/FTUEFlow.tsx
├─ components/ftue/RoleSelection.tsx
├─ components/privacy/ParentVerification.tsx
├─ hooks/useLanguageSyncOnAuth.ts
└─ contexts/LanguageContext.tsx
```

This is your **production-grade cloud-first FTUE architecture** ready to scale across all personas.

