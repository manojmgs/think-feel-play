# Local Run Guide (Supabase + Vite)

This guide reflects the active local-development baseline for PequeMente:

- `apps/web` — Vite + React SPA
- `supabase/` — database migrations + edge functions
- `packages/*` — shared logic, pedagogy, config, analytics

The legacy Docker, Firebase-emulator, and Express/MariaDB local stack has been removed from the active workflow.

---

## 0) Prerequisites

- Node.js **>= 20**
- npm
- A Supabase project (local or hosted) with:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

---

## 1) Install dependencies

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm install
```

---

## 2) Configure environment

Create a local env file:

```powershell
Copy-Item ".env.example" ".env.local"
```

Set the Supabase browser values in `.env.local`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Optional local helpers:

- `VITE_LOCAL_AUTH_TEST_MODE`
- `VITE_ANALYTICS_SAMPLE_RATE`

---

## 3) Start the web app

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm run dev:web
```

Open the URL printed by Vite.

---

## 4) Apply Supabase schema updates

PequeMente now uses Supabase migrations as the source of truth for data shape.

Relevant directories:

- `supabase/migrations/`
- `supabase/functions/`
- `db/migrations/supabase/`

Run your preferred Supabase migration workflow before validating any data-dependent feature.

---

## 5) Architecture map

### Deployable units

- **Web SPA:** `apps/web`
- **Supabase project:** auth, tables, RLS, edge functions
- **Shared packages:** `packages/*`

### Rule-of-thumb boundaries

- `apps/web` contains no server secrets.
- Browser auth/profile/session flows use Supabase.
- Shared packages stay infra-agnostic.

---

## 6) Common problems

### Missing Supabase env values

Symptoms:

- blank auth state
- failed profile loads
- request errors during FTUE or dashboard flows

Fix:

- confirm `VITE_SUPABASE_URL`
- confirm `VITE_SUPABASE_ANON_KEY`
- restart Vite after changing env values

### Local auth link flow not finishing

If you are testing email verification locally, ensure the redirect URL configured in Supabase Auth matches your local Vite origin.

---

## 7) References

- `README.md`
- `doc/ARCHITECT.md`
- `doc/INDEX.md`
- `doc/DEPLOYMENT_CHECKLIST.md`
