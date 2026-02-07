# Phase 4: Compliance, Audit Logs & Cleanup Jobs

**Goal**: Implement COPPA/GDPR compliance features, audit logging, data export/delete, and automated cleanup jobs.

**Status**: 🔴 NOT STARTED

**Estimated Time**: 2-3 days

**Prerequisites**: Phase 1, 2, 3 complete

**Priority**: 🔴 CRITICAL FOR PRODUCTION

---

## Compliance Requirements

### COPPA (Children's Online Privacy Protection Act - US)
- ✅ Parental consent before collecting data from kids under 13
- ✅ No email/phone from kids
- ⚠️ Parent must be able to review/delete kid data
- ⚠️ Audit log of consent events

### GDPR (General Data Protection Regulation - EU/UK)
- ✅ Explicit consent required
- ⚠️ Right to access (data export)
- ⚠️ Right to be forgotten (data deletion)
- ⚠️ Audit trail of consent changes
- ⚠️ Data minimization (only collect necessary data)

---

## Tasks

### Task 4.1: Create consent_audit_log Table & Model

**Priority**: 🔴 HIGH

**Migration SQL**:
```sql
CREATE TABLE consent_audit_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  consent_type ENUM('parent_verification', 'data_sharing', 'marketing', 'teacher_student') NOT NULL,
  consented BOOLEAN NOT NULL,
  consent_json JSON NULL,
  ip_address VARCHAR(45) NULL,
  user_agent TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_audit_user_id (user_id),
  INDEX idx_audit_created (created_at)
);
```

**Sequelize Model**: `backend/src/models/ConsentAuditLog.ts`

```typescript
import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

type ConsentType = 'parent_verification' | 'data_sharing' | 'marketing' | 'teacher_student';

class ConsentAuditLog extends Model<InferAttributes<ConsentAuditLog>, InferCreationAttributes<ConsentAuditLog>> {
  declare id: CreationOptional<number>;
  declare user_id: number;
  declare consent_type: ConsentType;
  declare consented: boolean;
  declare consent_json: CreationOptional<Record<string, unknown> | null>;
  declare ip_address: CreationOptional<string | null>;
  declare user_agent: CreationOptional<string | null>;
  declare readonly created_at: CreationOptional<Date>;
}

ConsentAuditLog.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    consent_type: {
      type: DataTypes.ENUM('parent_verification', 'data_sharing', 'marketing', 'teacher_student'),
      allowNull: false
    },
    consented: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },
    consent_json: {
      type: DataTypes.JSON,
      allowNull: true
    },
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    user_agent: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'consent_audit_log',
    timestamps: false,
    underscored: true,
    createdAt: 'created_at'
  }
);

export default ConsentAuditLog;
```

**Export in models/index.ts**:
```typescript
import ConsentAuditLog from './ConsentAuditLog';

export {
  // ...existing
  ConsentAuditLog
};
```

---

### Task 4.2: Add Audit Logging to link-pending

**Priority**: 🔴 HIGH

**File**: `backend/src/routes/parent.ts`

**Changes**: In POST /parent/link-pending transaction, after consuming pending consent:

```typescript
import { ConsentAuditLog } from '../models';

// After marking pending consumed
pending.consumed = true;
pending.consumed_at = new Date();
pending.consumed_by_user_id = user.id;
await pending.save({ transaction });

// NEW: Log consent to audit table
await ConsentAuditLog.create({
  user_id: user.id,
  consent_type: 'parent_verification',
  consented: true,
  consent_json: pending.consent_json,
  ip_address: req.ip || req.headers['x-forwarded-for'] as string || null,
  user_agent: req.headers['user-agent'] || null
} as any, { transaction });
```

---

### Task 4.3: Add POST /api/v1/profiles/:id/consent-audit Endpoint

**Priority**: 🟡 MEDIUM

**File**: `backend/src/routes/profiles.ts`

**Purpose**: Log consent events when parent grants/revokes permissions

**Endpoint**: POST /api/v1/profiles/:id/consent-audit

**Body**:
```json
{
  "consentType": "data_sharing" | "marketing" | "teacher_student",
  "consented": true | false
}
```

**Implementation**:
```typescript
router.post('/:id/consent-audit', asyncHandler(async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user) throw ApiError.unauthorized();
  
  const profileId = parseInt(req.params.id, 10);
  const { consentType, consented } = req.body;
  
  // Validate profile ownership
  const dbUser = await User.findOne({ where: { firebase_uid: user.uid } });
  if (!dbUser) throw ApiError.notFound('User');
  
  const profile = await Profile.findByPk(profileId);
  if (!profile || profile.user_id !== dbUser.id) {
    throw ApiError.forbidden('Not your profile');
  }
  
  // Log consent
  await ConsentAuditLog.create({
    user_id: dbUser.id,
    consent_type: consentType,
    consented,
    consent_json: req.body,
    ip_address: req.ip || null,
    user_agent: req.headers['user-agent'] || null
  } as any);
  
  res.json({ success: true });
}));
```

---

### Task 4.4: Add GET /api/v1/users/me/gdpr-export (Data Export)

**Priority**: 🔴 HIGH

**File**: `backend/src/routes/users.ts`

**Endpoint**: GET /api/v1/users/me/gdpr-export

**Auth**: Required

**Purpose**: Export all user data in machine-readable format (JSON)

**Implementation**:
```typescript
router.get('/me/gdpr-export', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  
  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User');
  
  // Gather all user data
  const profiles = await Profile.findAll({ where: { user_id: user.id } });
  const sessions = await GameSession.findAll({ 
    where: { profile_id: profiles.map(p => p.id) },
    limit: 1000, // Cap to prevent huge exports
    order: [['started_at', 'DESC']]
  });
  const auditLogs = await ConsentAuditLog.findAll({ where: { user_id: user.id } });
  
  const exportData = {
    user: {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
      created_at: user.created_at
    },
    profiles: profiles.map(p => ({
      id: p.id,
      name: p.name,
      age: p.age,
      created_at: p.created_at
    })),
    sessions: sessions.map(s => ({
      id: s.id,
      profile_id: s.profile_id,
      game_type: s.game_type,
      score: s.score,
      started_at: s.started_at
    })),
    consent_history: auditLogs.map(log => ({
      consent_type: log.consent_type,
      consented: log.consented,
      created_at: log.created_at
    })),
    exported_at: new Date().toISOString()
  };
  
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="pequemente_data_${user.id}_${Date.now()}.json"`);
  res.json(exportData);
}));
```

**Test**:
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3001/api/v1/users/me/gdpr-export \
  --output my_data.json
```

---

### Task 4.5: Add DELETE /api/v1/users/me/gdpr-delete (Right to be Forgotten)

**Priority**: 🔴 HIGH

**File**: `backend/src/routes/users.ts`

**Endpoint**: DELETE /api/v1/users/me/gdpr-delete

**Auth**: Required

**Purpose**: Permanently delete user and all associated data

**Implementation**:
```typescript
router.delete('/me/gdpr-delete', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  
  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User');
  
  const transaction = await sequelize.transaction();
  try {
    // Delete in order (respect foreign keys)
    
    // 1. Delete game sessions (linked to profiles)
    const profiles = await Profile.findAll({ where: { user_id: user.id }, transaction });
    const profileIds = profiles.map(p => p.id);
    await GameSession.destroy({ where: { profile_id: profileIds }, transaction });
    
    // 2. Delete profiles
    await Profile.destroy({ where: { user_id: user.id }, transaction });
    
    // 3. Delete consent audit logs
    await ConsentAuditLog.destroy({ where: { user_id: user.id }, transaction });
    
    // 4. Delete pending consents
    await PendingConsent.destroy({ where: { consumed_by_user_id: user.id }, transaction });
    
    // 5. Delete user
    await user.destroy({ transaction });
    
    // 6. Delete Firebase Auth user
    try {
      const { auth: firebaseAuth } = await import('../config/firebase-admin');
      await firebaseAuth.deleteUser(req.user.uid);
    } catch (err) {
      console.warn('[gdpr-delete] Failed to delete Firebase user', err);
      // Continue - DB deletion is more critical
    }
    
    await transaction.commit();
    
    res.json({ success: true, message: 'All data permanently deleted' });
  } catch (err) {
    await transaction.rollback();
    console.error('[gdpr-delete] Error', err);
    throw err;
  }
}));
```

**Test**:
```bash
curl -X DELETE -H "Authorization: Bearer TOKEN" \
  http://localhost:3001/api/v1/users/me/gdpr-delete
```

---

### Task 4.6: Create Cleanup Script for Expired Pending Records

**Priority**: 🔴 HIGH

**File**: `backend/scripts/cleanup_pending.ts` (new)

**Purpose**: Delete expired pending_consents and pending_teacher_verifications

**Implementation**:
```typescript
import { sequelize, PendingConsent, PendingTeacherVerification } from '../src/models';

async function cleanupExpired() {
  try {
    await sequelize.authenticate();
    console.log('[Cleanup] Connected to database');
    
    const now = new Date();
    
    // Delete expired pending consents
    const deletedConsents = await PendingConsent.destroy({
      where: {
        expires_at: { [Op.lt]: now }
      }
    });
    console.log(`[Cleanup] Deleted ${deletedConsents} expired pending consents`);
    
    // Delete consumed pending consents older than 7 days
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const deletedConsumed = await PendingConsent.destroy({
      where: {
        consumed: true,
        consumed_at: { [Op.lt]: sevenDaysAgo }
      }
    });
    console.log(`[Cleanup] Deleted ${deletedConsumed} old consumed consents`);
    
    // Delete expired teacher verifications
    const deletedTeachers = await PendingTeacherVerification.destroy({
      where: {
        expires_at: { [Op.lt]: now }
      }
    });
    console.log(`[Cleanup] Deleted ${deletedTeachers} expired teacher verifications`);
    
    console.log('[Cleanup] ✅ Cleanup complete');
    process.exit(0);
  } catch (err) {
    console.error('[Cleanup] ❌ Error:', err);
    process.exit(1);
  }
}

cleanupExpired();
```

**Add to package.json scripts**:
```json
{
  "scripts": {
    "cleanup": "ts-node scripts/cleanup_pending.ts"
  }
}
```

**Test**:
```bash
cd backend
npm run cleanup
```

**Schedule as cron job** (production):
```cron
0 * * * * cd /app/backend && npm run cleanup >> /var/log/cleanup.log 2>&1
```

---

### Task 4.7: Add Email Verification Reminder Job

**Priority**: 🟢 LOW (nice to have)

**File**: `backend/scripts/send_verification_reminders.ts` (new)

**Purpose**: Send reminder emails to parents who haven't verified after 24h

**Implementation**:
```typescript
import { PendingConsent } from '../src/models';
import { Op } from 'sequelize';

async function sendReminders() {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  const pendingReminders = await PendingConsent.findAll({
    where: {
      consumed: false,
      created_at: { [Op.lt]: twentyFourHoursAgo },
      // TODO: Add reminder_sent flag to avoid duplicate reminders
    }
  });
  
  for (const pending of pendingReminders) {
    // TODO: Integrate email service (SendGrid, AWS SES, etc.)
    console.log(`[Reminder] Would send to ${pending.normalized_email}`);
    
    // Mark reminder sent (add reminder_sent_at column to pending_consents)
    // await pending.update({ reminder_sent_at: new Date() });
  }
  
  console.log(`[Reminder] Sent ${pendingReminders.length} reminders`);
}

sendReminders().then(() => process.exit(0));
```

---

### Task 4.8: Add Orphan User Reconciliation Script

**Priority**: 🟡 MEDIUM

**File**: `backend/scripts/reconcile_orphans.ts` (new)

**Purpose**: Find users with firebase_uid but no email (incomplete records)

**Implementation**:
```typescript
import { User } from '../src/models';
import { Op } from 'sequelize';

async function findOrphans() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  
  const orphans = await User.findAll({
    where: {
      firebase_uid: { [Op.ne]: null },
      [Op.or]: [
        { email: null },
        { email: '' }
      ],
      created_at: { [Op.lt]: sevenDaysAgo }
    }
  });
  
  console.log(`[Reconcile] Found ${orphans.length} orphan users`);
  
  // Export CSV for manual review
  console.log('id,firebase_uid,created_at');
  orphans.forEach(user => {
    console.log(`${user.id},${user.firebase_uid},${user.created_at}`);
  });
  
  // Option: Auto-delete orphans older than X days (be careful!)
  // await User.destroy({ where: { id: orphans.map(u => u.id) } });
}

findOrphans().then(() => process.exit(0));
```

**Run**:
```bash
cd backend
npm run reconcile-orphans > orphans.csv
```

---

## Testing

### Unit Tests

**File**: `backend/tests/compliance.test.ts`

- [ ] Consent audit log created on link-pending
- [ ] GET /gdpr-export returns user data
- [ ] DELETE /gdpr-delete removes all user data
- [ ] Cleanup script deletes expired pending records
- [ ] Orphan reconciliation script finds incomplete users

### E2E Test

**File**: `tests/e2e/gdpr-compliance.spec.ts`

```typescript
test('GDPR data export and delete', async ({ page }) => {
  // Sign in as parent
  await page.goto('/login');
  // ... sign in
  
  // Go to settings
  await page.goto('/settings');
  
  // Export data
  const downloadPromise = page.waitForEvent('download');
  await page.click('button:has-text("Export My Data")');
  const download = await downloadPromise;
  
  // Verify download
  expect(download.suggestedFilename()).toMatch(/pequemente_data_.*\.json/);
  
  // Delete account
  await page.click('button:has-text("Delete My Account")');
  await page.click('button:has-text("Confirm Delete")');
  
  // Should redirect to home
  await expect(page).toHaveURL('/');
  
  // Verify cannot sign in again (user deleted)
  await page.goto('/login');
  // ... attempt sign in
  // Should show error
});
```

---

## Compliance Checklist ✅

### COPPA
- [x] Parental consent before kid profile creation
- [x] No email/phone collected from kids
- [ ] Parent can review kid data (export)
- [ ] Parent can delete kid data (GDPR delete)
- [ ] Audit log of consent events

### GDPR
- [x] Explicit consent capture
- [ ] Right to access (data export endpoint)
- [ ] Right to be forgotten (delete endpoint)
- [ ] Audit trail (consent_audit_log)
- [x] Data minimization (minimal PII)

---

## Definition of Done ✅

- [ ] consent_audit_log table and model created
- [ ] Audit logging added to link-pending
- [ ] POST /profiles/:id/consent-audit endpoint
- [ ] GET /users/me/gdpr-export endpoint
- [ ] DELETE /users/me/gdpr-delete endpoint
- [ ] Cleanup script created and scheduled
- [ ] Email reminder job created (optional)
- [ ] Orphan reconciliation script created
- [ ] Unit tests pass
- [ ] E2E GDPR test passes

---

## Next Phase

After Phase 4 → **Phase 5: Mobile Sync (Firestore)** (`PHASE5-mobile-sync.md`) - Optional
