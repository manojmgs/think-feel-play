# Modern Deployment Guide: Supabase + Vercel

**Version**: 1.0 (May 2026)  
**Status**: Production-Ready  
**Stack**: Vite + React | Supabase Auth + PostgreSQL + Edge Functions | Vercel Serverless

> This is the canonical deployment path for PequeMente. All Docker, Firebase, MariaDB, and Express references are archived legacy. Do not use them.

---

## Prerequisites

1. **Supabase Project** (cloud or self-hosted):
   - Project URL (e.g., `https://xxxx.supabase.co`)
   - Anonymous key (`VITE_SUPABASE_ANON_KEY`)
   - Service role key (server-side only, never in browser)

2. **Vercel Account** with the GitHub repository linked

3. **Domain** (optional but recommended)

4. **Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_STRIPE_PUBLISHABLE_KEY` (if using billing)
   - `STRIPE_SECRET_KEY` (Vercel secrets only)
   - `SUPABASE_SERVICE_ROLE_KEY` (Vercel secrets only)

---

## Part 1: Supabase Setup

### 1.1 Create or Connect Supabase Project

If you don't have a Supabase project:

```bash
# Option A: Use Supabase Dashboard
# 1. Go to https://supabase.com
# 2. Sign in or create account
# 3. New Project → Choose region (EU for GDPR compliance)
# 4. Wait for project initialization
```

If you have an existing project:

```bash
# Option B: Use existing project
# Get your credentials from:
# 1. Supabase Dashboard → Project Settings → API
# 2. Copy VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

### 1.2 Apply Database Migrations

```bash
# Install Supabase CLI
npx supabase --version

# Link to your Supabase project
npx supabase link --project-ref your-project-ref

# Apply all migrations (creates tables, RLS, edge functions)
npm run db:push

# Verify migrations applied
npx supabase migration list --linked
```

**Migrations applied**:
- User authentication (Supabase Auth)
- `user_profiles` (identity + roles)
- `child_profiles` (learner records)
- `sessions` (gameplay sessions)
- `session_answers` (individual question responses)
- `processed_sessions` + the cron safety-net migration now self-initialises `pg_cron` and `pg_net` (`2026051802_mastery_catchup_cron.sql`)
- `classes`, `schools`, `organizations` (institutional data)
- `audit_logs` (compliance audit trail)
- Row-Level Security (RLS) on all tables

### 1.3 Deploy Edge Functions

```bash
# Deploy all Edge Functions (server-side handlers)
supabase functions deploy

# Verify deployment
supabase functions list
```

**Functions deployed**:
- `session-end` (finalize gameplay)
- `ftue-complete` (first-time experience)
- `admin-*` (admin operations)
- Plus other critical operations

---

## Part 2: Configure PequeMente Locally

### 2.1 Clone and Install

```bash
git clone https://github.com/your-org/pequemente.git
cd pequemente
npm install
```

### 2.2 Configure Environment

Create `.env.local`:

```bash
# From your Supabase project
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLC...

# Optional: Stripe (if billing enabled)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Dev helpers
VITE_LOCAL_AUTH_TEST_MODE=false
VITE_ANALYTICS_SAMPLE_RATE=100
```

### 2.3 Start Local Development

```bash
npm run dev:web
```

Opens http://localhost:8080 (Vite dev server)

### 2.4 Test Supabase Connection

In browser console:

```javascript
// Should show your Supabase URL and auth state
console.log('Supabase connected ✓');
```

Verify:
- Login/signup works
- Profile creation succeeds
- Games load without errors

---

## Part 3: Deploy to Vercel

### 3.1 Connect GitHub Repository

```bash
# Assuming your repo is already on GitHub
# 1. Go to https://vercel.com
# 2. Import Project → Select pequemente repo
# 3. Framework preset: Vite
# 4. Root directory: . (or ./apps/web if using workspace)
```

### 3.2 Add Environment Variables to Vercel

In **Vercel Dashboard → Settings → Environment Variables**:

```
VITE_SUPABASE_URL          = https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY     = eyJ0eXAiOiJKV1QiLC...
VITE_STRIPE_PUBLISHABLE_KEY = pk_test_...          (if billing)
STRIPE_SECRET_KEY          = sk_test_...          (if billing)
SUPABASE_SERVICE_ROLE_KEY  = eyJhbGciOiJIUzI1NiI... (for Edge Functions)
```

### 3.3 Configure Build Settings

In **Vercel Dashboard → Settings → Build & Development**:

```
Build Command: npm run build
Output Directory: apps/web/dist
```

### 3.4 Deploy

```bash
# Option A: Push to GitHub main branch
git push origin main
# Vercel auto-deploys

# Option B: Manual deploy
vercel --prod

# Verify deployment
vercel --prod --confirm
```

**Vercel creates**:
- Static SPA at your-domain.vercel.app
- Automatic HTTPS
- Serverless Edge Functions forwarding
- CDN caching

### 3.5 Configure Custom Domain

In **Vercel Dashboard → Domains**:

```
1. Add your domain (e.g., pequemente.app)
2. Update your domain registrar DNS:
   - CNAME: your-project.vercel.app
   - Or use Vercel nameservers
3. Wait for DNS propagation (5-15 min)
```

---

## Part 4: Post-Deployment Verification

### 4.1 Smoke Tests (5 min)

```bash
# Test live website
curl -I https://pequemente.app
# Should return 200 OK

# Browser smoke tests:
# 1. Navigate to https://pequemente.app
# 2. Sign up as parent
# 3. Create child profile
# 4. Start game
# 5. Complete one question
# 6. Verify profile saved
# 7. Logout and login
# 8. Verify progress persisted
```

### 4.2 Check Logs

```bash
# Vercel logs
vercel logs --prod

# Supabase logs
# Dashboard → Logs → API
# Dashboard → Logs → Edge Functions
```

### 4.3 Verify Supabase Data Reached

```bash
# Supabase Dashboard → SQL Editor
SELECT COUNT(*) FROM user_profiles;        -- should have your test user
SELECT COUNT(*) FROM session_answers;      -- should have test answers
SELECT COUNT(*) FROM audit_logs;           -- operational logs
```

---

## Part 5: Monitoring & Maintenance

### 5.1 Error Tracking

```bash
# Option A: Sentry
# Add VITE_SENTRY_DSN to Vercel env vars
git push  # Redeploy with Sentry

# Option B: Vercel Analytics
# Auto-enabled on Vercel dashboard
```

### 5.2 Performance Monitoring

**Vercel Dashboard → Analytics**:
- Track Core Web Vitals
- Monitor error rates
- Check function timings

**Supabase Dashboard → Monitoring**:
- Query performance
- Database connections
- Auth activity

### 5.3 Automated Backups

Supabase provides automatic daily backups. To restore:

```bash
# 1. Supabase Dashboard → Backups
# 2. Select restore point
# 3. Confirm restore
# 4. Redeploy if needed
```

### 5.4 Update & Rollback

```bash
# Deploy new version
git push origin main

# If issues, rollback via Vercel Dashboard:
# Deployments → Select previous version → Promote to Production
```

---

## Part 6: Scaling & Optimization

### 6.1 Database Connection Pooling

Already configured in Supabase. Connection pool at `pooler.xxxx.supabase.co`.

### 6.2 Edge Function Caching

```bash
# Supabase automatically caches Edge Function responses
# Cache-Control headers honored in responses
```

### 6.3 Static Asset Caching

Vercel automatically:
- Compresses assets
- Caches via CDN
- Serves from edge locations worldwide

### 6.4 Image Optimization

```html
<!-- Use native next-image if migrating to Next.js, or Vercel Image Optimization -->
<img src="image.png" loading="lazy" alt="..." />
```

---

## Part 7: Disaster Recovery

### 7.1 If Production is Down

```bash
# 1. Check Vercel status: https://www.vercel-status.com
# 2. Check Supabase status: https://status.supabase.com

# 3. If Vercel/Supabase is up but your app down:
#    Reroll production deployment from previous commit
vercel rollback
```

### 7.2 If Database is Corrupted

```bash
# Supabase Dashboard → Backups → Restore from backup
# Takes 5-30 min
# Notify users of temporary read-only state
```

### 7.3 If Rate Limited or Auth Broken

```bash
# Check Supabase RLS policies
supabase db pull

# Reset auth if compromised
# Supabase Dashboard → Auth → Users → Reset user
```

---

## Troubleshooting

### Q: "Cannot find module" on Vercel but works locally

**A**: 
```bash
# Ensure package.json matches both envs
npm ci
npm run build
vercel --prod
```

### Q: Supabase keys not working

**A**:
```bash
# Verify keys in .env.local and Vercel
echo $VITE_SUPABASE_URL
echo $VITE_SUPABASE_ANON_KEY

# Rotate keys if compromised:
# Supabase Dashboard → Project Settings → API → Regenerate Anonymou

s Key
```

### Q: RLS blocking all requests

**A**:
```bash
# Check RLS policies
supabase db pull

# Verify JWT is being passed to Supabase client
# Browser DevTools → Network → Supabase requests → auth headers
```

### Q: Edge Functions timing out

**A**:
```bash
# Check Supabase logs for 30-second timeout
# Break large operations into smaller async tasks
# Use pg_cron for background jobs instead
```

---

## Next Steps

1. **Monitor** production for 48 hours
2. **Collect** user feedback
3. **Plan** Phase 2 features
4. **Scale** infrastructure if needed

---

## Related Documentation

- `README.md` — Quick start
- `doc/LOCAL_RUN_GUIDE.md` — Local development
- `doc/ARCHITECT.md` — Architecture overview
- `doc/architecture/15_DEVOPS_INFRASTRUCTURE/README.md` — Infrastructure architecture
- `.github/MODULE_BIBLE.md` — Engineering standards

---

**Built with ❤️ for growing minds.**

