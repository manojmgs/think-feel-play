# Authentication & Session Architecture
## PequeMente — Thinking OS
**Version:** 1.0 | **Date:** May 2026 | **Status:** Active — Binding for Auth Development

---

## Table of Contents
1. [Auth Methods](#1-auth-methods)
2. [Session Rules by Tier](#2-session-rules-by-tier)
3. [PIN System](#3-pin-system)
4. [All Login/Logout Scenarios by Persona](#4-all-loginlogout-scenarios-by-persona)
5. [Multi-Device Matrix](#5-multi-device-matrix)
6. [localStorage Strategy](#6-localstorage-strategy)
7. [Architecture Plan](#7-architecture-plan)
8. [Supabase Schema](#8-supabase-schema)
9. [GitHub Copilot Prompt](#9-github-copilot-prompt)

---

## 1. Auth Methods

Three methods. All via Supabase Auth. All personas.

| Method | Who Uses It | Notes |
|---|---|---|
| **Google OAuth** | All personas | One-tap. School accounts use Google Workspace for SchoolAdmin + OrgAdmin. |
| **Email + Password** | All personas | Standard. Duplicate email detected → switch to sign-in, preserve email. |
| **Magic Link** | All personas | Passwordless. Link valid 1 hour. Lands on `/auth/callback`. |

### Callback Route
Single shared callback: `/auth/callback`
- Restores pre-auth route after OAuth redirect
- Waits for Supabase session to be fully restored before routing
- Determines new vs returning user and routes accordingly

### Post-Login Routing Logic
```
New Firebase/Supabase account (no user_profile row)
  → /ftue

Returning Parent
  → /parent (or restored deep link e.g. /billing)

Returning Teacher
  → /teacher

Returning SchoolAdmin
  → /school

Returning OrgAdmin
  → /org

Returning SystemAdmin
  → /admin

Duplicate email sign-up attempt
  → Switch modal to Sign In
  → Preserve typed email
  → Clear password fields
  → Show: "An account with this email already exists. Sign in instead."
```

---

## 2. Session Rules by Tier

### Free Tier (Parent or Teacher — unsubscribed)
```
Daily window:     30 minutes per day
Window tracking:  Server-side (session_windows table in Supabase)
                  NOT localStorage — cannot be gamed by clearing storage
Device limit:     One active session at a time
                  Second device login invalidates first session
Sync:             Read-only cloud backup (data saved, no real-time)
Token behaviour:  Silent refresh up to 7 days
                  After 7 days: re-auth required
Window exceeded:  Session pauses. UI shows:
                  "You've used today's 30 minutes.
                   Come back tomorrow or upgrade for unlimited access."
```

### Premium Tier (Paid Parent or Teacher)
```
Daily window:     Unlimited
Device limit:     Unlimited concurrent sessions
Sync:             Real-time via Supabase Realtime
                  Child plays on tablet → parent sees on phone instantly
Token behaviour:  Silent refresh up to 7 days
                  After 7 days: re-auth required
```

### Demo (DemoKid / DemoParent / DemoTeacher)
```
Auth:             None — no Supabase Auth
Daily window:     No limit — demo is always available
Sync:             Never — localStorage only
Device limit:     Not applicable (not auth-based)
Expiry:           7-day localStorage TTL
```

### SchoolAdmin / OrgAdmin
```
Auth:             Email+Password OR Google Workspace SSO
Daily window:     Unlimited
Sync:             Real-time
Session timeout:  7 days silent refresh
                  30 days if "Keep me signed in" checked
MFA:              Optional (recommended, not enforced — enforcement is Sprint 2)
```

### SystemAdmin
```
Auth:             Email+Password ONLY (no Google — reduces attack surface)
Daily window:     Unlimited
MFA:              REQUIRED. Login blocked without TOTP.
Session timeout:  8 hours hard timeout (security requirement)
                  No "keep me signed in"
Audit:            Every login event written to audit_logs
```

---

## 3. PIN System

PIN is a 4-digit code. Two purposes:

### Purpose 1 — Parental Gate
Protects parent dashboard from child access on shared device.

```
WHO HAS A PIN:
  Parent                          → YES (always)
  Teacher with parent add-on      → YES (they are also a parent)
  Pure Teacher (no children)      → NO
  SchoolAdmin                     → NO
  OrgAdmin                        → NO
  SystemAdmin                     → NO (MFA instead)

WHEN PIN IS REQUIRED:
  → Tapping "Parent Dashboard" button from child home screen
  → Accessing billing settings
  → Viewing AI insights
  → Deleting a child profile
  → Changing subscription plan
  → Exporting child data (PDF, IEP)
```

### Purpose 2 — Sensitive Action Gate
For logged-in users performing high-risk actions.

```
ACTIONS REQUIRING PIN CONFIRMATION:
  → Delete account (GDPR erasure)
  → Remove child from class
  → Disable AI insights
  → Change email address
```

### PIN Storage
```
Stored in:   Supabase parent_pins table (server-side)
             bcrypt cost-12 + PARENT_PIN_PEPPER (server env var)
NOT stored:  localStorage (never)
             Browser memory (never across sessions)
Fallback:    Security question for PIN recovery
Rate limit:  20 attempts per 15 minutes (pin_verify_attempts table)
```

### Child Profile Switching (Shared Device — Premium)
```
Premium family home screen shows: up to 3 child avatar cards
Child taps their own avatar → plays immediately
NO PIN required to switch between children
PIN required ONLY to enter parent dashboard

This means:
  Child A finishes → Child B taps their avatar → plays
  No friction. No parent involvement needed.
  Parent dashboard is gated separately by PIN.
```

---

## 4. All Login/Logout Scenarios by Persona

### 4.1 CHILD (no direct login — sub-profile)

| Scenario | What Happens |
|---|---|
| Parent opens app on tablet | Child home screen shown (profile selector) |
| Child taps their avatar | Session starts immediately, no auth |
| Child tries to access parent dashboard | PIN prompt shown |
| Child enters wrong PIN 3 times | Soft lockout 5 minutes. Message: "Ask a grown-up to help." |
| Child's session ends (app closed) | Progress saved to Supabase (premium) or localStorage (free) |
| Child plays on parent's phone after playing on tablet (premium) | Both devices sync via Supabase Realtime |
| Child plays on free account — 30 min reached | Session pauses gracefully. No error. Friendly message. |
| Demo kid — closes browser | Session data in localStorage for 7 days |
| Demo kid — reopens app | Resumes from last demo state |
| Demo kid — 7 days later | Demo data cleared. Fresh start or convert prompt. |

---

### 4.2 PARENT

| Scenario | What Happens |
|---|---|
| New parent — first visit | Demo or sign-up. FTUE on sign-up. |
| Sign up with Google | OAuth flow → `/auth/callback` → FTUE if new |
| Sign up with email | Email+password → email verification → FTUE |
| Sign up with magic link | Email link sent → click → `/auth/callback` → FTUE |
| Sign up with already-registered email | Detect duplicate → switch to sign-in modal → preserve email |
| Complete FTUE | Land on parent dashboard. "Add your first child" empty state if no children yet. |
| Add first child | Child profile creation flow. PIN setup if not done. |
| Return login (token valid, <7 days) | Silent auth from localStorage → straight to `/parent` |
| Return login (token expired, refresh valid) | Silent token refresh → `/parent`. No re-auth prompt. |
| Return login (refresh expired, >7 days) | Login screen. Pre-fill email if remembered. |
| Login on second device (premium) | Both devices active. Realtime sync. |
| Login on second device (free) | First device session invalidated. User on first device sees: "Your session was opened on another device." |
| Parent opens app — child is playing | PIN to access parent dashboard. No PIN to see child home screen. |
| Parent forgets PIN | Security question flow → reset PIN |
| Parent logs out | Clear localStorage + IndexedDB + Supabase session. Return to landing. |
| Parent logs out while child is mid-session (premium) | Child session data already synced. No data loss. |
| Parent logs out while child is mid-session (free) | Child session data in localStorage. Warn: "Logging out may affect current session." |
| Parent deletes account | PIN confirmation → GDPR erasure → child profiles anonymised → audit log |
| Parent upgrades free → premium | subscriptionStatus updated → Realtime unlocks → multi-device unlocks → daily limit removed |
| Parent cancels premium → free | subscriptionStatus → 'expired' → features gate immediately → single device only |
| Free parent hits 30-min limit | Session pauses. Upgrade CTA shown. Tomorrow resets. |
| Parent on Safari (ITP) — localStorage blocked | Graceful degradation. Auth works via Supabase session cookie. No crash. |
| Parent offline — opens app | Cached dashboard shown from last sync. "Last updated X minutes ago" label. |
| Parent offline — child plays | Session answers write to localStorage + IndexedDB. Sync on reconnect. |

---

### 4.3 TEACHER (pure — no parent add-on)

| Scenario | What Happens |
|---|---|
| New teacher — first visit | Demo teacher or sign-up. FTUE on sign-up. |
| Teacher FTUE — independent path | Auto-create workspace. Land on teacher dashboard. |
| Teacher FTUE — school path | Enter school code. Link to school. Land on teacher dashboard. |
| Return login | Same as parent — silent refresh → `/teacher` |
| Teacher opens class during lesson | Realtime heatmap if premium school. Polling (30s) if free. |
| Teacher logs out | Clear session. Return to landing. |
| Teacher has no PIN | Correct. Class is protected by login only. |
| Teacher hits free tier 30-min limit | Session pauses. Class management still accessible (read-only). |
| Teacher upgrades to premium | Heatmap unlocks. IEP export unlocks. Unlimited time. |

---

### 4.4 TEACHER + PARENT (dual role)

| Scenario | What Happens |
|---|---|
| Login | Land on last active mode (teacher or parent) |
| Mode switcher shown | Always visible in nav. "Teacher mode / Parent mode" |
| Switch to parent mode | PIN required to access parent dashboard |
| Switch to teacher mode | No PIN required |
| Parent add-on upsell | Shown ONLY when in parent mode. Never during teacher FTUE. |
| Teacher is at school using teacher mode | Professional identity active. No parent features shown. |
| Teacher goes home, switches to parent mode | Parent identity active. Own children shown. |
| School pays for teacher but not parent add-on | Teacher mode: unlimited (school pays). Parent mode: free tier rules apply personally. |

---

### 4.5 SCHOOL ADMIN

| Scenario | What Happens |
|---|---|
| Sign up | Email+Password OR Google Workspace SSO |
| First login | School setup FTUE. Create school. Invite teachers. |
| Return login | → `/school` dashboard |
| Enable staff parent benefit | Toggle in settings → +€10/teacher on school invoice |
| View teacher who is inactive | Teacher flagged in dashboard. Alert option. |
| SchoolAdmin logs out | Clear session. Return to landing. |
| SchoolAdmin changes school plan | Billing page. Stripe checkout. |

---

### 4.6 ORG ADMIN

| Scenario | What Happens |
|---|---|
| Sign up | Email+Password OR Google Workspace SSO |
| First login | Org setup. Add first school. |
| Return login | → `/org` dashboard |
| View cross-school data | All schools visible. One level down = SchoolAdmin view. |
| OrgAdmin tries to see another org's data | RLS blocks. 403 response. |

---

### 4.7 SYSTEM ADMIN

| Scenario | What Happens |
|---|---|
| Login | Email+Password ONLY. MFA TOTP required. |
| No MFA set up | Cannot log in. Must enrol TOTP first (out-of-band setup). |
| Login attempt without MFA | Hard block. Message: "MFA is required for admin accounts." |
| Session after 8 hours | Hard timeout. Re-auth required. No silent refresh for SystemAdmin. |
| Impersonate user | Impersonation banner always visible. All actions audit-logged with impersonatorId. |
| End impersonation | Return to SystemAdmin session. |
| Wrong MFA code 5 times | Account locked 30 minutes. Alert sent to co-founder email. |

---

## 5. Multi-Device Matrix

| Scenario | Free | Premium |
|---|---|---|
| Same parent, 2 devices | Second login invalidates first. Single session. | Both active. Real-time sync. |
| Same child, 2 devices | Not possible (no child auth — sub-profile only) | Not applicable |
| Parent on phone, child on tablet | Shared account. Child plays on tablet. Parent views on phone. Free: stale dashboard (last sync). | Real-time: parent sees child's answers as they happen. |
| Teacher on laptop + phone | Second login invalidates first (free). | Both active, same class view. |
| Parent logs in on new device | Re-auth if >7 days. LocalStorage empty on new device. Premium: data syncs from Supabase. Free: data only on original device. | Premium: full history available on new device after login. |
| Family shares one tablet | Child profile selector on home screen. Tap avatar to play. PIN to switch to parent view. | Same. Plus real-time sync to parent's phone. |

---

## 6. localStorage Strategy

### Remove These Patterns Entirely
```typescript
// ❌ REMOVE — raw localStorage for auth state
localStorage.setItem('user', JSON.stringify(user));
localStorage.getItem('auth_token');

// ❌ REMOVE — session window tracking in localStorage
// This can be gamed by clearing localStorage
localStorage.setItem('daily_minutes_used', '25');

// ❌ REMOVE — PIN stored in localStorage (even hashed)
localStorage.setItem('parent_pin_hash', hash);
```

### Keep These (Offline-First Justified)
```typescript
// ✅ KEEP — FTUE draft (resumable onboarding)
localStorage.setItem('ftue:draft', JSON.stringify(state));

// ✅ KEEP — Demo session (offline by design)
localStorage.setItem('demo:kid', JSON.stringify(demoSession));

// ✅ KEEP — Last known dashboard state (stale-while-revalidate)
localStorage.setItem('dashboard:cache', JSON.stringify(cachedData));

// ✅ KEEP — Pending session answers (offline game play)
localStorage.setItem(`pending_answer_${id}`, JSON.stringify(answer));

// ✅ KEEP — Active child profile ID (quick resume)
localStorage.setItem('active_child_id', childProfileId);
```

### localStorage Failure Handling
Safari ITP, Firefox strict mode, and private browsing can block localStorage.

```typescript
// All localStorage access via safe adapter — never raw
export const safeStorage = {
  get(key: string): string | null {
    try { return localStorage.getItem(key); }
    catch { return inMemoryFallback.get(key) ?? null; }
  },
  set(key: string, value: string): void {
    try { localStorage.setItem(key, value); }
    catch { inMemoryFallback.set(key, value); }
  },
  remove(key: string): void {
    try { localStorage.removeItem(key); }
    catch { inMemoryFallback.delete(key); }
  }
};
// inMemoryFallback = new Map<string, string>()
// Survives current session. Lost on refresh. Acceptable for auth flows.
```

### Session Window Tracking (Free Tier — NOT localStorage)
```sql
-- Supabase table — cannot be gamed client-side
CREATE TABLE session_windows (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id uuid NOT NULL REFERENCES user_profiles(id),
  date            date NOT NULL DEFAULT CURRENT_DATE,
  minutes_used    int NOT NULL DEFAULT 0,
  last_active_at  timestamptz DEFAULT now(),
  UNIQUE (user_profile_id, date)
);
-- Increment via Supabase Edge Function on session heartbeat (every 60s)
-- Read via Vercel Function before session start
```

---

## 7. Architecture Plan

### Auth Flow Diagram
```
LANDING PAGE
    │
    ├── "Try Demo" ──────────────────────────────► Demo flow (no Supabase)
    │
    └── "Sign In / Sign Up"
              │
              ├── Google OAuth ─────────────────► Supabase OAuth
              │                                        │
              ├── Email + Password ────────────► Supabase signInWithPassword
              │                                        │
              └── Magic Link ────────────────────► Supabase signInWithOtp
                                                       │
                                              /auth/callback
                                                       │
                                          ┌────────────▼────────────┐
                                          │   AuthCallbackPage.tsx  │
                                          │   1. Wait for session   │
                                          │   2. Read user_profile  │
                                          │   3. Determine routing  │
                                          └────────────┬────────────┘
                              ┌──────────┬─────────────┼───────────────┐
                              ▼          ▼             ▼               ▼
                           /ftue     /parent       /teacher         /admin
                        (new user)  (returning)  (returning)    (returning)
```

### Component Architecture
```
apps/web/src/
  auth/
    AuthCallbackPage.tsx        ← single callback handler for all methods
    LoginPage.tsx               ← Google + Email + Magic Link
    authRoutes.ts               ← all route constants in one place
    useAuth.ts                  ← single hook consumed everywhere
    useSessionWindow.ts         ← free tier 30-min tracking
    safeStorage.ts              ← localStorage with in-memory fallback
    sessionGuard.ts             ← route protection logic
  components/
    PinGate.tsx                 ← reusable PIN prompt overlay
    ProfileSelector.tsx         ← child avatar cards (premium home screen)
    ModeSwitch.tsx              ← Teacher/Parent mode toggle
```

### Supabase Auth Configuration
```
Providers enabled:
  ✅ Email (with email verification)
  ✅ Google OAuth
  ✅ Magic Link (OTP via email)
  ❌ Phone (keep for later — COPPA complexity)

JWT expiry:        3600s (1 hour)
Refresh expiry:    604800s (7 days) — standard users
                   28800s (8 hours) — SystemAdmin (enforced in app layer)

Redirect URLs (whitelist in Supabase dashboard):
  http://localhost:5173/auth/callback
  https://pequemente.vercel.app/auth/callback
  https://app.pequemente.com/auth/callback
```

### Session Window Architecture (Free Tier)
```
Child plays → game sends heartbeat every 60 seconds
                    ↓
         POST /api/session-heartbeat.ts (Vercel Function)
                    ↓
         UPSERT session_windows
         SET minutes_used = minutes_used + 1
         WHERE user_profile_id = $1 AND date = CURRENT_DATE
                    ↓
         Return { minutesUsed: N, limitMinutes: 30 }
                    ↓
         If minutesUsed >= 30:
           Return { limitReached: true }
           Client pauses session gracefully
```

### Real-Time Sync Architecture (Premium)
```
Child answers question on tablet
          ↓
session_answers INSERT (Supabase)
          ↓
Supabase Realtime CDC fires
          ↓
Parent's phone (subscribed to child's channel)
receives UPDATE event
          ↓
Parent dashboard card re-renders with new data
```

```typescript
// Premium parent subscribes on dashboard mount:
const channel = supabase
  .channel(`child-updates-${childProfileId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'session_answers',
    filter: `child_profile_id=eq.${childProfileId}`
  }, (payload) => {
    updateDashboard(payload.new);
  })
  .subscribe();
```

### PIN Architecture
```
PIN SET flow:
  User enters 4-digit PIN
        ↓
  POST /api/parent-pin.ts (Vercel Serverless — Node runtime)
        ↓
  hash = bcrypt(pin + PARENT_PIN_PEPPER, cost=12)
        ↓
  UPSERT parent_pins SET pin_kdf = hash
        ↓
  Return { success: true }
  // PARENT_PIN_PEPPER never leaves server

PIN VERIFY flow:
  User enters PIN
        ↓
  POST /api/parent-pin.ts?action=verify
        ↓
  Check rate limit (20 attempts / 15 min)
  If exceeded → return 429
        ↓
  SELECT pin_kdf FROM parent_pins WHERE user_profile_id = $1
        ↓
  bcrypt.compare(input + PEPPER, stored_hash)
        ↓
  Return { valid: true/false }
  // PIN never stored in localStorage or browser memory
```

---

## 8. Supabase Schema

### Table: `session_windows` (free tier tracking)
```sql
CREATE TABLE session_windows (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  date            date NOT NULL DEFAULT CURRENT_DATE,
  minutes_used    int NOT NULL DEFAULT 0,
  last_active_at  timestamptz DEFAULT now(),
  created_at      timestamptz DEFAULT now(),
  UNIQUE (user_profile_id, date)
);

ALTER TABLE session_windows ENABLE ROW LEVEL SECURITY;

-- Users can only read their own window
CREATE POLICY "user_sees_own_window"
  ON session_windows FOR SELECT
  USING (
    user_profile_id = (
      SELECT id FROM user_profiles WHERE auth_user_id = auth.uid()
    )
  );
-- All writes via service_role (Vercel Function) only
```

### Table: `auth_sessions` (device tracking)
```sql
CREATE TABLE auth_sessions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  device_hint     text,  -- 'iPhone Safari', 'Chrome Desktop' etc (from UA)
  last_active_at  timestamptz DEFAULT now(),
  created_at      timestamptz DEFAULT now(),
  invalidated_at  timestamptz  -- set when free user logs in on second device
);

ALTER TABLE auth_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_sees_own_sessions"
  ON auth_sessions FOR SELECT
  USING (
    user_profile_id = (
      SELECT id FROM user_profiles WHERE auth_user_id = auth.uid()
    )
  );
```

### Table: `pin_verify_attempts` (rate limiting)
```sql
CREATE TABLE pin_verify_attempts (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  attempt_at      timestamptz DEFAULT now(),
  succeeded       boolean NOT NULL DEFAULT false
);

-- pg_cron cleanup: runs hourly
SELECT cron.schedule('clean-pin-attempts', '0 * * * *', $$
  DELETE FROM pin_verify_attempts
  WHERE attempt_at < NOW() - INTERVAL '24 hours'
$$);
```

### Migration file
```sql
-- supabase/migrations/20260518_auth_architecture.sql

-- 1. session_windows
CREATE TABLE IF NOT EXISTS session_windows ( ... );

-- 2. auth_sessions
CREATE TABLE IF NOT EXISTS auth_sessions ( ... );

-- 3. pin_verify_attempts
CREATE TABLE IF NOT EXISTS pin_verify_attempts ( ... );

-- 4. Ensure user_profiles has required columns
ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS progress jsonb DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS player_profile jsonb DEFAULT '{}';

-- 5. Unique index on auth_user_id (prevents duplicate profile bug)
CREATE UNIQUE INDEX IF NOT EXISTS user_profiles_auth_user_id_unique
  ON user_profiles(auth_user_id);

-- 6. Drop old recursive RLS policies and recreate clean ones
DROP POLICY IF EXISTS "Enable read access for all users" ON user_profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "users_see_own_profile" ON user_profiles;

-- Clean non-recursive policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own_row_select"
  ON user_profiles FOR SELECT
  USING (auth_user_id = auth.uid());

CREATE POLICY "own_row_insert"
  ON user_profiles FOR INSERT
  WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY "own_row_update"
  ON user_profiles FOR UPDATE
  USING (auth_user_id = auth.uid());

-- SystemAdmin policy (non-recursive — uses JWT claim not self-join)
CREATE POLICY "system_admin_all"
  ON user_profiles FOR ALL
  USING (auth.jwt() ->> 'user_role' = 'systemAdmin');
```

---

## 9. GitHub Copilot Prompt

Paste the content of `/ai-context/copilot-auth-prompt.md` into
GitHub Copilot Chat. That file contains the full implementation
prompt with step-by-step instructions, code patterns, and
verification checklist.
