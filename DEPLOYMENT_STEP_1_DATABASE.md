# 🚀 DEPLOYMENT GUIDE: Database Migration

## ✅ Step 1: Deploy Database Migration

You have TWO options:

---

## Option A: Supabase Web Dashboard (Easiest - 2 minutes)

### Step 1: Get Your SQL
The migration SQL is already created at:
```
supabase/migrations/2026051904_ftue_universal_schema.sql
```

### Step 2: Open Supabase Dashboard
```
https://app.supabase.com/project/YOUR_PROJECT_ID/sql
```

### Step 3: Create New Query
1. Click "**New Query**" button (top right)
2. Copy the SQL from `supabase/migrations/2026051904_ftue_universal_schema.sql`
3. Paste into editor
4. Click "**Execute**" button

### Step 4: Verify Success
You should see:
```
✅ CREATE TABLE ftue_state - success
✅ CREATE TABLE consent_records - success
✅ CREATE TABLE ftue_sync_queue - success
✅ CREATE POLICY - success (multiple)
✅ CREATE INDEX - success (multiple)
```

Then check in Supabase dashboard:
```
Tables → Should see:
  ✅ ftue_state
  ✅ consent_records
  ✅ ftue_sync_queue
```

---

## Option B: Supabase CLI (YOUR SETUP - ✅ WORKING)

### Step 1: CLI is Already Setup ✅
You've verified Supabase CLI works!

### Step 2: Deploy All Pending Migrations
```bash
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npx supabase db push --include-all
# When prompted: y (yes)
```

**Result:** ✅ Both migrations deployed
```
Applying migration 2026051903_user_profiles_preferred_language.sql...
Applying migration 2026051904_ftue_universal_schema.sql...
Finished supabase db push.
```

### Step 3: Verify in Supabase Dashboard
```
https://app.supabase.com/project/YOUR_PROJECT/explorer
# Check Tables:
  ✅ user_profiles (with preferred_language column)
  ✅ ftue_state (universal FTUE for all personas)
  ✅ consent_records (unified consent tracking)
  ✅ ftue_sync_queue (offline retry queue)
```

---

## ❓ How to Get YOUR_PROJECT_REF

1. Go to: `https://app.supabase.com/projects`
2. Click your project
3. Go to: **Settings → General**
4. Find: **Reference ID** (looks like `abcdefghijklmnop`)
5. Use that as YOUR_PROJECT_REF

---

## ✅ After Deployment: Verify in Dashboard

1. Open: https://app.supabase.com/project/YOUR_PROJECT/explorer
2. Check **Tables** section:
   - [ ] `ftue_state` (should have columns: auth_user_id, role, language, parent_email, kid_name, teacher_name, etc.)
   - [ ] `consent_records` (should have columns: auth_user_id, consent_type, accepted, etc.)
   - [ ] `ftue_sync_queue` (should have columns: auth_user_id, operation_type, payload, retry_count, etc.)

If all 3 tables exist → **Migration successful! ✅**

---

## 🆘 If Something Goes Wrong

### Error: "Function already exists"
**Solution:** The migration might have run twice. Safe to ignore if all tables exist.

### Error: "Permission denied"
**Solution:** Check your Supabase authentication token. Re-run `supabase link`.

### Error: Table not created
**Solution:** Check the SQL in Supabase editor. Copy the full migration SQL again and execute.

---

## 📝 SQL Preview (What's Being Deployed)

```sql
-- Creates ftue_state table (unified FTUE for all personas)
CREATE TABLE ftue_state (
  id UUID PRIMARY KEY,
  auth_user_id UUID REFERENCES auth.users(id),
  role VARCHAR(20), -- 'parent', 'kid', 'teacher'
  language VARCHAR(10),
  parent_email VARCHAR(255),
  parent_name VARCHAR(255),
  kid_name VARCHAR(255),
  kid_age INT,
  teacher_name VARCHAR(255),
  teacher_email VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Creates consent_records table (unified consent)
CREATE TABLE consent_records (
  id UUID PRIMARY KEY,
  auth_user_id UUID REFERENCES auth.users(id),
  consent_type VARCHAR(50),
  accepted BOOLEAN,
  accepted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Creates ftue_sync_queue table (offline retries)
CREATE TABLE ftue_sync_queue (
  id UUID PRIMARY KEY,
  auth_user_id UUID,
  payload JSONB,
  retry_count INT DEFAULT 0,
  next_retry_at TIMESTAMP
);

-- Plus RLS policies + indexes for security & performance
```

---

## ✨ That's It!

After migration is deployed, move to **Step 2: Create API Endpoints**

Check: `FTUE_CLOUD_FIRST_IMPLEMENTATION_ROADMAP.md` section "Phase 1.2"

