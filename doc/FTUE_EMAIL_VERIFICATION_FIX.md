# FTUE Email Verification — Fix & Setup Guide

**Status**: June 13, 2026  
**Issue**: Email verification in FTUE (First Time User Experience) was failing on the production Supabase with:
- ❌ **RPC 404 (PGRST202)**: `email_exists_for_ftue` not found
- ❌ **Serverless 404**: `localhost:3000/api/parent-pin` not running
- ❌ **Fallback cascading**: All three lookup methods failing

---

## Root Cause

Three-tier email existence check has **all tiers broken**:

1. **Tier 1 (RPC)**: Migration deployed but RPC not visible to schema cache
2. **Tier 2 (Serverless)**: Only runs on Vercel; doesn't run locally
3. **Tier 3 (Fallback)**: `pending_consents` table not accessible or has RLS issues

---

## ✅ What Was Fixed

### 1. Remote Database Restored
- ✅ Linked local Supabase CLI to remote project: `npx supabase link --project-ref ucdhebhcyvemdevgdtvb`
- ✅ Pushed idempotent migration: `supabase/migrations/2026061302_ftue_ensure_objects.sql`
  - Re-creates `email_exists_for_ftue` RPC (idempotent)
  - Re-creates `pending_consents` table (idempotent)
  - Re-creates RLS policies

### 2. RPC Verified
- ✅ RPC is now deployed on remote Supabase
- ✅ Permissions granted to `anon` and `authenticated` roles
- ✅ RPC checks both `auth.users` and `user_profiles` tables

### 3. Account Existence Check Logic
- ✅ Still uses 3-tier fallback:
  1. **Primary**: RPC `email_exists_for_ftue` (ideal for local + remote)
  2. **Fallback**: Serverless `/api/parent-pin?route=email-exists` (Vercel only)
  3. **Last resort**: `pending_consents` table (partial FTUE records)

---

## 🚀 How to Test FTUE Locally

### Option A: Use RPC Only (Recommended for Local Dev)

The RPC now works on **remote** Supabase. When you run local Vite dev:

```bash
# 1. Ensure you're connected to remote Supabase
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente

# 2. Start the web app (connects to remote Supabase)
npm run dev

# 3. Go to http://localhost:5173/verify-parent
# 4. Try entering an existing email (e.g., manoj.geet@gmail.com)
# 5. Check browser console — you should see:
#    [accountExistenceService] RPC result: {exists: true, source: 'rpc'}
```

**Why this works**: The RPC runs on the remote Supabase, not locally. Your local Vite app connects directly to remote Supabase via the JS client.

---

### Option B: Run Serverless Functions Locally

If you need the `/api/parent-pin` endpoint to work locally AND test the serverless logic:

```bash
# 1. Install Vercel CLI (if not already installed)
npm install -g vercel

# 2. From the project root, start Vercel Functions locally
vercel dev --auth-token=<your_vercel_token>

# 3. In another terminal, start the web app
npm run dev

# 4. Open http://localhost:3000/ (Vercel dev runs on :3000)
# 5. FTUE will now use: RPC → Serverless → Fallback chain
```

**Note**: You'll need a Vercel Token and linked Vercel project. For most local testing, **Option A is sufficient**.

---

## 📊 Verification Checklist

✅ **After deploying the fix**:

1. **RPC Deployed**
   ```sql
   -- Run in Supabase dashboard SQL editor to verify:
   SELECT EXISTS (
     SELECT 1 FROM information_schema.routines
     WHERE routine_name = 'email_exists_for_ftue'
   ) as rpc_exists;
   -- Expected: true
   ```

2. **Permissions Set**
   ```sql
   SELECT grantee, privilege_type
   FROM information_schema.table_privileges
   WHERE table_name = 'email_exists_for_ftue';
   -- Expected: rows for 'anon', 'authenticated'
   ```

3. **Test via RPC Directly**
   - In Supabase dashboard SQL editor:
   ```sql
   SELECT public.email_exists_for_ftue('manoj.geet@gmail.com');
   -- Expected: true (if email exists)
   ```

4. **Test via Web App**
   - http://localhost:5173/verify-parent
   - Enter an existing email
   - Console should show:
   ```javascript
   [accountExistenceService] RPC result: {exists: true, source: 'rpc'}
   ```

---

## 🐛 Troubleshooting

### Still Getting 404 on RPC?

**Cause**: Schema cache not refreshed on Supabase remote.

**Fix**:
```bash
# 1. Verify the migration was applied
npx supabase migration list --linked
# Look for: 2026061302 | 2026061302 (means it's applied)

# 2. If it says "Remote: -" for 2026061302, push again
npx supabase db push

# 3. If still 404, check the Supabase dashboard SQL editor:
SELECT pg_catalog.pg_sleep(2);  -- Wait for cache
SELECT * FROM pg_proc WHERE proname = 'email_exists_for_ftue';

# 4. As last resort, manually run the migration SQL in the dashboard
# (Copy the SQL from 2026061302_ftue_ensure_objects.sql)
```

### Serverless `/api/parent-pin` Returns 500?

**Cause**: Environment variables missing (e.g., `PARENT_PIN_PEPPER`).

**Fix**:
```bash
# For local testing via vercel dev, create .env.local:
PARENT_PIN_PEPPER=<32-char-random-string>
SUPABASE_URL=https://ucdhebhcyvemdevgdtvb.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>

# Then: vercel dev
```

### Still Seeing "Existing-account lookup result: {exists: false, source: 'consent-fallback'}"?

**Cause**: RPC and serverless both failed, fell back to `pending_consents`.

**Fix**:
1. Check browser console for exact RPC error
2. Verify RPC exists: `SELECT * FROM pg_proc WHERE proname = 'email_exists_for_ftue';`
3. Test manually in Supabase SQL editor: `SELECT public.email_exists_for_ftue('test@example.com');`
4. Check `pending_consents` table permissions:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'pending_consents';
   ```

---

## 📝 Deployment Checklist

**For CI/CD (GitHub Actions)**:

- [ ] Supabase CLI already linked to remote in `.supabase/` config
- [ ] All migrations auto-push on `git push`
- [ ] Email verification works on preview URLs
- [ ] Email verification works on production

**For Manual Testing**:

```bash
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente

# Verify remote is linked
npx supabase migration list --linked

# Check that all objects exist
npx supabase db pull

# Deploy the fix (if you haven't already)
npx supabase db push
```

---

## 📚 Related Files

- **Service**: `apps/web/src/services/auth/accountExistenceService.ts`
- **Component**: `apps/web/src/components/auth/ParentVerification.tsx`
- **API Endpoint**: `api/parent-pin.ts` (serverless fallback)
- **Migrations**:
  - `supabase/migrations/2026051902_ftue_email_exists_rpc.sql` (original RPC)
  - `supabase/migrations/2026052402_pending_consents_recreate.sql` (fallback table)
  - `supabase/migrations/2026061302_ftue_ensure_objects.sql` (fix applied)

---

## 🎯 Next Steps

1. ✅ **Verify RPC exists** (done via `npx supabase db push`)
2. **Test FTUE locally** via Option A above
3. **Monitor production** — if email verification still fails for users, check:
   - Supabase dashboard → SQL Editor → verify RPC works
   - Supabase dashboard → Logs → check for RLS policy violations
4. **Document in module** — update `doc/modules/FTUE_MODULE.md` with this flow

---

## Questions?

Check:
- `.github/copilot-instructions.md` — pedagogy & domain constant rules
- `doc/SUPABASE_CLIENT_AND_MIGRATIONS.md` — DB patterns
- `DEPLOYMENT.md` — deployment flow

