# FTUE Plan - Parent, Kid & Teacher Flows (Firebase-Minimal + DB-First)

## ⚠️ IMPORTANT: World-Standard Compliant Flow

**See also**: [`FTUE-JOURNEY-CORRECTED.md`](./FTUE-JOURNEY-CORRECTED.md) for detailed analysis and [`FTUE-FLOW-VISUAL.md`](./FTUE-FLOW-VISUAL.md) for visual diagrams.

This plan implements the **corrected, compliance-first sequence**:
1. **Language Selection FIRST** (GDPR: informed consent requires understanding)
2. **Role Selection** (Kid, Parent, or Teacher)
3. Role-based flows (Parent/Kid/Teacher)

> **Note**: Age Gate removed from FTUE. Parent sets child's age when creating kid profile.

## Goal

Provide a robust, privacy-first FTUE flow for **parents, kids, and teachers** that:
- **Language selection FIRST** - All legal text must be in user's language (GDPR compliance)
- **Role selection SECOND** - User chooses Kid, Parent, or Teacher
- Captures verifiable parental consent before persisting child-identifiable data (COPPA/GDPR)
- Uses DB-backed pending store (no Redis required) with TTL and cleanup
- Follows DB-first identity check (DB → Firebase Auth → Firestore optional) with proper case handling
- Enforces role-scoped uniqueness for email/phone across parent/teacher/guest roles
- **Treats kids as profiles (not users) — kids NEVER authenticate via Firebase**
- **Uses Firebase ONLY for auth tokens (minimal writes, no Firestore during FTUE)**
- **Stores canonical data in MariaDB, uses localStorage only for ephemeral FTUE state**
- **Parent sets child's age during kid profile creation (no separate age gate)**

---

## ✅ Corrected FTUE Sequence (World-Standard Compliant)

### 🌍 Universal Steps (ALL users start here)

```
1. SPLASH SCREEN (2-3 seconds)
   └─> Magical entry animation
   └─> Brand introduction
   └─> NO data collection

2. LANGUAGE SELECTION ⭐ CRITICAL FIRST STEP
   └─> Flag-based visual selection
   └─> NO text except country names (visual)
   └─> WHY FIRST: GDPR requires informed consent = understanding language
   └─> Store temporarily in localStorage

3. ROLE SELECTION
   └─> "Who are you?" 
   └─> Options: Kid, Parent, Teacher
   └─> Routes to appropriate flow
   └─> NOTE: Age Gate removed - parent sets kid's age during profile creation
```

### 👶 Kid Path (<13 years - COPPA Protected)

```
4. Parent Verification (email only)
5. Privacy Policy (parent views, in selected language, <13 version)
6. Granular Consent (parent grants on behalf of child)
7. Parent Sign-In (Google OAuth → link pending consent)
8. Parent PIN Setup (4-digit, stored locally)
9. FTUE Complete → Parent Dashboard
   └─> Parent can create kid profiles from dashboard
```

### 👨‍👩‍👧 Parent Path (18+ years)

```
4. Privacy Policy (adult version, full detail)
5. Granular Consent (parent grants for themselves)
6. Parent Sign-In (Google OAuth → link pending consent)
7. Parent PIN Setup
8. FTUE Complete → Parent Dashboard
   └─> Parent can create kid profiles from dashboard
```

### 👨‍🏫 Teacher Path (18+ years, Institutional)

```
4. Privacy Policy (teacher version, includes FERPA/school data policies)
5. Teacher Verification (institutional email, institution name)
6. Admin Approval (if required, email notification when approved)
7. Teacher Sign-In (after approval, Google OAuth with institutional email)
8. Teacher Onboarding (dashboard tour, how to create assignments)
9. Teacher Dashboard (create first class/assignment)
```

### 🎮 Guest/Demo Path (No Account Required)

```
4. Demo Disclaimer ("Progress won't be saved, no data collected")
5. Demo Tutorial (5-10 minute limited gameplay)
6. Conversion Prompt ("Sign up to save progress" → restart from Language Selection)
```

---

## Data Models

### Data Storage Strategy

| Data Type | Storage | When | Why |
|-----------|---------|------|-----|
| Parent email/consent | `pending_consents` (MariaDB) | FTUE submit | TTL 48h, consumed on link |
| Parent user record | `users` (MariaDB) | After Firebase auth + link | Canonical identity |
| Teacher user record | `users` (MariaDB) | After Firebase auth + approval | Institutional verification |
| **Kid profile** | **`profiles` (MariaDB)** | **Parent creates post-consent** | **Linked to parent user_id, NO firebase_uid** |
| Game sessions (pre-consent) | localStorage only | During demo/guest play | Non-persistent, no DB write |
| Game sessions (post-consent) | `game_sessions` (MariaDB) | After parent links & kid created | Permanent record with profile_id |
| Firebase Auth | Firebase Auth service | Parent/teacher login | **Token generation ONLY** |
| Firestore (optional) | Firestore | After DB write succeeds | Mobile sync opt-in only |

### Firebase Usage Policy (Strict Minimal)

**Rule**: Firebase Auth is identity provider; MariaDB is data store; Firestore sync is opt-in for mobile clients only.

| Operation | Use Firebase Auth? | Use Firestore? | Use MariaDB? |
|-----------|-------------------|----------------|--------------|
| Parent login | ✅ Token only | ❌ | ✅ User record |
| Teacher login | ✅ Token only | ❌ | ✅ User record |
| **Kid "login" (profile select)** | **❌ No auth** | **❌** | **❌ Local parent PIN only** |
| Store user email | ❌ | ❌ | ✅ Canonical |
| Store kid profile | ❌ | ❌ | ✅ Canonical |
| Store game session | ❌ | ❌ | ✅ Canonical |
| Store consent | ❌ | ❌ | ✅ + audit log |
| Mobile sync (optional) | ❌ | ✅ After DB | ✅ Source of truth |

---


### 1. users (MariaDB - canonical parent/teacher records)

```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  firebase_uid VARCHAR(128) UNIQUE NULL, -- NULL for guests, required for parent/teacher
  email VARCHAR(255) NULL,
  normalized_email VARCHAR(255) NULL, -- lowercase + trimmed for lookup
  phone VARCHAR(20) NULL,
  normalized_phone VARCHAR(20) NULL, -- E.164 cleaned
  display_name VARCHAR(100),
  role ENUM('parent', 'teacher', 'admin', 'guest') NOT NULL DEFAULT 'parent',
  is_demo BOOLEAN DEFAULT FALSE,
  email_verified_at TIMESTAMP NULL,
  avatar VARCHAR(10) DEFAULT '👪',
  language VARCHAR(5) DEFAULT 'en',
  fcm_token TEXT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Role-scoped uniqueness (same email can exist once per role)
  UNIQUE INDEX idx_users_role_email (role, normalized_email),
  UNIQUE INDEX idx_users_role_phone (role, normalized_phone)
);
```

### 2. profiles (MariaDB - kid profiles, owned by parent/teacher)

```sql
CREATE TABLE profiles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL, -- FK to users(id) - parent or teacher who created
  name VARCHAR(100) NOT NULL, -- kid's display name
  age INT NOT NULL CHECK (age >= 3 AND age <= 17),
  avatar VARCHAR(10) DEFAULT '👶',
  created_by_role ENUM('parent', 'teacher') NOT NULL,
  parent_consent_at TIMESTAMP NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_profiles_user_id (user_id)
);
```

**Critical**: Kids are profiles, not users. NO `firebase_uid`, NO email/phone on profiles.

### 3. pending_consents (MariaDB - ephemeral FTUE consent storage)

### 3. pending_consents (MariaDB - ephemeral FTUE consent storage)

```sql
CREATE TABLE pending_consents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  normalized_email VARCHAR(255) NULL,
  contact_phone VARCHAR(20) NULL,
  consent_json JSON NULL,
  accepted_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL, -- created_at + 48h (TTL)
  firebase_uid VARCHAR(128) NULL,
  consumed BOOLEAN DEFAULT FALSE,
  consumed_at TIMESTAMP NULL,
  consumed_by_user_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_pending_email_consumed (normalized_email, consumed),
  INDEX idx_pending_expires (expires_at)
);
```

### 4. pending_teacher_verifications (MariaDB - teacher approval queue)

```sql
CREATE TABLE pending_teacher_verifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  normalized_email VARCHAR(255) NOT NULL,
  institution_name VARCHAR(255) NOT NULL,
  verification_code VARCHAR(20) NULL,
  admin_approved BOOLEAN DEFAULT FALSE,
  approved_by INT NULL, -- FK users(id)
  expires_at TIMESTAMP NULL,
  consumed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_teacher_pending_email (normalized_email)
);
```

### 5. consent_audit_log (MariaDB - GDPR compliance)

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
  INDEX idx_audit_user_id (user_id)
);
```

---

## API Endpoints

### Public (no auth required)

#### POST /api/v1/pending/consent
- **Body**: `{ email: string, phone?: string, consent: ConsentSettings, acceptedAt?: ISO }`
- **Behavior**: Create or refresh `pending_consents` record (expires_at = now + 48h)
- **Validation**: Email format, rate-limit (60/hour per IP)
- **Response**: `{ success: true, expiresAt: ISO }`

#### GET /api/v1/parent/check?email=... or ?phone=...
- **Behavior**: DB-first lookup (users table by normalized_email) → pending_consents → Firebase Auth → Firestore (optional)
- **Response examples**:
  - `{ exists: true, source: 'user', nextAction: 'sign_in', prefillEmail }`
  - `{ exists: true, source: 'user', nextAction: 'linkable', prefillEmail }`
  - `{ exists: false, source: 'pending', hasPendingConsent: true }`
  - `{ exists: false, source: 'none' }`
- **Rate-limit**: 60/hour per IP

#### POST /api/v1/pending/teacher-verification (NEW)
- **Body**: `{ email: string, institutionName: string, verificationCode?: string }`
- **Behavior**: Create `pending_teacher_verifications` record; check domain whitelist or require admin approval
- **Response**: `{ success: true, requiresApproval: boolean, expiresAt: ISO }`

---

### Authenticated (Firebase token required)

#### POST /api/v1/parent/link-pending
- **Body**: `{ email?: string }` (server infers from token if missing)
- **Behavior** (single DB transaction):
  1. Find `pending_consents` WHERE normalized_email = email AND consumed = false AND expires_at > NOW()
  2. If none → `{ merged: false, reason: 'no_pending' }`
  3. Find user by `firebase_uid` from token:
     - If found → use it
     - Else find by `normalized_email`:
       - If user exists AND `firebase_uid` IS NULL AND token.email === db.email → UPDATE user SET firebase_uid = token.uid
       - If user exists AND `firebase_uid` differs → `{ merged: false, reason: 'conflict' }`
       - Else CREATE new user (firebase_uid, email, display_name from token)
  4. INSERT into `consent_audit_log`, mark `pending_consents.consumed = true`
  5. Return `{ merged: true, user: {...}, consumedAt: ISO }`
- **Transaction**: ACID compliance, rollback on error

#### POST /api/v1/teacher/link-pending (NEW)
- **Similar to parent/link-pending** but:
  - Checks `pending_teacher_verifications.admin_approved = true`
  - Creates user with `role = 'teacher'`
  - Requires institutional email domain validation OR admin approval

#### POST /api/v1/profiles (existing, enhanced)
- **Body**: `{ name: string, age: number, avatar?: string }`
- **Requirements**:
  - User must have role = 'parent' OR 'teacher'
  - Age must be 3-17
  - NO email/phone collection from kids
  - If teacher creates profile → requires parent consent approval flow
- **Behavior**: CREATE profile with `user_id = currentUser.id`, `created_by_role = currentUser.role`
- **Response**: `{ id, name, age, avatar, created_by_role }`

#### GET /api/v1/profiles
- **Behavior**: List profiles WHERE `user_id = currentUser.id`
- **Response**: `[ { id, name, age, avatar, is_active }, ... ]`

#### POST /api/v1/profiles/:id/consent-audit (NEW)
- **Body**: `{ consentType: string, consented: boolean }`
- **Behavior**: INSERT into `consent_audit_log` with IP, user_agent
- **Response**: `{ success: true }`

---

### Admin only

#### GET /api/v1/admin/pending-teacher-verifications (NEW)
- **Behavior**: List all pending teacher verifications WHERE `admin_approved = false`
- **Response**: `[ { id, email, institutionName, created_at }, ... ]`

#### POST /api/v1/admin/approve-teacher/:id (NEW)
- **Behavior**: UPDATE `pending_teacher_verifications` SET `admin_approved = true, approved_by = currentUser.id`
- **Response**: `{ success: true }`

---
