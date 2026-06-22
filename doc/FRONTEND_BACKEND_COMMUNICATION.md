# Frontend ↔ Backend Communication Architecture

> **Status:** Canonical — May 2026  
> **Stack:** Vite/React → Vercel Serverless Functions → Supabase (EU Frankfurt)  
> **No Express server. No standalone Node backend. No Firebase. No MariaDB.**

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  BROWSER (React + Vite)                                         │
│                                                                 │
│  ┌───────────────┐    ┌──────────────┐    ┌─────────────────┐  │
│  │  React UI     │    │  SyncQueue   │    │  safeLocalStorage│  │
│  │  (components/ │    │  (IndexedDB) │    │  (offline state) │  │
│  │   hooks/)     │    │              │    │                  │  │
│  └──────┬────────┘    └──────┬───────┘    └────────┬────────┘  │
│         │                   │                      │           │
│         │  fetch('/api/*')  │  flush when online   │           │
└─────────┼───────────────────┼──────────────────────┼───────────┘
          │                   │                      │
          ▼                   ▼                      │
┌─────────────────────────────────────────────────────────────────┐
│  VERCEL SERVERLESS FUNCTIONS  (api/*.ts)                        │
│                                                                 │
│  Every function:                                                │
│  1. Validates Supabase JWT via Authorization: Bearer <token>    │
│  2. Uses SUPABASE_SERVICE_ROLE_KEY (server env only)            │
│  3. Calls supabaseAdmin.auth.getUser(token) — never trust JWT   │
│  4. Applies business logic / mastery aggregation / progression  │
│  5. Returns JSON (never HTML)                                   │
│                                                                 │
│  Key functions:                                                 │
│  api/session-end.ts        — mastery + age-band progression     │
│  api/profiles-create.ts    — create child profile (FTUE)        │
│  api/parent-pin.ts         — PIN set/verify (hashed, server)    │
│  api/eq-questions.ts       — question pool read                 │
│  api/ftue-*.ts             — onboarding cloud steps             │
│  api/translate.ts          — AI/TTS proxy (keys never in browser│
└─────────────────────┬──────────────────────────────────────────┘
                      │  supabase-js (service_role)
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│  SUPABASE  (EU Frankfurt — ap-southeast-1 FORBIDDEN)            │
│                                                                 │
│  PostgreSQL + Row Level Security (RLS on ALL tables)            │
│  Supabase Auth (JWT provider — replaces Firebase Auth May 2026) │
│  Supabase Storage (avatars, attachments)                        │
│                                                                 │
│  Browser reads:  anon key + RLS — child sees only own data      │
│  Server writes:  service_role key — Vercel Functions only       │
└─────────────────────────────────────────────────────────────────┘
```

---

## Authentication Flow

```
1. User signs in via Supabase Auth (email/password or OAuth)
   → supabase.auth.signInWithPassword()
   → returns { session: { access_token, refresh_token }, user }

2. Browser stores session (supabase-js manages automatically in localStorage)

3. For API calls, pass access_token in every request:
   Authorization: Bearer ${session.access_token}

4. Vercel Function validates:
   const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
   if (error || !user) return 401

5. Token refresh: supabase.auth.onAuthStateChange handles automatically

6. Logout: supabase.auth.signOut() — clears session and triggers state change
```

**Auth context in React:**
```typescript
import { useAuth }        from '@/contexts/useAuth';
const { user, session, isAuthenticated, logout } = useAuth();
// user → UserProfile (app-level)
// session → Supabase Session (has access_token)
// NEVER access firebaseUser — removed May 2026
```

---

## Offline-First Write Protocol

Every child-facing data write follows this order. **Never skip a step.**

```typescript
// Step 1: localStorage — immediate, synchronous, unblocks UI
safeLocalStorage.writeJson('pm_session_' + sessionId, payload);

// Step 2: IndexedDB — async, durable across page refresh
await idb.sessions.put(payload);

// Step 3: SyncQueue — queues for Supabase when network available
syncQueue.add({ endpoint: '/api/session-end', body: payload });

// SyncQueue fires when:
//   - Network comes online (navigator.onLine event)
//   - App becomes visible again (visibilitychange event)
//   - User explicitly triggers sync
```

**NEVER:**
```typescript
// ❌ WRONG — blocks UI
await supabase.from('session_answers').insert(payload);
// ❌ WRONG — loses data on refresh  
setState(payload); // without persistence
// ❌ WRONG — demo data leaks to Supabase
if (isDemo) await supabase.from('users').insert(...); // NO
```

---

## FTUE Cloud-First Protocol (May 2026)

Onboarding persists to Supabase as it happens. No "collect then sync later."

```
Step 1 → /api/ftue-parent or /api/ftue-teacher
  - Creates Supabase auth.users entry
  - Creates users table row with ftue_step = 'account_created'
  - Returns session token

Step 2 → /api/profiles-create
  - Creates child_profiles row linked to parent/teacher
  - Marks ftue_step = 'profile_created'

Step 3 → /api/consent-accept
  - Creates consent_records row (GDPR)
  - Marks ftue_step = 'onboarded'

If interrupted at any step:
  - User reconnects → fetch current ftue_step from Supabase
  - Resume from last persisted step
  - No data loss, no re-entry of completed steps

Demo exception:
  - DemoKid / DemoParent / DemoTeacher → localStorage ONLY
  - pm_demo_* keys with 7-day TTL
  - Converted to real account only on explicit "Save Progress / Sign Up" action
```

---

## API Function Patterns

### Standard Vercel Function template

```typescript
// api/example.ts
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!  // NEVER put this in browser
);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. Auth validation
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });

  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

  // 2. Method check
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // 3. Business logic
  try {
    // ... validate input, run service, write to Supabase
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('[api/example]', err);
    return res.status(500).json({ error: 'Internal error' });
  }
}
```

### Browser call pattern

```typescript
// Always pass the session token
async function callApi<T>(endpoint: string, body: unknown): Promise<T> {
  const session = supabase.auth.getSession(); // get current session
  const token = (await session).data.session?.access_token;

  const res = await fetch(`/api/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}
```

---

## Environment Variables

| Variable | Where | Used for |
|----------|-------|----------|
| `VITE_SUPABASE_URL` | Browser (Vite) | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Browser (Vite) | Public anon key for RLS reads |
| `SUPABASE_URL` | Vercel env | Server-side Supabase URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel env | Admin operations (NEVER browser) |
| `VITE_APP_URL` | Browser (Vite) | App base URL for redirects |

**NEVER put `SUPABASE_SERVICE_ROLE_KEY` in any `VITE_*` variable.**  
**NEVER access `process.env` in browser code — use `import.meta.env`.**

---

## RLS Policy Pattern

Every table has RLS. Standard child-data policy:

```sql
-- child can only read own data
CREATE POLICY "child reads own data"
  ON session_answers FOR SELECT
  USING (child_profile_id IN (
    SELECT id FROM child_profiles WHERE parent_id = auth.uid()
  ));

-- parents can read all their children's data
CREATE POLICY "parent reads children data"
  ON session_answers FOR SELECT
  USING (child_profile_id IN (
    SELECT id FROM child_profiles WHERE parent_id = auth.uid()
  ));

-- server-side inserts bypass RLS (service_role)
-- Vercel Functions write on behalf of validated users
```

---

## Supabase Client Instances

```typescript
// apps/web/src/lib/supabaseClient.ts   ← browser only (anon key)
import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// api/_lib/supabaseAdmin.ts            ← Vercel Functions only (service_role)
import { createClient } from '@supabase/supabase-js';
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

---

## Deployment Architecture

```
GitHub Push → Vercel CI
  ├── Builds Vite React app → static assets → CDN (global edge)
  ├── Deploys api/*.ts → Vercel Serverless Functions (Node.js runtime)
  └── Preview deployments per PR branch

Supabase (EU Frankfurt — always on):
  ├── PostgreSQL database + migrations (supabase/migrations/*.sql)
  ├── Auth service (JWT provider)
  ├── Storage (avatars, attachments)
  └── Edge Functions (AI/TTS proxy only)

DNS / CDN:
  - All traffic hits Vercel edge (app + /api/*)
  - Vercel Functions call Supabase from Vercel's server infra
  - No VPS, no Docker, no custom server management
```

---

## Related Documents

| Document | Location |
|----------|----------|
| FTUE Cloud Architecture | `doc/CLOUD_FIRST_FTUE_ARCHITECTURE.md` |
| Offline First Design | `docs/STORAGE_POLICY.md` |
| Role System | `doc/architecture/10_FTUE_AND_IDENTITY/README.md` |
| Permission Matrix | `doc/architecture/07_SECURITY_PRIVACY_COMPLIANCE/README.md` |
| Supabase Client Setup | `doc/SUPABASE_CLIENT_AND_MIGRATIONS.md` |
| Backend Engineering Rules | `doc/architecture/04_BACKEND_ENGINEERING/README.md` |
| Frontend Engineering Rules | `doc/architecture/03_FRONTEND_ENGINEERING/README.md` |
| FTUE Identity Rules | `doc/architecture/10_FTUE_AND_IDENTITY/README.md` |


