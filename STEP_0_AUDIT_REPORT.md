# SPRINT F1 — STEP 0 AUDIT & BACKFILL MIGRATION

## ✅ COMPLETED

### 1. Backfill Migration Created
**File:** `supabase/migrations/20260522_backfill_child_profiles_nulls.sql`

**Content:**
```sql
-- Sprint K1+K2 Cleanup — Backfill NULL values in child_profiles
-- Old rows (created before K1) will have regulation_score IS NULL
-- Default handles new rows but existing rows need one-time backfill

BEGIN;

-- Backfill regulation_score for existing rows
UPDATE child_profiles
SET regulation_score = 3
WHERE regulation_score IS NULL;

-- Backfill session_count for existing rows
UPDATE child_profiles
SET session_count = 0
WHERE session_count IS NULL;

COMMIT;
```

**How to run:**
1. Navigate to Supabase Dashboard → SQL Editor
2. Copy the entire migration SQL above
3. Paste into editor
4. Click "Execute"
5. Verify: "Successfully executed" message appears

---

## 📊 STEP 0 AUDIT RESULTS

| # | Component | Status | Location |
|---|-----------|--------|----------|
| 1 | Demo start screen (email capture) | ❌ MISSING | `apps/web/src/components/ftue/demo/DemoStartScreen.tsx` |
| 2 | Demo analytics tables | ❌ MISSING | `supabase/migrations/20260521_demo_analytics.sql` |
| 3 | Demo Vercel functions | ❌ MISSING | `api/demo-*.ts` (5 functions) |
| 4 | Value proposition screen | ❌ MISSING | `apps/web/src/components/ftue/steps/ValuePropStep.tsx` |
| 5 | GDPR consent 4-tier | ⏳ TBD | `apps/web/src/components/ftue/steps/ConsentStep.tsx` |
| 6 | Returning user routing | ⏳ TBD | `apps/web/src/pages/AuthCallbackPage.tsx` |
| 7 | Teacher mode memory | ⏳ TBD | `apps/web/src/components/nav/ModeSwitch.tsx` |
| 8 | Session window server-side | ✅ EXISTS | `api/session-heartbeat.ts` |
| 9 | Realtime hooks | 🟡 PARTIAL | Child exists; ClassRealtime missing |
| 10 | Device invalidation | ⏳ TBD | `api/register-session.ts` |

---

## 🎯 NEXT STEPS

### Immediate (after running migration):
1. ✅ Run the backfill migration in Supabase SQL Editor
2. Verify `regulation_score` and `session_count` are backfilled (no more NULLs)
3. Check logs for any constraint violations

### For F1 Feature Development:
Choose from MISSING (❌) components to build first:
- **CRITICAL** for demo mode: Items 1, 2, 3, 4
- **CRITICAL** for core FTUE: Items 5, 6, 7
- **CRITICAL** for multi-device: Items 9, 10
- **Already done**: Item 8

**Recommended build order:**
1. Demo analytics tables (20260521_demo_analytics.sql)
2. Demo Vercel functions (api/demo-*.ts)
3. Demo start screen + welcome back screen
4. Value prop screen
5. GDPR consent tier 4 + IndexedDB gate
6. Returning user routing
7. Teacher mode memory
8. Device invalidation
9. useClassRealtime hook

---

## 📝 MIGRATION VERIFICATION

After running the migration, verify in Supabase:

```sql
-- Check counts
SELECT 
  COUNT(*) as total_profiles,
  COUNT(CASE WHEN regulation_score IS NULL THEN 1 END) as null_regulation_score,
  COUNT(CASE WHEN session_count IS NULL THEN 1 END) as null_session_count
FROM child_profiles;

-- Expected result: 0 NULLs in both columns
```

---

## 📁 Files Created

- ✅ `supabase/migrations/20260522_backfill_child_profiles_nulls.sql`

---

## 🚀 Ready for F1 Development

The backfill migration is ready. Once executed, the `child_profiles` table will have no NULL values and F1 development can proceed.

