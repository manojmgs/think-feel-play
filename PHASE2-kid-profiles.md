# Phase 2: Kid Profile Creation & Parent PIN

**Goal**: Parent can create kid profiles (after consent linked), set a local parent PIN, and kids can select profiles to play.

**Status**: 🔴 NOT STARTED

**Estimated Time**: 1-2 days

**Prerequisites**: Phase 1 (Parent FTUE) must be complete

---

## Architecture Decisions

### Kids Are Profiles, Not Users
- Kids **NEVER** have Firebase auth (no firebase_uid)
- Kids **NEVER** have email or phone
- Kids are `profiles` table rows linked to parent `user_id`
- Kid "login" is profile selection + parent PIN verification (local only)

### Parent PIN
- Stored in **localStorage only** (never sent to server)
- Used to gate kid profile selection
- Prevents kids from accessing parent dashboard or creating new profiles

---

## Tasks

### Task 2.1: Ensure Profile Model Supports Kid Profiles

**Priority**: 🔴 HIGH

**File**: `backend/src/models/Profile.ts`

**Review current schema**:
```typescript
// Ensure these fields exist:
- user_id: INT (FK to users.id - parent who created)
- name: VARCHAR(100) (kid's display name)
- age: INT (3-17)
- avatar: VARCHAR(10)
- created_by_role: ENUM('parent', 'teacher') (optional if not exists)
- parent_consent_at: TIMESTAMP (when parent consented to create this profile)
- is_active: BOOLEAN
```

**Add missing fields if needed**:
```typescript
created_by_role: {
  type: DataTypes.ENUM('parent', 'teacher'),
  allowNull: false,
  defaultValue: 'parent'
},
parent_consent_at: {
  type: DataTypes.DATE,
  allowNull: true
}
```

**Migration**:
```sql
ALTER TABLE profiles
  ADD COLUMN created_by_role ENUM('parent', 'teacher') DEFAULT 'parent',
  ADD COLUMN parent_consent_at TIMESTAMP NULL;
```

---

### Task 2.2: Add POST /api/v1/profiles Endpoint (Auth Required)

**Priority**: 🔴 HIGH

**File**: `backend/src/routes/profiles.ts`

**Endpoint**: POST /api/v1/profiles

**Auth**: Required (Firebase token, authMiddleware)

**Body**:
```json
{
  "name": "string (required, 2-100 chars)",
  "age": "number (required, 3-17)",
  "avatar": "string (optional, emoji)"
}
```

**Validation**:
```typescript
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const user = (req as any).user; // From authMiddleware
  if (!user) throw ApiError.unauthorized();
  
  const { name, age, avatar } = req.body;
  
  // Validate role (only parent or teacher can create profiles)
  const dbUser = await User.findOne({ where: { firebase_uid: user.uid } });
  if (!dbUser || !['parent', 'teacher'].includes(dbUser.role)) {
    throw ApiError.forbidden('Only parents or teachers can create profiles');
  }
  
  // Validate age
  if (!age || age < 3 || age > 17) {
    throw ApiError.badRequest('Age must be between 3 and 17');
  }
  
  // Validate name
  if (!name || name.trim().length < 2) {
    throw ApiError.badRequest('Name must be at least 2 characters');
  }
  
  // NO email/phone collection for kids
  if (req.body.email || req.body.phone) {
    throw ApiError.badRequest('Kids cannot have email or phone');
  }
  
  // Create profile
  const profile = await Profile.create({
    user_id: dbUser.id,
    name: name.trim(),
    age,
    avatar: avatar || '👶',
    created_by_role: dbUser.role,
    parent_consent_at: new Date(),
    is_active: true
  } as any);
  
  res.json({ 
    id: profile.id, 
    name: profile.name, 
    age: profile.age, 
    avatar: profile.avatar,
    created_by_role: profile.created_by_role 
  });
}));
```

**Test**:
```bash
# With valid parent token
curl -X POST http://localhost:3001/api/v1/profiles \
  -H "Authorization: Bearer PARENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Emma","age":7,"avatar":"👧"}'

# Should succeed

# Try to add email (should fail)
curl -X POST http://localhost:3001/api/v1/profiles \
  -H "Authorization: Bearer PARENT_TOKEN" \
  -d '{"name":"Emma","age":7,"email":"kid@test.com"}'

# Should return 400 error
```

---

### Task 2.3: Add GET /api/v1/profiles Endpoint

**Priority**: 🔴 HIGH

**File**: `backend/src/routes/profiles.ts`

**Endpoint**: GET /api/v1/profiles

**Auth**: Required

**Behavior**: Return all profiles WHERE user_id = currentUser.id

```typescript
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user) throw ApiError.unauthorized();
  
  const dbUser = await User.findOne({ where: { firebase_uid: user.uid } });
  if (!dbUser) throw ApiError.notFound('User');
  
  const profiles = await Profile.findAll({
    where: { user_id: dbUser.id, is_active: true },
    attributes: ['id', 'name', 'age', 'avatar', 'created_at'],
    order: [['created_at', 'ASC']]
  });
  
  res.json(profiles);
}));
```

---

### Task 2.4: Create CreateKidProfile Component (Frontend)

**Priority**: 🔴 HIGH

**File**: `src/components/ftue/CreateKidProfile.tsx` (new)

**Purpose**: Parent creates kid profile after linking consent

**Flow**:
1. Parent lands here after successful link-pending
2. Form: name, age (slider 3-17), avatar picker
3. Submit → POST /profiles
4. On success → navigate to parent PIN setup

**Component**:
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { toast } from '@/components/ui/use-toast';
import { ApiClient } from '@/services/api/ApiClient';

const AVATAR_OPTIONS = ['👶', '👧', '👦', '🧒', '👨', '👩'];

export function CreateKidProfile() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [age, setAge] = useState(7);
  const [avatar, setAvatar] = useState('👶');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast({ title: 'Name required', variant: 'destructive' });
      return;
    }
    
    if (age < 3 || age > 17) {
      toast({ title: 'Age must be 3-17', variant: 'destructive' });
      return;
    }
    
    setIsLoading(true);
    try {
      await ApiClient.profiles.create({ name, age, avatar });
      
      toast({ title: 'Profile created!', description: `${name} is ready to play.` });
      navigate('/parent-pin-setup');
    } catch (err) {
      console.error('Failed to create profile', err);
      toast({ title: 'Failed to create profile', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-3xl font-bold">Create Your Child's Profile</h1>
        
        <div>
          <label className="block mb-2 font-medium">Child's Name</label>
          <Input 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="Emma"
            maxLength={100}
          />
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Age: {age}</label>
          <Slider 
            value={[age]} 
            onValueChange={(v) => setAge(v[0])}
            min={3}
            max={17}
            step={1}
          />
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Avatar</label>
          <div className="flex gap-2">
            {AVATAR_OPTIONS.map(emoji => (
              <button
                key={emoji}
                onClick={() => setAvatar(emoji)}
                className={`text-4xl p-2 rounded ${avatar === emoji ? 'bg-primary/20' : ''}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
        
        <Button onClick={handleSubmit} disabled={isLoading} className="w-full">
          {isLoading ? 'Creating...' : 'Create Profile'}
        </Button>
      </div>
    </div>
  );
}
```

---

### Task 2.5: Add ParentPinSetup Component

**Priority**: 🔴 HIGH

**File**: `src/components/parent/ParentPinSetup.tsx` (new)

**Purpose**: Parent sets a 4-digit PIN (stored locally, never sent to server)

**Flow**:
1. Parent lands here after creating first kid profile
2. Enter 4-digit PIN (twice for confirmation)
3. Hash PIN locally using bcrypt or crypto API
4. Store in localStorage: `pequemente_parent_pin` = hashedPin
5. Navigate to kid profile select

**Component**:
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';

// Use browser crypto API for hashing (no bcrypt dependency)
async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function ParentPinSetup() {
  const navigate = useNavigate();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      toast({ title: 'PIN must be 4 digits', variant: 'destructive' });
      return;
    }
    
    if (pin !== confirmPin) {
      toast({ title: 'PINs do not match', variant: 'destructive' });
      return;
    }
    
    setIsLoading(true);
    try {
      // Hash PIN locally
      const pinHash = await hashPin(pin);
      
      // Store in localStorage (NEVER send to server)
      localStorage.setItem('pequemente_parent_pin', pinHash);
      
      toast({ title: 'PIN set!', description: 'Your child can now play.' });
      navigate('/kid-profile-select');
    } catch (err) {
      toast({ title: 'Failed to set PIN', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-3xl font-bold">Set Parent PIN</h1>
        <p className="text-muted-foreground">
          This PIN protects your child's account. You'll need it to access parent settings.
        </p>
        
        <div>
          <label className="block mb-2 font-medium">Enter 4-digit PIN</label>
          <Input 
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="****"
          />
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Confirm PIN</label>
          <Input 
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
            placeholder="****"
          />
        </div>
        
        <Button onClick={handleSubmit} disabled={isLoading} className="w-full">
          {isLoading ? 'Setting PIN...' : 'Set PIN'}
        </Button>
      </div>
    </div>
  );
}
```

---

### Task 2.6: Add KidProfileSelect Component

**Priority**: 🔴 HIGH

**File**: `src/components/kid/KidProfileSelect.tsx` (new)

**Purpose**: Kid selects their profile (after parent PIN verification)

**Flow**:
1. Fetch profiles: GET /api/v1/profiles
2. Show grid of profiles (name, avatar, age)
3. On profile click → prompt for parent PIN
4. Verify PIN locally (compare hash)
5. If correct → set active profile in context → navigate to game menu
6. If incorrect → show error, allow retry

**Component**:
```tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClient } from '@/services/api/ApiClient';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';

async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function KidProfileSelect() {
  const navigate = useNavigate();
  const { setActiveProfile } = usePlayerProfile();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const result = await ApiClient.profiles.list();
      setProfiles(result.data || []);
    } catch (err) {
      toast({ title: 'Failed to load profiles', variant: 'destructive' });
    }
  };

  const handleProfileClick = (profileId: number) => {
    setSelectedProfileId(profileId);
    setPinModalOpen(true);
  };

  const verifyPinAndContinue = async () => {
    const storedHash = localStorage.getItem('pequemente_parent_pin');
    if (!storedHash) {
      toast({ title: 'No PIN set', description: 'Please set up parent PIN first.' });
      navigate('/parent-pin-setup');
      return;
    }
    
    setIsLoading(true);
    try {
      const enteredHash = await hashPin(pin);
      
      if (enteredHash !== storedHash) {
        toast({ title: 'Incorrect PIN', variant: 'destructive' });
        setPin('');
        return;
      }
      
      // PIN correct - set active profile
      const profile = profiles.find(p => p.id === selectedProfileId);
      if (profile) {
        setActiveProfile(profile);
        navigate('/game-menu');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold mb-6">Who's Playing?</h1>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {profiles.map(profile => (
            <button
              key={profile.id}
              onClick={() => handleProfileClick(profile.id)}
              className="p-6 border rounded-xl hover:bg-accent transition"
            >
              <div className="text-6xl mb-2">{profile.avatar}</div>
              <div className="font-bold">{profile.name}</div>
              <div className="text-sm text-muted-foreground">Age {profile.age}</div>
            </button>
          ))}
        </div>
        
        <Dialog open={pinModalOpen} onOpenChange={setPinModalOpen}>
          <DialogContent>
            <h2 className="text-xl font-bold mb-4">Enter Parent PIN</h2>
            <Input 
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="****"
            />
            <Button onClick={verifyPinAndContinue} disabled={isLoading} className="w-full mt-4">
              Continue
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
```

---

### Task 2.7: Update Routes to Include New Components

**Priority**: 🟡 MEDIUM

**File**: `src/App.tsx` or routes config

**Add routes**:
```tsx
<Route path="/create-kid-profile" element={<CreateKidProfile />} />
<Route path="/parent-pin-setup" element={<ParentPinSetup />} />
<Route path="/kid-profile-select" element={<KidProfileSelect />} />
```

---

### Task 2.8: Update ParentVerification to Navigate to CreateKidProfile

**Priority**: 🟡 MEDIUM

**File**: `src/components/privacy/ParentVerification.tsx`

**Change**: After successful link-pending, navigate to `/create-kid-profile` instead of dashboard

```typescript
if (linkResult.merged) {
  localStorage.removeItem('pequemente_parent_consent');
  toast({ title: 'Account linked!', description: 'Let's create your child's profile.' });
  navigate('/create-kid-profile'); // NEW
}
```

---

## Testing

### Unit Tests

**File**: `backend/tests/profiles.test.ts`

- [ ] POST /profiles with valid parent token → success
- [ ] POST /profiles with invalid age → 400 error
- [ ] POST /profiles with email field → 400 error
- [ ] POST /profiles without auth → 401 error
- [ ] GET /profiles returns only current user's profiles

### E2E Test

**File**: `tests/e2e/kid-profile-creation.spec.ts`

```typescript
test('Parent creates kid profile and sets PIN', async ({ page }) => {
  // Assume parent already signed in (from Phase 1)
  await page.goto('/create-kid-profile');
  
  await page.fill('[name="name"]', 'Emma');
  await page.click('button:has-text("7")'); // Age slider
  await page.click('button:has-text("Create Profile")');
  
  // Should navigate to PIN setup
  await expect(page).toHaveURL('/parent-pin-setup');
  
  await page.fill('input[placeholder="****"]', '1234');
  await page.fill('input[placeholder="****"]:nth-of-type(2)', '1234');
  await page.click('button:has-text("Set PIN")');
  
  // Should navigate to profile select
  await expect(page).toHaveURL('/kid-profile-select');
  
  // Should see Emma's profile
  await expect(page.locator('text=Emma')).toBeVisible();
});
```

---

## Definition of Done ✅

- [ ] Profile model supports kid profiles (no firebase_uid, no email/phone)
- [ ] POST /profiles endpoint validates role and creates profile
- [ ] GET /profiles returns profiles for authenticated parent
- [ ] CreateKidProfile component functional and styled
- [ ] ParentPinSetup component stores hash in localStorage
- [ ] KidProfileSelect prompts for PIN and verifies locally
- [ ] Routes added and navigation flows work
- [ ] Unit tests pass
- [ ] E2E test passes

---

## Next Phase

After Phase 2 → **Phase 3: Teacher FTUE** (`PHASE3-teacher-ftue.md`)
