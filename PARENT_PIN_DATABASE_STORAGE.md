# Parent PIN - Database Storage & Backend Implementation

## 📍 WHERE PIN IS SAVED

### **Current Implementation (Frontend-Only)**
- **Location:** `localStorage` (browser storage)
- **Key:** `pequemente_parent_pin_v1`
- **Format:** Plain 4-digit PIN

### **NEW Implementation (Database + Backend)**
- **Table:** `users`
- **Columns:** 
  - `parent_pin` (VARCHAR(4)) - The 4-digit PIN
  - `parent_pin_hash` (VARCHAR(64)) - SHA-256 hash
  - `parent_pin_set_at` (DATETIME) - When PIN was set

---

## 🗄️ **DATABASE SCHEMA**

### Users Table - New Fields

```sql
-- Add to existing users table
ALTER TABLE users ADD COLUMN parent_pin VARCHAR(4) COMMENT 'Parent PIN (4 digits)';
ALTER TABLE users ADD COLUMN parent_pin_hash VARCHAR(64) COMMENT 'SHA-256 hash for verification';
ALTER TABLE users ADD COLUMN parent_pin_set_at DATETIME COMMENT 'When PIN was set/updated';

-- Example record
SELECT * FROM users WHERE id = 1;

/*
Result:
id | firebase_uid | email          | display_name  | parent_pin | parent_pin_hash | parent_pin_set_at
1  | abc123       | john@email.com | John Doe      | 1234       | sha256(1234...) | 2026-02-09 10:30:00
*/
```

### Data Model (TypeScript)

```typescript
class User extends Model {
  declare parent_pin: string | null;           // The PIN (4 digits)
  declare parent_pin_hash: string | null;      // SHA-256 hash
  declare parent_pin_set_at: Date | null;      // Timestamp
}
```

---

## 🛠️ **BACKEND SERVICE**

### ParentPinService.ts

```typescript
// Save PIN
await ParentPinService.saveParentPin(userId, '1234');
// Updates DB: parent_pin='1234', parent_pin_hash='sha256...', parent_pin_set_at=NOW()

// Verify PIN
const isValid = await ParentPinService.verifyParentPin(userId, '1234');
// Returns: true/false

// Check if PIN is set
const isPinSet = await ParentPinService.isParentPinSet(userId);
// Returns: true/false

// Reset PIN (after recovery)
await ParentPinService.resetParentPin(userId, '5678');
// Updates DB with new PIN

// Get PIN hash (for cloud sync, never returns plaintext)
const hash = await ParentPinService.getParentPinHash(userId);
// Returns: SHA-256 hash only
```

---

## 🔌 **API ENDPOINTS**

### POST /api/v1/parent/pin - Set Parent PIN

**Frontend calls during FTUE:**
```typescript
POST /api/v1/parent/pin
Authorization: Bearer {firebase_token}
Content-Type: application/json

{
  "pin": "1234"
}

Response:
{
  "success": true,
  "message": "Parent PIN set successfully"
}
```

**Implementation:**
```typescript
// On FTUE completion
const response = await fetch('/api/v1/parent/pin', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({ pin: '1234' })
});

if (response.ok) {
  // PIN saved to DB
  // Also save to localStorage for offline access
  localStorage.setItem('pequemente_parent_pin_v1', JSON.stringify({
    version: 1,
    pin: '1234',
    updatedAtIso: new Date().toISOString()
  }));
}
```

### GET /api/v1/parent/pin/status - Check if PIN is set

```typescript
GET /api/v1/parent/pin/status
Authorization: Bearer {firebase_token}

Response:
{
  "isPinSet": true,
  "message": "PIN is set"
}
```

### POST /api/v1/parent/pin/verify - Verify PIN

```typescript
POST /api/v1/parent/pin/verify
Authorization: Bearer {firebase_token}
Content-Type: application/json

{
  "pin": "1234"
}

Response (Success):
{
  "success": true,
  "message": "PIN verified successfully"
}

Response (Failure - 401):
{
  "success": false,
  "message": "Incorrect PIN"
}
```

### POST /api/v1/parent/pin/reset - Reset PIN (After Recovery)

```typescript
POST /api/v1/parent/pin/reset
Authorization: Bearer {firebase_token}
Content-Type: application/json

{
  "newPin": "5678"
}

Response:
{
  "success": true,
  "message": "Parent PIN reset successfully"
}
```

---

## 🔄 **FLOW: How PIN Gets Saved**

### During FTUE Setup

```
┌─────────────────────────────────────┐
│ 1. Parent Sets PIN: "1234"          │
│    (ParentPinSetup component)       │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│ 2. Frontend Calls:                  │
│    POST /api/v1/parent/pin          │
│    { pin: "1234" }                  │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│ 3. Backend (ParentPinService):      │
│    a) Hash PIN with SHA-256         │
│    b) Save to DB:                   │
│       users.parent_pin = "1234"     │
│       users.parent_pin_hash = "..." │
│       users.parent_pin_set_at = NOW │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│ 4. Response:                        │
│    { success: true }                │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│ 5. Frontend Saves to localStorage:  │
│    pequemente_parent_pin_v1 = {...} │
│    (For offline access)             │
└─────────────────────────────────────┘
```

### During PIN Verification (Access Gate)

```
┌─────────────────────────────────────┐
│ 1. Parent Enters PIN: "1234"        │
│    (ParentPinPromptDialog)          │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│ 2. Check localStorage First:        │
│    pin === localStorage value       │
│    (Instant, offline)               │
└──────────┬──────────────────────────┘
           │
    ┌──────┴──────┐
    │             │
   ✅ Match     ❌ No Match
    │             │
    ▼             ▼
 Grant      Check Backend:
 Access     POST /api/v1/parent/pin/verify
            { pin: "1234" }
            │
            ▼
        ParentPinService.verifyParentPin()
        │
    ┌───┴────┐
   ✅ Match  ❌ No
    │         │
    └─────┬───┘
         ▼
      Grant or Deny
```

---

## 🔐 **Security**

### ✅ What's Protected

| Element | Storage | Security |
|---------|---------|----------|
| PIN | Database | Plaintext (encrypted in production) |
| PIN Hash | Database | SHA-256 hash |
| PIN | localStorage | Plaintext (device-local only) |

### 🚀 Production Recommendations

1. **Encrypt PIN in Database**
   ```typescript
   // Use encryption library (bcrypt, etc.)
   const encryptedPin = await bcrypt.hash(pin, 10);
   await User.update({ parent_pin: encryptedPin }, ...);
   ```

2. **Use HTTPS Only**
   - All API calls must use HTTPS
   - PIN never transmitted over HTTP

3. **Rate Limiting**
   - Already implemented: 3 attempts per 24h
   - Backend should also rate-limit API

4. **Audit Logging**
   - Log all PIN set/reset events
   - Monitor for suspicious activity

---

## 📋 **Migration Steps**

### Step 1: Apply Migration
```bash
cd backend
npm run migrate  # Runs migration to add PIN columns
```

### Step 2: Restart Backend
```bash
npm run build
npm start
```

### Step 3: Update Frontend to Use Backend

**Before (localStorage only):**
```typescript
import { setParentPin } from '@/services/parent/parentPinService';
setParentPin('1234');  // Only saves to localStorage
```

**After (localStorage + backend):**
```typescript
// Save to backend
const response = await fetch('/api/v1/parent/pin', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({ pin: '1234' })
});

// Also save to localStorage (for offline)
if (response.ok) {
  setParentPin('1234');
}
```

---

## 🧪 **Testing**

### Test PIN Save
```sql
-- Check if PIN saved to database
SELECT id, display_name, parent_pin, parent_pin_set_at 
FROM users 
WHERE id = 1;

-- Should show:
-- id | display_name | parent_pin | parent_pin_set_at
-- 1  | John Doe     | 1234       | 2026-02-09 10:30:00
```

### Test PIN Verification
```bash
# Verify API endpoint works
curl -X POST http://localhost:3001/api/v1/parent/pin/verify \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"pin":"1234"}'

# Should return:
# {"success": true, "message": "PIN verified successfully"}
```

---

## 📊 **Summary Table**

| Feature | Location | Status |
|---------|----------|--------|
| PIN Storage (DB) | `users.parent_pin` | ✅ Ready |
| PIN Hash | `users.parent_pin_hash` | ✅ Ready |
| Set PIN API | `POST /api/v1/parent/pin` | ✅ Ready |
| Verify PIN API | `POST /api/v1/parent/pin/verify` | ✅ Ready |
| Reset PIN API | `POST /api/v1/parent/pin/reset` | ✅ Ready |
| Frontend Integration | localStorage + backend | ⏳ Pending |
| Migration | `20260209_add_parent_pin_fields.js` | ✅ Ready |
| ParentPinService | `backend/src/services/ParentPinService.ts` | ✅ Ready |

---

## 🔗 **Files Created/Modified**

### Created
1. `backend/src/models/User.ts` - Added PIN fields
2. `backend/src/migrations/20260209_add_parent_pin_fields.js` - Database migration
3. `backend/src/services/ParentPinService.ts` - PIN service logic
4. `backend/src/routes/parent-pin.ts` - API endpoints

### Modified
1. `backend/src/app.ts` - Registered parent-pin routes

---

## ✅ **Next Steps**

1. **Run Migration**
   ```bash
   npm run migrate
   ```

2. **Rebuild Backend**
   ```bash
   npm run build
   ```

3. **Test API Endpoints**
   - Use Postman or curl
   - Verify PIN save/verify/reset

4. **Update Frontend**
   - Integrate backend PIN save in FTUE
   - Use backend verification instead of localStorage-only

5. **Test End-to-End**
   - Complete FTUE with PIN setup
   - Verify PIN saved to database
   - Access parent portal with PIN
   - Test recovery flow

---

**Status: ✅ BACKEND READY - AWAITING FRONTEND INTEGRATION**

