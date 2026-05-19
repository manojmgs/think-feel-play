# Language Preference: Deploy & Test Guide

## What Was Changed

### Problem
- **Hindi preference lost after login** - User selects Hindi, logs in, FTUE reloads in English
- **No database persistence** - Language preferences saved to localStorage only
- **Timing issues** - FTUEFlow tried to sync language before LanguageContext updated

### Solution Deployed
**"Online-first with offline fallback" architecture:**
1. Save language to database (via new API endpoint) when user selects it
2. Falls back to localStorage if DB unavailable
3. FTUEFlow fetches from DB first (with localStorage fallback)
4. Pending syncs retry when user authenticates

### Files Created/Modified

#### New Files
| File | Purpose |
|------|---------|
| `api/user-preferences.ts` | API endpoints for language GET/POST |
| `apps/web/src/services/language/cloudLanguageService.ts` | Online-first language persistence logic |
| `apps/web/src/hooks/useLanguageSyncOnAuth.ts` | Hook to retry syncs on auth |
| `supabase/migrations/2026051903_user_profiles_preferred_language.sql` | DB migration: add `preferred_language` column |
| `doc/LANGUAGE_PREFERENCE_ONLINE_FIRST.md` | Complete architecture documentation |

#### Modified Files
| File | Changes |
|------|---------|
| `apps/web/src/contexts/LanguageContext.tsx` | Now syncs to DB via CloudLanguageService + uses sync-on-auth hook |
| `apps/web/src/components/ftue/FTUEFlow.tsx` | New cloud-first language sync effect instead of stale context read |

---

## Deployment Steps

### Step 1: Apply Database Migration

**Option A: If using Supabase CLI** (locally)
```bash
cd supabase
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

**Option B: If using hosted Supabase** (web console)
1. Go to `https://app.supabase.com/project/YOUR_PROJECT/sql`
2. Create new query
3. Copy the SQL from `supabase/migrations/2026051903_user_profiles_preferred_language.sql`
4. Execute

**Option C: If deployed via CI/CD**
- Your deployment pipeline automatically picks up migrations from `supabase/migrations/`
- Confirm: Check Supabase dashboard > Migrations tab shows `2026051903_user_profiles_preferred_language` as applied

### Step 2: Deploy Code

```bash
# Build and test locally
npm run build

# Check for TypeScript errors
npm run type-check

# Commit changes
git add -A
git commit -m "feat(language): implement online-first language synchronization

- Add CloudLanguageService for DB + localStorage sync
- Add user-preferences API endpoint (GET/POST language)
- Update LanguageContext to sync to DB
- Update FTUEFlow to fetch language from DB with fallback
- Add useLanguageSyncOnAuth hook for retry on auth
- Add DB migration: user_profiles.preferred_language column"

# Push to repo
git push origin main
```

### Step 3: Verify Deployment

Check logs in Supabase dashboard:
- [ ] `2026051903_user_profiles_preferred_language` migration shows "success"
- [ ] No errors in migration history

Check CloudFlare/Vercel deployment:
- [ ] Build succeeds
- [ ] API endpoints accessible: `https://your-domain.com/api/user-preferences`

---

## Testing Guide

### Test Scenario 1: New User, First FTUE (Baseline)

```
1. Go to app → Fresh FTUE
2. Select language: Hindi
3. Complete FTUE (set PIN, profile, etc.)
4. Logout
5. Login with same email + PIN again
   
Expected:
✓ FTUE skips "Set Parent PIN" screen (PIN detected from DB)
✓ FTUE loads in Hindi (language from DB)
✓ Console shows: [FTUEFlow] Setting language from cloud: hi
```

**Console Log Reference:**
```
[FTUEFlow] Syncing language from cloud (authenticated: true)
[CloudLanguageService] Fetched from DB: hi
[FTUEFlow] Setting language from cloud: hi
```

### Test Scenario 2: Offline Then Online

```
1. Go to app → Language selector
2. Open Dev Tools → Network tab → "Offline"
3. Select language: Spanish
4. Complete FTUE (email, PIN, profile)
5. Logout
6. Go back online
7. Login again

Expected:
✓ Language saves to localStorage immediately (offline)
✓ After login, language syncs to DB in background
✓ Console shows sync queue retry:
  [CloudLanguageService] Retrying sync queue: 1 items
  [CloudLanguageService] Synced queued item: es
```

### Test Scenario 3: Clear localStorage (Privacy/Cache)

```
1. Complete FTUE with Hindi language and PIN
2. Dev Tools → Application → Clear localStorage
3. Logout
4. Login again

Expected:
✓ PIN still recognized from server check (see console: "PIN found on server")
✓ Language still Hindi from DB (not reset to English)
✓ Console shows DB fetch (localStorage cache empty):
  [CloudLanguageService] Fetched from DB: hi
```

### Test Scenario 4: Multi-Device Sync

```
Device A:
1. Complete FTUE with Spanish language
2. Logout

Device B:
1. Login with same account
2. Refresh FTUE page (if in middle of flow)
   
Expected:
✓ Device B loads Spanish language (from DB)
```

### Test Scenario 5: Unsupported Language Code (Error Path)

```
1. Open browser DevTools console
2. Run: CloudLanguageService.setLanguagePreference('zz', true)

Expected:
✓ API returns 400 error
✓ Console shows: Error setting language: Unsupported language...
✓ No state change (language stays as-is)
```

---

## Monitoring & Logging

### Key Console Logs to Watch

#### On Language Selection:
```
[LanguageContext] setLanguage called with: hi
[LanguageContext] Language saved to storage: hi
[CloudLanguageService] Saving language: hi, authenticated: false
[CloudLanguageService] Saved to localStorage: hi
[CloudLanguageService] Queued language sync: hi  // ← if offline
```

#### On FTUEFlow Mount:
```
[FTUEFlow] Syncing language from cloud (authenticated: false)
[CloudLanguageService] Using cached language: en  // ← localStorage fallback
```

#### After Login:
```
[useLanguageSyncOnAuth] User authenticated, retrying language sync queue
[CloudLanguageService] Retrying sync queue: 1 items
[FTUEFlow] Syncing language from cloud (authenticated: true)
[CloudLanguageService] Fetched from DB: hi
[FTUEFlow] Setting language from cloud: hi
```

### Health Check

Monitor these metrics in your analytics:
- [ ] `CloudLanguageService.retrySyncQueue` success rate (should be >95% for online users)
- [ ] `GET /api/user-preferences` response time (should be <200ms)
- [ ] `POST /api/user-preferences` success rate after login (should be >99%)
- [ ] Users with language preference sync queue > 0 items (should trend to 0)

---

## Troubleshooting

| Issue | Debug Steps | Fix |
|-------|------------|-----|
| **Language reverts to English after login** | 1. Open DevTools → Console<br>2. Check for `[FTUEFlow] Setting language from cloud`<br>3. Check `[CloudLanguageService] Fetched from DB` | 1. Verify DB migration applied<br>2. Check API responds with `language: hi`<br>3. Clear localStorage + retry |
| **PIN setup appears again** | 1. Check `[FTUEFlow] PIN found on server`<br>2. Verify `/api/parent-pin?route=status` returns `isPinSet: true` | 1. Verify PIN store in DB<br>2. Check auth context (user.id present?) |
| **Sync queue grows (not retrying)** | 1. Check `useLanguageSyncOnAuth` fires on login<br>2. Watch `[CloudLanguageService] Retrying sync queue` log | 1. Verify LanguageProvider wraps app<br>2. Check auth state change detected<br>3. Check API `/api/user-preferences` is reachable |
| **"Unsupported language" error on selection** | 1. Check console: "Unsupported language: XX"<br>2. Look at POST body: `{ language: 'XX' }` | 1. Language code must be: en, es, fr, ar, hi, de<br>2. Check language registry in `contexts/i18n.ts` |

---

## Rollback Plan

If issues arise:

### Quick Rollback (Keep DB state)
```bash
# Revert code changes only
git revert HEAD  # Reverts language context + FTUE changes
npm run build && npm run deploy

# Language preferences remain in DB (no data loss)
# New users will fall back to localStorage only
# Will work fine, just no cloud sync until fix deployed
```

### Full Rollback (Remove DB column)
```sql
-- Only if needed - removes language preference column
ALTER TABLE public.user_profiles DROP COLUMN IF EXISTS preferred_language;
DROP INDEX IF EXISTS idx_user_profiles_preferred_language;
```

---

## Success Criteria

- [ ] Build passes (no TypeScript errors)
- [ ] New user can select Hindi → logs in → sees Hindi UI
- [ ] Returning user (cleared localStorage) → logs in → sees saved language
- [ ] Offline → select language → go online → syncs to DB
- [ ] PIN detection works (existing parent skips PIN setup)
- [ ] No regression: app still works with localStorage only if DB unavailable
- [ ] Logs show correct sync patterns (see "Key Console Logs" section)

---

## Support

If users report language issues:

1. **Ask**: Did you select a language before logging in? Which language?
2. **Check Console**: Paste their console logs (right-click page → Inspect → Console →look for `[CloudLanguageService]`, `[FTUEFlow]`, `[LanguageContext]`)
3. **Verify DB**:
   ```sql
   SELECT id, preferred_language FROM user_profiles WHERE auth_user_id = 'USER_ID' LIMIT 1;
   ```
4. **Check Sync Queue**:
   ```sql
   -- In user's browser: Open DevTools console
   localStorage.getItem('pequemente_language_sync_queue_v1')
   ```

---

## Timeline

- **Deploy Migration**: ~1 min (apply SQL)
- **Deploy Code**: ~5 min (build + push)
- **Warm-up**: ~2 min (API caches warm up)
- **Testing**: 10-15 min (run test scenarios)
- **Total**: ~20-25 min

