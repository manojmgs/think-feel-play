# 🚀 Cloud-First FTUE: Implementation Roadmap & Deployment Guide

## Status: Architecture Ready ✅

- [x] Fix provider ordering error (DONE)
- [x] Create unified database schema (DONE - migration ready)
- [x] Create FTUECloudSync service (DONE)
- [x] Create ConsentCloudSync service (DONE)
- [x] Architecture documentation (DONE)
- [x] Build passes with no errors (DONE)

---

## Target: Everything Cloud-First

### What This Means
- **ALL FTUE data** stored in database first, localStorage as fallback
- **ALL personas** (kid, parent, teacher) use single unified engine
- **ALL consent** tracked in single source of truth
- **ALL choices** synced automatically across devices
- **Offline-safe** with automatic retry queue

---

## Phase-by-Phase Implementation

### Phase 1: Database & API (Week 1)

#### Step 1.1: Deploy Database Migration
```bash
# Apply the new schema to Supabase
supabase link --project-ref YOUR_PROJECT
supabase db push

# Verifies:
✅ ftue_state table created
✅ consent_records table created  
✅ ftue_sync_queue table created
✅ All RLS policies applied
✅ Indexes optimized for queries
```

#### Step 1.2: Create API Endpoints

**Parent FTUE Endpoint** (`api/ftue-parent.ts`):
```typescript
// POST /api/ftue-parent - Save parent FTUE state
// GET /api/ftue-parent - Load parent FTUE state
// Handles: parent_email, parent_name, parent_pin_set, consent_version
```

**Kid FTUE Endpoint** (`api/ftue-kid.ts`):
```typescript
// POST /api/ftue-kid
// GET /api/ftue-kid
// Handles: kid_name, kid_age, avatar_config
```

**Teacher FTUE Endpoint** (`api/ftue-teacher.ts`):
```typescript
// POST /api/ftue-teacher
// GET /api/ftue-teacher
// Handles: teacher_name, teacher_email, teacher_path, school_code
```

**Consent Endpoints** (`api/consent-*.ts`):
```typescript
// POST /api/consent-accept - Record consent acceptance
// GET /api/consent-pending - Get pending consents for user
// GET /api/consent-history - Get consent acceptance history
```

**Sync Queue Endpoint** (`api/ftue-sync.ts`):
```typescript
// POST /api/ftue-sync - Retry pending syncs
// GET /api/ftue-sync-status - Check queue status
```

### Phase 2: Integration Hooks (Week 2)

#### Step 2.1: Create useFTUECloudSync Hook
```typescript
// hooks/useFTUECloudSync.ts
export function useFTUECloudSync(role: 'parent' | 'kid' | 'teacher') {
  // Returns: { state, setState, updateField, isLoading }
  // Handles: DB fetch, localStorage fallback, auto-save, retry queue
}
```

#### Step 2.2: Create useConsentSync Hook
```typescript
// hooks/useConsentSync.ts
export function useConsentSync() {
  // Returns: { consents, isLoading, recordConsent }
  // Handles: Pending consents, acceptance tracking, cross-device sync
}
```

#### Step 2.3: Refactor useLanguageSyncOnAuth Hook
```typescript
// Already created, now ensure it's used in LanguageContext
// Triggers consent sync queue retry on auth
```

### Phase 3: Component Integration (Week 3)

#### Step 3.1: Update FTUEFlow Component
**Before:**
```typescript
// Uses separate useFtueDraft for state
// Different flows for each persona
```

**After:**
```typescript
export function FTUEFlow({ onComplete }: FTUEFlowProps) {
  const [selectedRole, setSelectedRole] = useState<'parent' | 'kid' | 'teacher' | null>(null);
  
  // Single unified state management
  const { state, setState, updateField, isLoading } = useFTUECloudSync(
    selectedRole || 'parent'
  );
  const { consents, recordConsent } = useConsentSync();

  // All personas rendered through same component
  return (
    <>
      {!selectedRole && <RoleSelection onSelect={setSelectedRole} />}
      {selectedRole === 'parent' && <ParentFTUESteps {...} />}
      {selectedRole === 'kid' && <KidFTUESteps {...} />}
      {selectedRole === 'teacher' && <TeacherFTUESteps {...} />}
      {consents.length > 0 && <ConsentPanel {...} />}
    </>
  );
}
```

#### Step 3.2: Update ParentVerification Component
```typescript
// Replace localStorage-only email check with cloud-first API call
// POST /api/account-exists → checks DB + sends OTP

// Example:
const existingAccount = await fetch('/api/account-exists', {
  method: 'POST',
  body: JSON.stringify({ email })
});
```

#### Step 3.3: Update Role Selection
```typescript
// Save role selection to DB immediately
// useFTUECloudSync({ role: selectedRole })
```

#### Step 3.4: Update All Consent Flows
```typescript
// Replace individual consent tracking with unified ConsentCloudSync
// Export function: ConsentCloudSync.recordConsent()
```

### Phase 4: Testing & Deployment (Week 4)

#### Step 4.1: Unit Tests
```bash
✅ FTUECloudSync.saveFTUEState (online/offline)
✅ FTUECloudSync.loadFTUEState (DB/fallback)
✅ FTUECloudSync.retrySyncQueue (retry logic)
✅ ConsentCloudSync.recordConsent (all personas)
✅ ConsentCloudSync.getPendingConsents
```

#### Step 4.2: Integration Tests
```bash
✅ Parent FTUE: Full flow cloud-first
✅ Kid FTUE: Full flow cloud-first
✅ Teacher FTUE: Full flow cloud-first
✅ Offline → Online: Queue retry
✅ Cross-device: B sync from A's DB changes
✅ Consent: Unified tracking
```

#### Step 4.3: E2E Tests
```bash
✅ Parent: Name → PIN → Consent → DB synced
✅ Kid: Age → Avatar → Parent link → DB synced
✅ Teacher: Info → School → Classes → DB synced
✅ Multi-device: Device B sees Device A's choices
✅ Offline: Modify, go online, verify synced
```

#### Step 4.4: Production Deployment
```bash
# Week 4 Monday
git commit -m "feat: cloud-first FTUE for all personas"
git push origin main

# Wait for CI/CD build
# Deploy to staging first

# Week 4 Wednesday
# Verify staging tests pass
# Deploy to production

# Week 4 Friday
# Monitor logs, check sync queue health
# All good? Release! 🎉
```

---

## Success Metrics

### Before Deployment
- [ ] All tests pass (unit + integration + E2E)
- [ ] Build size acceptable
- [ ] No performance regressions
- [ ] API endpoints respond <200ms
- [ ] RLS policies secure

### After Deployment (Week 1)
- [ ] 95%+ sync success rate
- [ ] 0 FTUE data loss
- [ ] Offline queue processes <5min after online
- [ ] Cross-device sync verified
- [ ] No console errors in production

### After Stabilization (Week 2)
- [ ] All personas using unified engine
- [ ] 100% consent tracking coverage
- [ ] Multi-device sync seamless
- [ ] Offline users experience transparent
- [ ] Zero data inconsistencies

---

## Rollback Plan

If critical issues:

### Quick Rollback (Keep Data)
```bash
git revert HEAD  # Reverts integration code
npm run build && npm run deploy

# Data remains in DB:
# NEW code tries new APIs → fails → reverts to old flow
# OLD code still reads from DB via new migration
# Zero data loss, just features disabled
```

### Full Rollback (Rare)
```sql
-- Only if absolutely needed
DROP TABLE public.ftue_sync_queue;
DROP TABLE public.consent_records;
DROP TABLE public.ftue_state;
-- Old flows still work with localStorage fallback
```

---

## Deployment Command Checklist

### Prerequisites
```bash
# 1. Verify your Supabase project is linked
supabase projects list

# 2. Ensure you have write access
# 3. Have your git secrets/env ready
```

### Deployment Steps
```bash
# Step 1: Database
supabase db push
# Verify: Check Supabase dashboard → Migrations

# Step 2: Code
git add -A
git commit -m "feat: cloud-first FTUE architecture
- Unified FTUE engine for all personas (parent, kid, teacher)
- Cloud-first with offline fallback strategy
- FTUECloudSync service for state management
- ConsentCloudSync service for unified consent
- Database-first, localStorage as cache
- Automatic sync queue for offline changes"

git push origin main
# Wait for CI/CD to build

# Step 3: Verify
# Check: Your deployment dashboard
# Logs: API calls to /api/ftue-parent, /api/ftue-kid, etc.

# Step 4: Test in staging
npm run dev
# Test all 3 personas
# Test offline scenario
# Test cross-device
```

---

## Monitoring After Deployment

### Key Metrics
```typescript
// In your monitoring dashboard, watch:

[FTUECloudSync] Synced to DB: [role]
→ Should see: parent, kid, teacher
→ Rate: 1+ per user session

[FTUECloudSync] Retried sync queue: N items
→ Should see after any offline period
→ Should complete within 5 minutes

[ConsentCloudSync] Recorded consent: [type]
→ Should see: privacy, marketing, data_sharing, etc.
→ One per user per type

[ConsentCloudSync] Synced consent to DB: [type]
→ Should succeed >95% of time
→ Failures queued and retried
```

### Alert Triggers
```typescript
// Set up alerts for:

if (syncQueueSize > 100) {
  // Lots of pending syncs - API might be down
  alert('FTUE sync queue backing up');
}

if (apiLatency > 1000) {
  // API slow - might affect UX
  alert('FTUE API latency high');
}

if (dbErrorRate > 5%) {
  // DB having issues
  alert('Database error rate high');
}

if (consentDataInconsistency) {
  // Consent records don't match localStorage
  alert('Consent data mismatch detected');
}
```

---

## FAQ: Common Questions

### Q: What if network fails during FTUE?
**A:** FTUECloudSync saves to localStorage immediately. When user logs in later, sync queue retries. User doesn't lose any progress.

### Q: Can user complete FTUE offline?
**A:** Yes! Each step saves locally. When user goes online, automatic sync to DB. Transparent to user.

### Q: What about password reset? PIN reset?
**A:** Current implementation (api/parent-pin.ts) already cloud-first. PIN status served from DB with localStorage cache.

### Q: Do I migrate existing FTUE data?
**A:** Migration script (future):
```typescript
// Copy from old ftue_draft storage to new ftue_state table
// One-time, triggered on first auth after deploy
```

### Q: What's the database size impact?
**A:** ~1KB per user (FTUE state + consent records). 1M users = ~1GB storage. Manageable.

### Q: Can I A/B test the new system?
**A:** Yes! Feature flag:
```typescript
const useCloudFirstFTUE = featureFlags.get('cloud_first_ftue');
// Route: old code for 10%, new code for 90%
```

---

## Architecture Decision Log

### Why Cloud-First (Not Offline-First)?
- ✅ App is primarily online
- ✅ DB is source of truth (legally required for consent)
- ✅ Multi-device sync requirement
- ✅ Offline is fallback, not primary mode

### Why Single FTUE Engine (Not 3 Separate Flows)?
- ✅ Reduces code duplication (3 flows → 1 engine)
- ✅ Easier to maintain (1 state mgmt vs 3)
- ✅ Consent unified automatically
- ✅ Language sync applies to all personas
- ❌ Slightly more complex component (mitigated by sub-components)

### Why Retry Queue in localStorage (Not Server-Side)?
- ✅ Offline support (server doesn't see offline clients)
- ✅ Simpler architecture (no additional DB table for queues initially)
- ✅ Client-side exponential backoff
- ❌ Limited to localStorage capacity (mitigated by reasonable queue size)

---

## Success Stories (After Deployment)

```
User A (Parent):
1. Selects Hindi in FTUE (saved to localStorage)
2. Goes offline
3. Sets PIN + name (saved to localStorage)  
4. Logs out, goes online
5. Logs back in
6. Sync queue triggers
7. All data synced to DB ✓
8. Opens on Device B
9. Sees Hindi + PIN + name from DB ✓

User B (Teacher):
1. Starts FTUE, selects school path
2. Network flakes
3. Continues offline
4. Chooses school code
5. Goes online
6. All auto-synced ✓
7. Refreshes page
8. Data loads from DB ✓
9. Colleague sees in admin dashboard ✓

User C (Kid's Account via Parent):
1. Parent creates account in parallel
2. Different device, different browser
3. Consent accepted on parent device
4. Kid device loads → sees approved consent ✓
5. All tracked in unified consent_records table ✓
```

---

## Next Steps for You

1. **NOW:** Read this document + architecture doc
2. **Week 1:** 
   - Apply DB migration
   - Create API endpoints
   - Run staging tests
3. **Week 2:** Integrate hooks into components
4. **Week 3:** Full E2E testing
5. **Week 4:** Production deployment + monitoring

**Total effort:** ~4 weeks for full implementation + stabilization

**Payoff:** Universal, resilient, cloud-first FTUE that works for everyone.

---

## Questions? 

Check: `doc/CLOUD_FIRST_FTUE_ARCHITECTURE.md` for complete technical details.

You're building a world-class onboarding experience. Let's ship it! 🚀

