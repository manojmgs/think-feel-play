# Supabase Client and Migration Guide

**Updated:** June 22, 2026  
**Scope:** browser app, Vercel API handlers, Supabase edge functions, FTUE account lookup

---

## Why this exists

We hit a real FTUE production failure because the frontend could call `supabase.rpc('email_exists_for_ftue')` before the matching database migration had been applied, and fallback code depended on inconsistent Supabase client creation across runtimes.

This guide makes two rules explicit:

1. **Use one canonical Supabase client entry point per runtime.**
2. **Verify and push critical migrations before QA or deployment.**
3. **Never let two migration files share the same numeric version prefix.**

---

## Canonical clients

| Runtime | Always import from | Purpose |
|--------|---------------------|---------|
| Browser / React | `apps/web/src/lib/supabase.ts` | anon-key client protected by RLS |
| Vercel API (`api/`) | `api/_lib/supabaseAdmin.ts` | service-role admin client for server handlers |
| Supabase Edge Functions | `supabase/functions/_shared/supabaseAdmin.ts` | service-role admin client for Deno edge handlers |

### Never do this directly

- Never call `createClient(...)` inside random React components.
- Never call `createClient(...)` inline inside `api/*.ts` handlers.
- Never create ad-hoc service-role clients in edge functions.

The repository guard command below checks this automatically.

---

## Commands

Run these from the repo root:

```bash
npm run db:verify
npm run db:status
npm run db:push
```

### What each command does

- `npm run db:verify`  
  Verifies the critical FTUE migrations exist locally and checks that runtime code uses the canonical Supabase client helpers.
- `npm run db:status`  
  Lists the migrations applied to your linked Supabase project so you can compare local vs remote state.
- `npm run db:push`  
  Applies pending migrations to the linked Supabase project.

---

## First-time remote setup

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npm run db:verify
npm run db:status
npm run db:push
```

If `supabase link` has already been run for this repo, you can start from `npm run db:verify`.

---

## Critical migrations checked by `npm run db:verify`

These files must exist locally **and** be applied remotely:

| Migration | Why it matters |
|----------|----------------|
| `supabase/migrations/2026061302_ftue_ensure_objects.sql` | Ensures `pending_consents` exists and recreates `public.email_exists_for_ftue(p_email text)` with the expected grants |
| `supabase/migrations/2026062202_parent_pin_security.sql` | Creates `parent_pins`, `pin_verify_attempts`, and `pin_recovery_sessions` with server-only access posture |
| `supabase/migrations/2026062203_profile_integrity_guards.sql` | Backfills `user_profiles` identity fields and enforces child-profile uniqueness and subscription-based limits |

### Important note on legacy remote objects

Runtime code still references `ftue_complete_atomic` and `processed_sessions`, but this repository does not currently contain checked-in migration files that recreate those objects from scratch.

That means `npm run db:verify` currently validates the active local migration set above, not every historical remote database object depended on by older edge-function paths.

---

## Manual SQL fallback

If the remote project is blocked and you must restore the missing FTUE RPC immediately, run this in the Supabase SQL Editor, then follow with `npm run db:push` so local migration history stays authoritative:

```sql
create or replace function public.email_exists_for_ftue(p_email text)
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
begin
  if v_email = '' then
    return false;
  end if;

  return exists (
    select 1
    from auth.users au
    where lower(coalesce(au.email, '')) = v_email
  )
  or exists (
    select 1
    from public.user_profiles up
    where lower(coalesce(up.email, '')) = v_email
  );
end;
$$;

revoke all on function public.email_exists_for_ftue(text) from public;
grant execute on function public.email_exists_for_ftue(text) to anon;
grant execute on function public.email_exists_for_ftue(text) to authenticated;
```

---

## Local environment checklist

### Browser

Required in the Vite environment:

```env
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

Optional when your Vercel API server runs on a different local origin:

```env
VITE_API_BASE_URL=http://localhost:3000
```

### Server / API

Required for Vercel API handlers and edge functions:

```env
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

---

## FTUE verification flow

After migrations are applied, verify this path:

1. Open FTUE.
2. Enter an email that already exists in `auth.users` or `user_profiles`.
3. Confirm the app redirects to `/login?email=...`.
4. Confirm no OTP email is sent.
5. Confirm `pending_consents` lookup only acts as a fallback, not the primary success path.

---

## Architecture rule

For all future Supabase work:

- browser code imports `supabase` from `@/lib/supabase`
- Vercel API imports `createSupabaseAdminClient` from `api/_lib/supabaseAdmin`
- edge functions import `createSupabaseAdminClient` from `supabase/functions/_shared/supabaseAdmin.ts`
- any new migration affecting auth, FTUE, consent, or parent security must be followed by:
  1. local verify
  2. remote status check
  3. migration push
  4. focused regression QA

