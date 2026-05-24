# 🚀 IMMEDIATE ACTION REQUIRED

## Step 1: Run Backfill Migration (Required Now)

Copy this SQL and run in **Supabase SQL Editor**:

```sql
-- Sprint K1+K2 Cleanup — Backfill NULL values in child_profiles
BEGIN;

UPDATE child_profiles
SET regulation_score = 3
WHERE regulation_score IS NULL;

UPDATE child_profiles
SET session_count = 0
WHERE session_count IS NULL;

COMMIT;
```

**Instructions:**
1. Open Supabase Dashboard → Projects → Your Project
2. Navigate to SQL Editor
3. Create a new query
4. Paste the SQL above
5. Click Execute
6. Verify: "Successfully executed" appears

**File location:** `supabase/migrations/20260522_backfill_child_profiles_nulls.sql`

---

## Step 2: Verify Migration Success

Run this query in Supabase to confirm:

```sql
SELECT 
  COUNT(*) as total_profiles,
  COUNT(CASE WHEN regulation_score IS NULL THEN 1 END) as null_regulation_score,
  COUNT(CASE WHEN session_count IS NULL THEN 1 END) as null_session_count
FROM child_profiles;
```

**Expected result:** Both `null_regulation_score` and `null_session_count` should be **0**

---

## Step 3: F1 Development is Ready

Once migration passes, STEP 0 audit is complete. You can now start building F1 components.

**See STEP_0_AUDIT_REPORT.md for:**
- Complete component status table (✅ missing, ❌ not built, ⏳ TBD)
- Recommended build order
- File locations for each component

---

## 📊 Quick Status

| Item | Status |
|------|--------|
| Backfill migration | ✅ Created |
| Audit report | ✅ Generated |
| Session window | ✅ Exists |
| Realtime (child) | ✅ Exists |
| Demo screens | ❌ Need to build |
| Demo analytics | ❌ Need to build |
| Demo API functions | ❌ Need to build |
| GDPR consent | ⏳ Verify existing |

---

## Next Request

Once migration is successful, you can ask for:

> Build TASK 1 (Demo Email Capture)  
> Build TASK 2 (Device B Recognition)  
> Build TASK 3 (Value Prop Screen)

Or any specific component from the audit report.

