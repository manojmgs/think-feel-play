# Phase 3: Teacher FTUE - Verification & Approval

**Goal**: Teachers can sign up with institutional verification, get admin approval, and create/manage student profiles with parent consent.

**Status**: 🔴 NOT STARTED

**Estimated Time**: 2-3 days

**Prerequisites**: Phase 1 (Parent FTUE) complete

---

## Architecture Decisions

### Teacher Verification Flow
1. Teacher submits email + institution name
2. System checks:
   - **Option A**: Domain whitelist (e.g., @school.edu) → auto-approve
   - **Option B**: Manual admin approval required
3. After approval, teacher can sign in and link Firebase auth
4. Teacher creates student profiles → requires parent consent approval

### Teacher vs Parent Differences
- Teachers can view multiple student profiles (not owned by them)
- Teachers assign homework/games, view student progress
- Teachers cannot modify student profiles without parent permission
- Parent consent required before teacher can see student data

---

## Tasks

### Task 3.1: Create pending_teacher_verifications Table & Model

**Priority**: 🔴 HIGH

**Migration SQL**:
```sql
CREATE TABLE pending_teacher_verifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  normalized_email VARCHAR(255) NOT NULL,
  institution_name VARCHAR(255) NOT NULL,
  verification_code VARCHAR(20) NULL,
  admin_approved BOOLEAN DEFAULT FALSE,
  approved_by INT NULL, -- FK users(id) - admin who approved
  expires_at TIMESTAMP NULL DEFAULT (NOW() + INTERVAL 7 DAY),
  consumed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_teacher_pending_email (normalized_email),
  INDEX idx_teacher_pending_expires (expires_at)
);
```

**Sequelize Model**: `backend/src/models/PendingTeacherVerification.ts`

```typescript
import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class PendingTeacherVerification extends Model<
  InferAttributes<PendingTeacherVerification>, 
  InferCreationAttributes<PendingTeacherVerification>
> {
  declare id: CreationOptional<number>;
  declare normalized_email: string;
  declare institution_name: string;
  declare verification_code: CreationOptional<string | null>;
  declare admin_approved: CreationOptional<boolean>;
  declare approved_by: CreationOptional<number | null>;
  declare expires_at: CreationOptional<Date | null>;
  declare consumed: CreationOptional<boolean>;
  declare readonly created_at: CreationOptional<Date>;
  declare readonly updated_at: CreationOptional<Date>;
}

PendingTeacherVerification.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    normalized_email: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    institution_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    verification_code: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    admin_approved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    approved_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    consumed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'pending_teacher_verifications',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
);

export default PendingTeacherVerification;
```

**Export in models/index.ts**:
```typescript
import PendingTeacherVerification from './PendingTeacherVerification';

export {
  // ... existing
  PendingTeacherVerification
};
```

---

### Task 3.2: Add POST /api/v1/pending/teacher-verification (Public)

**Priority**: 🔴 HIGH

**File**: `backend/src/routes/pending.ts` (extend existing file)

**Endpoint**: POST /api/v1/pending/teacher-verification

**Body**:
```json
{
  "email": "teacher@school.edu",
  "institutionName": "Springfield Elementary",
  "verificationCode": "ABC123" // optional
}
```

**Implementation**:
```typescript
import { PendingTeacherVerification } from '../models';

// Domain whitelist for auto-approval
const APPROVED_DOMAINS = (process.env.TEACHER_APPROVED_DOMAINS || '').split(',').filter(Boolean);

router.post('/teacher-verification', asyncHandler(async (req: Request, res: Response) => {
  const { email, institutionName, verificationCode } = req.body;
  
  if (!email || !institutionName) {
    throw ApiError.badRequest('Email and institution name are required');
  }
  
  const normalizedEmail = normalizeEmail(email)!;
  const domain = normalizedEmail.split('@')[1];
  
  // Check if domain is whitelisted
  const autoApprove = APPROVED_DOMAINS.includes(domain);
  
  // TTL 7 days
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  
  // Upsert
  let pending = await PendingTeacherVerification.findOne({ 
    where: { normalized_email: normalizedEmail, consumed: false } 
  });
  
  if (pending) {
    pending.institution_name = institutionName;
    pending.verification_code = verificationCode || null;
    pending.admin_approved = autoApprove;
    pending.expires_at = expiresAt;
    await pending.save();
  } else {
    pending = await PendingTeacherVerification.create({
      normalized_email: normalizedEmail,
      institution_name: institutionName,
      verification_code: verificationCode || null,
      admin_approved: autoApprove,
      expires_at: expiresAt,
      consumed: false
    } as any);
  }
  
  res.json({ 
    success: true, 
    requiresApproval: !autoApprove,
    expiresAt: pending.expires_at 
  });
}));
```

**Test**:
```bash
curl -X POST http://localhost:3001/api/v1/pending/teacher-verification \
  -H "Content-Type: application/json" \
  -d '{"email":"teacher@school.edu","institutionName":"Test School"}'
```

---

### Task 3.3: Add POST /api/v1/teacher/link-pending (Authenticated)

**Priority**: 🔴 HIGH

**File**: `backend/src/routes/teacher.ts` (new file)

**Endpoint**: POST /api/v1/teacher/link-pending

**Auth**: Required (Firebase token)

**Implementation**:
```typescript
import { Router, Request, Response } from 'express';
import { User, PendingTeacherVerification } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { sequelize } from '../config/database';

const router = Router();

router.post('/link-pending', asyncHandler(async (req: Request, res: Response) => {
  const firebaseUser = (req as any).user;
  if (!firebaseUser || !firebaseUser.uid) {
    throw ApiError.unauthorized();
  }
  
  const { email } = req.body as { email?: string };
  const normalizedEmail = (email || firebaseUser.email)?.toLowerCase().trim();
  
  if (!normalizedEmail) {
    throw ApiError.badRequest('Email is required');
  }
  
  const transaction = await sequelize.transaction();
  try {
    // Find pending teacher verification
    const pending = await PendingTeacherVerification.findOne({
      where: { normalized_email: normalizedEmail, consumed: false, admin_approved: true },
      transaction
    });
    
    if (!pending) {
      await transaction.rollback();
      res.json({ merged: false, reason: 'no_pending_or_not_approved' });
      return;
    }
    
    // Find or create user
    let user = await User.findOne({ where: { firebase_uid: firebaseUser.uid }, transaction });
    
    if (!user) {
      user = await User.findOne({ where: { normalized_email: normalizedEmail }, transaction });
      
      if (user) {
        if (!user.firebase_uid) {
          await user.update({ firebase_uid: firebaseUser.uid }, { transaction });
        } else if (user.firebase_uid !== firebaseUser.uid) {
          await transaction.rollback();
          res.json({ merged: false, reason: 'conflict' });
          return;
        }
      } else {
        user = await User.create({
          firebase_uid: firebaseUser.uid,
          email: firebaseUser.email ?? normalizedEmail,
          normalized_email: normalizedEmail,
          display_name: firebaseUser.name ?? null,
          role: 'teacher'
        } as any, { transaction });
      }
    }
    
    // Mark pending consumed
    pending.consumed = true;
    pending.consumed_at = new Date();
    await pending.save({ transaction });
    
    await transaction.commit();
    
    res.json({ 
      merged: true, 
      user: { id: user.id, firebase_uid: user.firebase_uid, email: user.email, role: user.role }, 
      consumedAt: pending.consumed_at 
    });
  } catch (err) {
    await transaction.rollback();
    console.error('[teacher/link-pending] Error', err);
    throw err;
  }
}));

export default router;
```

**Mount in app.ts**:
```typescript
import teacherRouter from './routes/teacher';

app.use('/api/v1/teacher', authMiddleware, teacherRouter);
```

---

### Task 3.4: Add Admin Approval Endpoints

**Priority**: 🟡 MEDIUM

**File**: `backend/src/routes/admin.ts` (new or extend existing)

#### GET /api/v1/admin/pending-teacher-verifications

```typescript
router.get('/pending-teacher-verifications', asyncHandler(async (req: Request, res: Response) => {
  const user = (req as any).user;
  
  const dbUser = await User.findOne({ where: { firebase_uid: user.uid } });
  if (!dbUser || dbUser.role !== 'admin') {
    throw ApiError.forbidden('Admin only');
  }
  
  const pending = await PendingTeacherVerification.findAll({
    where: { admin_approved: false, consumed: false },
    order: [['created_at', 'DESC']]
  });
  
  res.json(pending);
}));
```

#### POST /api/v1/admin/approve-teacher/:id

```typescript
router.post('/approve-teacher/:id', asyncHandler(async (req: Request, res: Response) => {
  const user = (req as any).user;
  
  const dbUser = await User.findOne({ where: { firebase_uid: user.uid } });
  if (!dbUser || dbUser.role !== 'admin') {
    throw ApiError.forbidden('Admin only');
  }
  
  const id = parseInt(req.params.id, 10);
  const pending = await PendingTeacherVerification.findByPk(id);
  
  if (!pending) {
    throw ApiError.notFound('Teacher verification request');
  }
  
  pending.admin_approved = true;
  pending.approved_by = dbUser.id;
  await pending.save();
  
  // TODO: Send email to teacher that they're approved
  
  res.json({ success: true });
}));
```

---

### Task 3.5: Create TeacherVerification Component (Frontend)

**Priority**: 🔴 HIGH

**File**: `src/components/ftue/TeacherVerification.tsx` (new)

```tsx
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import { ApiClient } from '@/services/api/ApiClient';

export function TeacherVerification() {
  const [email, setEmail] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [requiresApproval, setRequiresApproval] = useState(false);

  const handleSubmit = async () => {
    if (!email || !institutionName) {
      toast({ title: 'Please fill all required fields', variant: 'destructive' });
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await ApiClient.pending.createTeacherVerification({ 
        email, 
        institutionName, 
        verificationCode 
      });
      
      setRequiresApproval(result.requiresApproval);
      setSubmitted(true);
      
      if (result.requiresApproval) {
        toast({ 
          title: 'Verification submitted', 
          description: 'You will receive an email within 24 hours after admin approval.' 
        });
      } else {
        toast({ 
          title: 'Approved!', 
          description: 'You can now sign in with your institutional account.' 
        });
      }
    } catch (err) {
      console.error('Failed to submit verification', err);
      toast({ title: 'Submission failed', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md text-center space-y-4">
          <h1 className="text-3xl font-bold">
            {requiresApproval ? 'Pending Approval' : 'Approved!'}
          </h1>
          <p className="text-muted-foreground">
            {requiresApproval 
              ? 'An admin will review your request within 24 hours. You will receive an email when approved.' 
              : 'Your institutional email has been verified. Please sign in to continue.'}
          </p>
          <Button onClick={() => window.location.href = '/login'}>
            Go to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-3xl font-bold">Teacher Verification</h1>
        <p className="text-muted-foreground">
          Verify your institutional email to access teacher features.
        </p>
        
        <div>
          <label className="block mb-2 font-medium">Institutional Email*</label>
          <Input 
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teacher@school.edu"
          />
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Institution Name*</label>
          <Input 
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
            placeholder="Springfield Elementary School"
          />
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Verification Code (if provided)</label>
          <Input 
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            placeholder="Optional"
          />
        </div>
        
        <Button onClick={handleSubmit} disabled={isLoading} className="w-full">
          {isLoading ? 'Submitting...' : 'Submit Verification'}
        </Button>
      </div>
    </div>
  );
}
```

---

### Task 3.6: Add Teacher Sign-In Flow

**Priority**: 🟡 MEDIUM

**File**: Extend `src/pages/Login.tsx` or create `TeacherSignIn.tsx`

**Flow**:
1. After teacher submits verification and is approved
2. Teacher clicks "Sign in" → Google OAuth (same as parent)
3. On success → call `ApiClient.teacher.linkPending({ email })`
4. If merged → navigate to `/teacher-dashboard`
5. If not approved yet → show message

---

### Task 3.7: Create AdminApprovalPanel Component

**Priority**: 🟢 LOW (can be done later)

**File**: `src/components/admin/AdminApprovalPanel.tsx` (new)

**Purpose**: Admin views pending teacher verifications and approves them

```tsx
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { ApiClient } from '@/services/api/ApiClient';

export function AdminApprovalPanel() {
  const [pending, setPending] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadPending();
  }, []);

  const loadPending = async () => {
    try {
      const result = await ApiClient.admin.getPendingTeacherVerifications();
      setPending(result.data || []);
    } catch (err) {
      toast({ title: 'Failed to load pending verifications', variant: 'destructive' });
    }
  };

  const handleApprove = async (id: number) => {
    setIsLoading(true);
    try {
      await ApiClient.admin.approveTeacher(id);
      toast({ title: 'Teacher approved!' });
      loadPending(); // Refresh list
    } catch (err) {
      toast({ title: 'Failed to approve', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Pending Teacher Verifications</h1>
      
      {pending.length === 0 && <p className="text-muted-foreground">No pending verifications.</p>}
      
      <div className="space-y-4">
        {pending.map(item => (
          <div key={item.id} className="border p-4 rounded">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold">{item.normalized_email}</p>
                <p className="text-sm text-muted-foreground">{item.institution_name}</p>
                <p className="text-xs text-muted-foreground">Submitted: {new Date(item.created_at).toLocaleDateString()}</p>
              </div>
              <Button onClick={() => handleApprove(item.id)} disabled={isLoading}>
                Approve
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Testing

### Unit Tests

**File**: `backend/tests/teacher.test.ts`

- [ ] POST /pending/teacher-verification with approved domain → auto-approve
- [ ] POST /pending/teacher-verification with unapproved domain → requires admin
- [ ] POST /teacher/link-pending when approved → success
- [ ] POST /teacher/link-pending when not approved → merged:false
- [ ] POST /admin/approve-teacher by admin → success
- [ ] POST /admin/approve-teacher by non-admin → 403

### E2E Test

**File**: `tests/e2e/teacher-ftue.spec.ts`

```typescript
test('Teacher verification and sign-in flow', async ({ page }) => {
  await page.goto('/teacher-verification');
  
  await page.fill('[placeholder="teacher@school.edu"]', 'teacher@approved-school.edu');
  await page.fill('[placeholder="Springfield Elementary School"]', 'Test School');
  await page.click('button:has-text("Submit Verification")');
  
  // If auto-approved
  await expect(page.locator('text=Approved')).toBeVisible();
  
  // Sign in
  await page.click('button:has-text("Go to Sign In")');
  // ... Firebase sign-in flow
  
  // Should redirect to teacher dashboard
  await expect(page).toHaveURL('/teacher-dashboard');
});
```

---

## Definition of Done ✅

- [ ] pending_teacher_verifications table and model created
- [ ] POST /pending/teacher-verification endpoint functional
- [ ] POST /teacher/link-pending endpoint functional
- [ ] Admin approval endpoints created
- [ ] TeacherVerification component complete
- [ ] Teacher sign-in flow integrated
- [ ] AdminApprovalPanel component (optional)
- [ ] Unit tests pass
- [ ] E2E test passes

---

## Next Phase

After Phase 3 → **Phase 4: Compliance & Cleanup** (`PHASE4-compliance.md`)
