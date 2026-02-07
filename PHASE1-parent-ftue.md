# Phase 1: Parent FTUE Implementation

> **IMPORTANT UPDATE**: Age Gate has been removed from FTUE. Parent sets child's age during kid profile creation.

## Overview

**Goal**: Parent can sign up, verify email/consent, link Firebase auth, and have a canonical user record in MariaDB.

**Status**: 🟡 IN PROGRESS (60% complete - adjusted for new tasks)

**Estimated Time**: 2-3 days remaining (including corrected flow implementation)

---

## What's Already Done ✅

- [x] PendingConsent Sequelize model created
- [x] POST /api/v1/pending/consent endpoint (public, skipAuth)
- [x] POST /api/v1/parent/link-pending endpoint (authenticated)
- [x] GET /api/v1/parent/check endpoint (with nextAction hints)
- [x] Rate-limiting on public parent endpoints
- [x] ParentVerification.tsx component (basic flow)
- [x] Frontend ApiClient wrappers for pending/parent endpoints
- [x] Backend transaction logic for link-pending

---

## 🚨 NEW CRITICAL TASKS (World-Standard Compliance)

### Task 1.0: Update FTUEFlow.tsx Sequence (CRITICAL - DO FIRST)

**Priority**: 🔴 CRITICAL (GDPR/COPPA compliance)

**File**: `src/components/ftue/FTUEFlow.tsx`

**Problem**: Current flow violates GDPR/COPPA:
- Language selection is too late (step 6) - users may not understand legal text
- Age selection is too late (step 8) - age determines which consent flow applies

**Required Changes**:

1. **Update FTUEStep type** to include age-gate:
```typescript
type FTUEStep =
  | 'splash'
  | 'language'        // MOVED: now step 2
  | 'age-gate'        // NEW: now step 3
  | 'role'            // Now happens after age known
  | 'parent-verification'
  | 'privacy-policy'
  | 'consent'
  | 'parent-signin'   // NEW: explicit sign-in step
  | 'create-profile'  // NEW: create kid profile
  | 'parent-pin'      // MOVED: after profile creation
  | 'avatar'
  | 'parent-setup'
  | 'teacher-setup'
  | 'tutorial'
  | 'complete';
```

2. **Update initialState**:
```typescript
const initialState: FTUEState = {
  currentStep: 'splash',  // Start at splash, then language
  role: null,
  parentEmail: null,
  consentSettings: null,
  language: 'en',  // Will be set in step 2
  age: 6,          // Will be set in step 3
  ageGroup: '6-9',
  avatar: null,
  parentSettings: null,
  tutorialCompleted: false,
  parentPinSet: false,
};
```

3. **Update handleRoleSelect logic**:
```typescript
const handleRoleSelect = (role: UserRole) => {
  updateState({ role });
  // Age already known from step 3, use it to determine flow
  if (state.age < 13 || role === 'kid') {
    goToStep('parent-verification');  // COPPA protected
  } else if (role === 'teacher') {
    goToStep('teacher-setup');
  } else if (role === 'parent') {
    goToStep('parent-verification');  // Parent verification
  }
};
```

4. **Add new step handlers**:
```typescript
// NEW: Language selection handler (step 2)
const handleLanguageComplete = (language: string) => {
  updateState({ language });
  goToStep('age-gate');  // Go to age gate next
};

// NEW: Age gate handler (step 3)
const handleAgeGateComplete = (age: number, ageGroup: AgeGroup) => {
  updateState({ age, ageGroup });
  setAgeGroup(ageGroup);
  
  // Determine flow based on age
  if (age < 13) {
    // Kid path - require parent verification
    updateState({ role: 'kid' });
    goToStep('parent-verification');
  } else if (age < 18) {
    // Teen path - simplified parent notification
    goToStep('parent-verification');
  } else {
    // Adult path - role selection (Parent/Teacher)
    goToStep('role');
  }
};

// NEW: Parent sign-in handler (after consent granted)
const handleParentSignInComplete = async () => {
  // Force token refresh
  await user?.getIdToken(true);
  
  // Link pending consent
  try {
    const linkResult = await ApiClient.parent.linkPending({ email: state.parentEmail });
    
    if (linkResult.merged) {
      toast({ title: 'Account linked!', description: 'Let\'s create your child\'s profile.' });
      goToStep('create-profile');  // NEW step
    } else {
      toast({ title: 'Link failed', description: linkResult.reason, variant: 'destructive' });
    }
  } catch (err) {
    console.error('[FTUEFlow] Link pending failed', err);
    toast({ title: 'Sign-in error', variant: 'destructive' });
  }
};

// NEW: Create profile handler
const handleCreateProfileComplete = (profile: any) => {
  goToStep('parent-pin');  // Go to PIN setup
};
```

5. **Update render section** to follow new sequence:
```typescript
{/* Step 1: Splash */}
{state.currentStep === 'splash' && <SplashScreen onComplete={handleSplashComplete} />}

{/* Step 2: Language Selection ⭐ FIRST */}
{state.currentStep === 'language' && (
  <LanguageSelection
    onComplete={handleLanguageComplete}
    onBack={() => goBack('language')}
  />
)}

{/* Step 3: Age Gate ⭐ SECOND */}
{state.currentStep === 'age-gate' && (
  <AgeGate
    onComplete={handleAgeGateComplete}
    onBack={() => goBack('age-gate')}
  />
)}

{/* Step 4: Role Selection (for adults 18+) */}
{state.currentStep === 'role' && (
  <RoleSelection
    onSelect={handleRoleSelect}
    onTryDemo={handleTryDemo}
    onSignIn={handleSignIn}
  />
)}

{/* Steps 5-7: Parent Verification, Privacy Policy, Consent (existing) */}
{/* ... existing code ... */}

{/* Step 8: Parent Sign-In (NEW - explicit step) */}
{state.currentStep === 'parent-signin' && (
  <AuthModal
    isOpen={true}
    onClose={() => goBack('parent-signin')}
    onSuccess={handleParentSignInComplete}
    prefillEmail={state.parentEmail}
  />
)}

{/* Step 9: Create Kid Profile (NEW) */}
{state.currentStep === 'create-profile' && (
  <CreateKidProfile
    onComplete={handleCreateProfileComplete}
    onSkip={() => goToStep('parent-setup')}
  />
)}

{/* Step 10: Parent PIN (MOVED - after profile creation) */}
{state.currentStep === 'parent-pin' && (
  <ParentPinSetup
    onComplete={handleParentPinComplete}
    onSkip={() => goToStep('avatar')}
  />
)}

{/* Remaining steps: avatar, tutorial, etc. */}
```

**Test**:
```bash
# Start app
npm run dev

# Test flow:
1. Splash screen appears
2. Language selection appears (flags, no text)
3. Age gate appears ("How old are you?")
4. Enter age <13 → should go to parent verification
5. Complete parent verification → privacy policy → consent
6. Sign in → should link pending consent
7. Create kid profile screen appears
8. Parent PIN setup appears
9. Avatar customization → tutorial
```

---

### Task 1.0a: Create AgeGate Component (NEW)

**Priority**: 🔴 CRITICAL

**File**: `src/components/ftue/AgeGate.tsx` (new)

**Purpose**: Ask user age BEFORE showing legal documents (COPPA/GDPR requirement)

**Component**:
```typescript
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useLanguage } from '@/contexts/LanguageContext';
import { type AgeGroup } from '@/contexts/ThemeContext';

interface AgeGateProps {
  onComplete: (age: number, ageGroup: AgeGroup) => void;
  onBack?: () => void;
}

export function AgeGate({ onComplete, onBack }: AgeGateProps) {
  const { t } = useLanguage();
  const [age, setAge] = useState(10);

  const getAgeGroup = (age: number): AgeGroup => {
    if (age >= 3 && age <= 5) return '3-5';
    if (age >= 6 && age <= 9) return '6-9';
    if (age >= 10 && age <= 13) return '10-13';
    if (age >= 14 && age <= 17) return '14-17';
    return '6-9'; // Default fallback
  };

  const handleContinue = () => {
    const ageGroup = getAgeGroup(age);
    onComplete(age, ageGroup);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen flex items-center justify-center p-6"
    >
      <div className="w-full max-w-md space-y-8 text-center">
        <h1 className="text-4xl font-bold">
          {t('age_gate.title', 'How old are you?')}
        </h1>
        
        <div className="space-y-4">
          <div className="text-8xl font-bold text-primary">
            {age}
          </div>
          
          <Slider
            value={[age]}
            onValueChange={(v) => setAge(v[0])}
            min={3}
            max={100}
            step={1}
            className="max-w-xs mx-auto"
          />
          
          <p className="text-sm text-muted-foreground">
            {t('age_gate.subtitle', 'Ages 3-100')}
          </p>
        </div>

        <div className="space-y-3">
          <Button
            onClick={handleContinue}
            size="lg"
            className="w-full max-w-xs"
          >
            {t('age_gate.continue', 'Continue')}
          </Button>
          
          {onBack && (
            <Button
              onClick={onBack}
              variant="ghost"
              className="w-full max-w-xs"
            >
              {t('common.back', 'Back')}
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
```

**Export**: Add to `src/components/ftue/index.ts`:
```typescript
export { AgeGate } from './AgeGate';
```

**Test**:
```bash
# Navigate to age gate in dev
# Should show large age number with slider
# Moving slider should update age
# Continue button should call onComplete with age and ageGroup
```

---

## What Needs to Be Done 📋

### Task 1.1: Add Normalized Fields to User Model

**Priority**: 🔴 HIGH (blocking other tasks)

**Files to modify**:
- `backend/src/models/User.ts`

**Changes**:
```typescript
// Add to User class declarations
declare normalized_email: CreationOptional<string | null>;
declare normalized_phone: CreationOptional<string | null>;

// Add to User.init() schema
normalized_email: {
  type: DataTypes.STRING(255),
  allowNull: true,
  comment: 'Lowercased normalized email for role-scoped lookup'
},
normalized_phone: {
  type: DataTypes.STRING(20),
  allowNull: true,
  comment: 'E.164 cleaned phone for role-scoped lookup'
}
```

**Migration SQL**:
```sql
-- Add columns
ALTER TABLE users 
  ADD COLUMN normalized_email VARCHAR(255) NULL,
  ADD COLUMN normalized_phone VARCHAR(20) NULL;

-- Backfill existing data
UPDATE users 
SET normalized_email = LOWER(TRIM(email)) 
WHERE email IS NOT NULL AND email != '';

UPDATE users 
SET normalized_phone = REPLACE(REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '(', ''), ')', '')
WHERE phone IS NOT NULL AND phone != '';
```

**Test**:
```bash
cd backend
npm run build
# Should compile with no errors
```

---

### Task 1.2: Add Role-Scoped Unique Indexes

**Priority**: 🔴 HIGH

**Migration SQL**:
```sql
-- Drop old unique constraint on email if exists
ALTER TABLE users DROP INDEX email;

-- Add role-scoped unique indexes
CREATE UNIQUE INDEX idx_users_role_email 
  ON users(role, normalized_email) 
  WHERE normalized_email IS NOT NULL;

CREATE UNIQUE INDEX idx_users_role_phone 
  ON users(role, normalized_phone) 
  WHERE normalized_phone IS NOT NULL;
```

**Notes**:
- MariaDB doesn't support partial indexes with WHERE clause, use this alternative:
```sql
-- For MariaDB compatibility
CREATE UNIQUE INDEX idx_users_role_email 
  ON users(role, normalized_email);

CREATE UNIQUE INDEX idx_users_role_phone 
  ON users(role, normalized_phone);
```

**Validation**:
```sql
-- Test: Try to insert duplicate parent email (should fail)
INSERT INTO users (role, normalized_email, display_name) 
VALUES ('parent', 'test@example.com', 'Test Parent 1');

INSERT INTO users (role, normalized_email, display_name) 
VALUES ('parent', 'test@example.com', 'Test Parent 2');
-- Should fail with duplicate key error

-- Test: Insert same email for different roles (should succeed)
INSERT INTO users (role, normalized_email, display_name) 
VALUES ('teacher', 'test@example.com', 'Test Teacher');
-- Should succeed
```

---

### Task 1.3: Update parent.check to Use Normalized Fields

**Priority**: 🟡 MEDIUM

**File**: `backend/src/routes/parent.ts`

**Changes**:
```typescript
// In GET /parent/check handler
const normalizedEmail = email ? email.toLowerCase().trim() : null;
const normalizedPhone = phone ? phone.replace(/[\s()\-]/g, '') : null;

if (normalizedEmail) {
  user = await User.findOne({ 
    where: { 
      role: 'parent', // Add role filter for role-scoped uniqueness
      normalized_email: normalizedEmail 
    } 
  });
  // ...
}

if (normalizedPhone) {
  user = await User.findOne({ 
    where: { 
      role: 'parent',
      normalized_phone: normalizedPhone 
    } 
  });
  // ...
}
```

**Test**: Run backend build and test check endpoint with curl:
```bash
curl "http://localhost:3001/api/v1/parent/check?email=Test@Example.com"
# Should normalize to test@example.com and find user if exists
```

---

### Task 1.4: Update link-pending to Set Normalized Fields

**Priority**: 🟡 MEDIUM

**File**: `backend/src/routes/parent.ts`

**Changes**:
```typescript
// In POST /parent/link-pending transaction
const normalizedEmail = emailParam.toLowerCase().trim();

// When creating new user
user = await User.create({
  firebase_uid: firebaseUser.uid,
  email: firebaseUser.email ?? normalizedEmail,
  normalized_email: normalizedEmail,
  normalized_phone: null, // Add if phone available
  display_name: firebaseUser.name ?? null,
  role: 'parent'
} as any, { transaction });
```

**Test**: Full link flow:
```bash
# 1. Submit pending consent
curl -X POST http://localhost:3001/api/v1/pending/consent \
  -H "Content-Type: application/json" \
  -d '{"email":"new@test.com","consent":{"learningAnalytics":true}}'

# 2. Sign in via Firebase (emulator or UI)

# 3. Call link-pending (with Firebase token)
curl -X POST http://localhost:3001/api/v1/parent/link-pending \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"new@test.com"}'

# 4. Assert: User created with normalized_email set
```

---

### Task 1.5: Create Reconciliation Script for Duplicates

**Priority**: 🟢 LOW (can be done later)

**File**: `backend/scripts/reconcile-duplicates.ts`

**Content**:
```typescript
import { sequelize, User } from '../src/models';

async function findDuplicates() {
  const [results] = await sequelize.query(`
    SELECT role, normalized_email, COUNT(*) as count
    FROM users
    WHERE normalized_email IS NOT NULL
    GROUP BY role, normalized_email
    HAVING COUNT(*) > 1
  `);

  console.log('Duplicate users by role + email:', results);

  if (results.length > 0) {
    console.warn('⚠️  Found duplicates. Manual review required.');
    // Export CSV for admin review
  } else {
    console.log('✅ No duplicates found');
  }
}

findDuplicates().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
```

**Run**:
```bash
cd backend
npx ts-node scripts/reconcile-duplicates.ts
```

---

### Task 1.6: Update Frontend to Call link-pending After Sign-In

**Priority**: 🟡 MEDIUM

**File**: `src/components/privacy/ParentVerification.tsx`

**Current state**: Sign-in calls `users.getMe()` then navigates

**Needed**: After sign-in, call `parent.linkPending()` before navigating

**Changes**:
```typescript
// In handleModalSignIn success path
try {
  await auth.signInWithGoogle();
  
  // Force refresh token
  await currentUser.getIdToken(true);
  
  // Ensure server user exists
  await ApiClient.users.getMe();
  
  // NEW: Link pending consent
  const linkResult = await ApiClient.parent.linkPending({ email });
  
  if (linkResult.merged) {
    localStorage.removeItem('pequemente_parent_consent');
    toast({ title: 'Account linked!', description: 'Let\'s create your child\'s profile.' });
    navigate('/create-kid-profile'); // Phase 2
  } else if (linkResult.reason === 'no_pending') {
    toast({ title: 'No pending consent', description: 'Continuing to app...' });
    navigate('/dashboard');
  } else {
    toast({ title: 'Link failed', description: linkResult.reason, variant: 'destructive' });
  }
} catch (err) {
  // Handle error
}
```

---

### Task 1.7: Add Unit Tests for link-pending Transaction

**Priority**: 🟡 MEDIUM

**File**: `backend/tests/parent.link-pending.test.ts` (new)

**Test cases**:
1. ✅ token.uid matches existing firebase_uid → success
2. ✅ token.email matches normalized_email, firebase_uid NULL → auto-link
3. ✅ token.email differs from db email → conflict (or require verification)
4. ✅ no pending consent → merged:false
5. ✅ firebase_uid conflict → merged:false

**Example**:
```typescript
describe('POST /parent/link-pending', () => {
  it('should auto-link when token.email matches db.normalized_email', async () => {
    // Setup: create pending consent + user with no firebase_uid
    const pending = await PendingConsent.create({ normalized_email: 'test@example.com', ... });
    const user = await User.create({ email: 'test@example.com', normalized_email: 'test@example.com', firebase_uid: null });
    
    // Mock Firebase token with uid + email
    const token = { uid: 'firebase123', email: 'test@example.com' };
    
    // Call link-pending
    const res = await request(app)
      .post('/api/v1/parent/link-pending')
      .set('Authorization', `Bearer ${mockToken(token)}`)
      .send({ email: 'test@example.com' });
    
    expect(res.status).toBe(200);
    expect(res.body.merged).toBe(true);
    
    // Assert: user.firebase_uid updated
    await user.reload();
    expect(user.firebase_uid).toBe('firebase123');
    
    // Assert: pending consumed
    await pending.reload();
    expect(pending.consumed).toBe(true);
  });
});
```

---

## Integration Test (E2E)

**File**: `tests/e2e/parent-ftue.spec.ts` (Playwright)

**Flow**:
```typescript
test('Parent FTUE: submit consent → sign in → link → dashboard', async ({ page }) => {
  // 1. Go to parent verification page
  await page.goto('/parent-verification');
  
  // 2. Fill form and submit
  await page.fill('[name="fullName"]', 'Test Parent');
  await page.fill('[name="email"]', 'parent@test.com');
  await page.click('button:has-text("Send Verification")');
  
  // 3. Assert modal opens (exists=true case)
  await expect(page.locator('text=Sign in')).toBeVisible();
  
  // 4. Click sign in (use emulator auto-sign-in)
  await page.click('button:has-text("Sign in with Google")');
  
  // 5. Assert redirected to kid profile creation
  await expect(page).toHaveURL('/create-kid-profile');
  
  // 6. Verify DB: user created with normalized_email
  // (use backend API or direct DB query in test setup)
});
```

---

## Definition of Done ✅

### Critical FTUE Sequence (NEW - COPPA/GDPR Compliance)
- [ ] FTUEFlow.tsx updated with corrected step sequence (Language + Age Gate implemented
  - FTUEFlow now starts at Splash → Language → AgeGate and routes by age
  - `src/components/ftue/AgeGate.tsx` created and exported

- [ ] Task 1.0a: AgeGate component created and tested (basic UI)

- [ ] Partial Task 1.1: Normalized fields added to `User` model
  - `backend/src/models/User.ts` updated with `normalized_email`, `normalized_phone`
  - Migration created: `backend/migrations/20260207_add_normalized_fields_to_users.sql`
  - Backend TypeScript build successful

- [ ] Task 1.2 (added): Role-scoped index migration created
  - `backend/migrations/20260207_add_role_scoped_indexes.sql` created (MariaDB compatible)
  - NOTE: This migration must only be applied after duplicates are reconciled

- [ ] Task 1.5 (added): Reconciliation script created
  - `backend/scripts/reconcile-duplicates.ts` created to export duplicate groups to CSV

- [ ] Task 1.6: Update Frontend to Call link-pending After Sign-In
  - Frontend calls `ApiClient.parent.linkPending` after successful sign-in when pending consent exists

- [ ] Task 1.8: CreateKidProfile component implemented and integrated into FTUE
  - `src/components/ftue/CreateKidProfile.tsx` created
  - FTUEFlow now includes `create-profile` step and navigates to `parent-pin` after profile creation
  - Frontend build completed successfully; task marked done

- [ ] Task 1.7: Unit tests for link-pending added (scaffold)
  - `backend/tests/parent.link-pending.test.ts` (Mocha + Supertest skeleton created)
  - Run locally with: `cd backend && npm ci && npm run test` (requires test DB and mocked auth)

- [ ] Task 1.9: Playwright E2E skeleton added
  - `e2e/parent-ftue.spec.ts` created
  - Run locally with Playwright installed and app running: `npx playwright test e2e/parent-ftue.spec.ts`

Note: Tests are scaffolded in repo but were not executed in this environment — to run them locally, install dev dependencies and ensure test DB / Firebase emulator are available.

---

## Next Phase

After Phase 1 is complete → **Phase 2: Kid Profile Creation** (`PHASE2-kid-profiles.md`)

**Note**: Phase 2 now integrates more tightly with Phase 1 since kid profile creation is part of the main FTUE flow.

---

## Progress Updates (Live)

- [x] Task 1.0: Update FTUEFlow.tsx Sequence — Language + Age Gate implemented
  - FTUEFlow now starts at Splash → Language → AgeGate and routes by age
  - `src/components/ftue/AgeGate.tsx` created and exported

- [x] Task 1.0a: AgeGate component created and tested (basic UI)

- [x] Partial Task 1.1: Normalized fields added to `User` model
  - `backend/src/models/User.ts` updated with `normalized_email`, `normalized_phone`
  - Migration created: `backend/migrations/20260207_add_normalized_fields_to_users.sql`
  - Backend TypeScript build successful

- [x] Task 1.2 (added): Role-scoped index migration created
  - `backend/migrations/20260207_add_role_scoped_indexes.sql` created (MariaDB compatible)
  - NOTE: This migration must only be applied after duplicates are reconciled

- [x] Task 1.5 (added): Reconciliation script created
  - `backend/scripts/reconcile-duplicates.ts` created to export duplicate groups to CSV

- [x] Task 1.6: Update Frontend to Call link-pending After Sign-In
  - Frontend calls `ApiClient.parent.linkPending` after successful sign-in when pending consent exists

- [x] Task 1.8: CreateKidProfile component implemented and integrated into FTUE
  - `src/components/ftue/CreateKidProfile.tsx` created
  - FTUEFlow now includes `create-profile` step and navigates to `parent-pin` after profile creation
  - Frontend build completed successfully; task marked done
