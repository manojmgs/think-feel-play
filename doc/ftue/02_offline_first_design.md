# Offline-First Architecture
**Status:** Design v1.0 | **Binding for all development**

---

## Core Principle

> Offline-first is not a feature — it is the foundation.
> Every write goes local first. Cloud is a secondary destination, never a requirement.

---

## Storage Hierarchy

```
TIER 1 — localStorage (sync, instant)
  Purpose: Fast reads, UI state, crash recovery
  Limit: ~5MB per origin
  Risk: Cleared by browser under storage pressure

TIER 2 — IndexedDB (async, durable)
  Purpose: Structured data, large payloads, migration-safe
  Limit: Quota-based (typically GBs)
  Risk: Not available in all private browsing modes

TIER 3 — MariaDB via Express API (cloud, authoritative)
  Purpose: Source of truth, cross-device sync, analytics
  Limit: Unlimited
  Risk: Requires network
```

**Write order:** Tier 1 → Tier 2 → enqueue Tier 3 write via `SyncQueue`

**Read order:** Tier 1 (fastest) → Tier 2 (durable) → Tier 3 (fresh, if online)

---

## SyncQueue

All writes destined for MariaDB go through `offlineSyncQueue`:

```typescript
interface SyncOperation {
  id: string;
  type: 'MIGRATE_SESSION' | 'SAVE_CONSENT' | 'SAVE_PROFILE' | 'FTUE_COMPLETE' | 'SESSION_END';
  payload: Record<string, unknown>;
  priority: 'critical' | 'high' | 'normal';
  retryCount: number;
  createdAt: string;
}

class SyncQueue {
  enqueue(op: SyncOperation): void {
    this.queue.push(op);
    this.persist();          // Save queue to IndexedDB
    this.attemptFlush();     // Try immediately if online
  }

  async attemptFlush(): Promise<void> {
    if (!navigator.onLine) return;
    for (const op of this.prioritisedQueue()) {
      try {
        await this.execute(op);
        this.dequeue(op.id);
      } catch (e) {
        op.retryCount++;
        if (op.retryCount > 5) this.moveToDeadLetter(op);
      }
    }
  }
}

// Register in bootstrap.ts:
window.addEventListener('online', () => syncQueue.attemptFlush());
```

---

## Demo localStorage Schema

```typescript
interface DemoKidSession {
  version: 2;
  id: string;                    // 'demo_' + nanoid(8)
  mode: 'demo';
  childName: string;
  ageGroup: AgeGroup;
  sessions: DemoSessionRecord[];
  ftueStep: number;
  insightGenerated?: string;
  conversionAttempts: number;
  expiresAt: string;             // new Date(createdAt + 7 days).toISOString()
  syncedToCloud: false;
  createdAt: string;
}

interface DemoSessionRecord {
  sessionId: string;
  answeredAt: string;
  questions: {
    questionId: string;
    choiceId: string;
    helpfulness: 1 | 2 | 3 | 4 | 5;
    timeSpentMs: number;
    bloomLevel: string;
    emotionalProximity: string;
  }[];
  regulationAnchorCompleted: boolean;
  insightGenerated?: string;
}
```

---

## GDPR Offline-First Rules (EU/Italy)

| Stage | Data Collected | Stored Where | Synced to Cloud? | Consent Required |
|---|---|---|---|---|
| FTUE Step 1 — Value prop | None | — | No | None |
| FTUE Step 2 — GDPR consent | Consent record | IndexedDB **first** | No | Essential (to proceed) |
| FTUE Step 3 — Account creation | Email | localStorage → SyncQueue | Only when online | Essential |
| FTUE Step 4 — Child profile | Name, age | localStorage → SyncQueue | Only when online | Essential |
| Analytics consent given | Analytics flag | localStorage | Yes | Analytics |
| AI consent given | AI flag | localStorage | Yes | AI opt-in |

**Binding rule:** Cloud sync is blocked until analytics consent is given. Essential consent = local only.

---

## Offline FTUE Resumption

```typescript
// On every FTUE page load:
const draft = await ftueDraftStore.load() ?? fromLocalStorage();
if (draft && draft.schemaVersion === CURRENT_SCHEMA_VERSION) {
  if (!isTrivialStep(draft.currentStep)) {
    resumeFromStep(draft.currentStep);
    showBanner("Welcome back — let's continue where you left off.");
  }
}
```

Trivial steps (splash, language, role) reset to start. Non-trivial steps (consent onwards) resume exactly.

---

## IndexedDB Store Versions

```
ftue:draft:v1      — FTUEState draft
ftue:completed:v1  — Completion marker + role
ftue:sync:v1       — Pending sync payload
demo:kid:v1        — DemoKid session data
consent:v1         — Consent records (required before play)
```

**Migration rule:** When incrementing a store version, the new store open must delete all keys from the previous version store. No orphaned data.

---

## Performance Targets

| Metric | Target |
|---|---|
| FTUE first contentful paint | < 1.5s |
| Time to interactive | < 3s |
| localStorage write (sync) | < 1ms |
| IndexedDB write (async) | < 50ms |
| SyncQueue flush on reconnect | < 5s for all queued writes |
| Demo session answer persisted | < 100ms from tap |
