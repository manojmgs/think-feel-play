# Language Preference: Online-First Architecture

## Problem Statement

Previously, language preferences were only saved to localStorage, causing:
1. **Language Loss on Login**: When user selected Hindi, logged in, and FTUEFlow reloaded, it would lose the language preference
2. **Timing Issues**: FTUEFlow tried to read language from LanguageContext before it was updated
3. **No Database Persistence**: Language choices were never persisted to the database

Current logs showed:
```
[FTUEFlow] Syncing saved language preference to FTUE state: en  // ← Wrong! (old value)
[LanguageContext] setLanguage called with: hi                  // ← Happens AFTER
```

## Solution: Online-First with Offline Fallback

### Architecture Pattern

```
┌─────────────────────────────────────────────────────────┐
│                    User Selects Language                │
│                   (e.g., setLanguage('hi'))             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
         ┌───────────────────────┐
         │ LanguageContext.      │
         │ setLanguage('hi')     │
         └────────┬──────────────┘
                  │
        ┌─────────┼─────────┐
        │                   │
        ▼                   ▼
    ┌───────────┐    ┌──────────────────────┐
    │localStorage│   │CloudLanguageService  │
    │(immediate) │   │.setLanguagePreference│
    └───────────┘    └──────┬───────────────┘
                            │
                    ┌───────┴────────┐
                    │                │
           (if auth) │                │ (if !auth)
                    ▼                ▼
            ┌─────────────────┐  ┌──────────────┐
            │ POST /api/user- │  │Queue for     │
            │ preferences... │  │later sync    │
            └────┬────────────┘  └──────────────┘
                 │
         ┌───────┴────────┐
         │                │
    (success)         (failure)
         │                │
         ▼                ▼
    ┌────────┐      ┌──────────────┐
    │ DB ✓   │      │Queue for     │
    └────────┘      │retry on auth │
                    └──────────────┘
```

### Flow: Getting Language Preference

```
FTUEFlow mounts
     │
     ▼
CloudLanguageService.getLanguagePreference(isAuthenticated)
     │
     ├─ (if authenticated)
     │  ├─ Try: GET /api/user-preferences?route=language
     │  │  ├─ Success → Return DB value + cache locally
     │  │  └─ Failure → Fall through
     │  │
     │  └─ Fall back to localStorage cache
     │
     └─ (if not authenticated)
        └─ Return localStorage cache or 'en'
```

## Implementation Files

### 1. **API Endpoint** (`api/user-preferences.ts`)
- GET `/api/user-preferences?route=language` → Fetch user's saved language from DB
- POST `/api/user-preferences?route=language` → Save language to DB (with validation)
- Requires authentication
- Returns: `{ language: 'en' | 'es' | 'fr' | 'ar' | 'hi' | 'de', source: 'database' | 'local', saved?: boolean }`

### 2. **Cloud Language Service** (`services/language/cloudLanguageService.ts`)
Pure utility class (no React). Three main methods:

#### `getLanguagePreference(isAuthenticated: boolean)`
- **Online-first**: Fetches from DB if authenticated
- **Offline-safe**: Falls back to localStorage cache
- **Returns**: Promise<SupportedLanguage>

#### `setLanguagePreference(language: SupportedLanguage, isAuthenticated: boolean)`
- Saves to localStorage immediately (instant UI response)
- Async: Tries to sync to DB if authenticated
- Returns `true` if DB sync successful, `false` if queued for later
- **Note**: Always saves to localStorage as fallback

#### `retrySyncQueue(isAuthenticated: boolean)`
- Retries any pending language syncs when user comes online
- Called:
  - On successful login (via `useLanguageSyncOnAuth` hook)
  - In FTUEFlow after auth is established

#### `queueLanguageSync(language: SupportedLanguage)`
- Internally called if DB sync fails
- Stores pending syncs in `pequemente_language_sync_queue_v1` localStorage

### 3. **Updated LanguageContext** (`contexts/LanguageContext.tsx`)
- `setLanguage()` now calls `CloudLanguageService.setLanguagePreference()`
- Immediate localStorage update for UI responsiveness
- Background async sync to DB (no blocking)
- Uses new `useLanguageSyncOnAuth` hook to trigger retry queue on authentication

### 4. **FTUEFlow Enhancement** (`components/ftue/FTUEFlow.tsx`)
- Imports `CloudLanguageService`
- New effect: Syncs language from cloud on mount/auth
- Explicitly handles authenticated vs unauthenticated flow
- Logs clearly show which source provided the language (DB vs localStorage)

### 5. **Auth Sync Hook** (`hooks/useLanguageSyncOnAuth.ts`)
- Monitors authentication state
- When user logs in, triggers `retrySyncQueue()` to push offline changes to DB
- Ensures pending language syncs complete immediately after auth

### 6. **Database Migration** (`supabase/migrations/2026051903_user_profiles_preferred_language.sql`)
- Adds `preferred_language` column to `user_profiles` table
- Defaults to 'en'
- Indexed for query performance

## Data Flow Examples

### Example 1: Selecting Hindi (Before Auth)
```
User selects "Hindi" in FTUEFlow language selector
     ↓
setLanguage('hi')
     ↓
LanguageContext.setLanguage('hi')
     ├─ state.language = 'hi' ✓ (instant)
     ├─ localStorage['thinkfeel_language'] = 'hi' ✓ (instant)
     └─ CloudLanguageService.setLanguagePreference('hi', false)
        └─ isAuthenticated? No → Queue for later sync
           └─ localStorage['pequemente_language_sync_queue_v1'] = [{language: 'hi', timestamp: ...}]

UI immediately shows Hindi UI (from state.language = 'hi')
```

### Example 2: Login with Queued Language Preference
```
User completes login with email + PIN
     ↓
Auth context updates: isAuthenticated = true
     ↓
useLanguageSyncOnAuth hook fires:
     ├─ CloudLanguageService.retrySyncQueue(true)
     │  └─ Reads queue: [{language: 'hi', timestamp: ...}]
     │  └─ POST /api/user-preferences { language: 'hi' }
     │  └─ Success → DB updated ✓, queue cleared ✓
     │
     └─ FTUEFlow's language sync effect also fires:
        └─ CloudLanguageService.getLanguagePreference(true)
        └─ GET /api/user-preferences → Returns 'hi' from DB
        └─ setState({ language: 'hi' })

UI continues to show Hindi UI (confirmed from DB)
```

### Example 3: Re-Entry on Different Device (Returning Parent)
```
User logs in on new device
     ↓
FTUEFlow mounts with language = ''
     ↓
Language sync effect fires:
     └─ CloudLanguageService.getLanguagePreference(true)
        ├─ GET /api/user-preferences
        └─ Returns 'hi' (from DB where this user previously set it)
        └─ setState({ language: 'hi' }) ✓

User sees Hindi UI on new device (cloud synced)
```

## Logging Trail

Watch the browser console for these patterns:

### Initial Selection
```
[LanguageContext] setLanguage called with: hi
[LanguageContext] Language saved to storage: hi
[CloudLanguageService] Saving language: hi, authenticated: false
[CloudLanguageService] Saved to localStorage: hi
[CloudLanguageService] Network error saving to DB: (offline)
[CloudLanguageService] Queued language sync: hi
```

### After Login
```
[useLanguageSyncOnAuth] User authenticated, retrying language sync queue
[CloudLanguageService] Retrying sync queue: 1 items
[CloudLanguageService] Synced queued item: hi
[FTUEFlow] Syncing language from cloud (authenticated: true)
[CloudLanguageService] Fetched from DB: hi
[CloudLanguageService] Fetched from DB: hi
[FTUEFlow] Setting language from cloud: hi
```

## Error Handling & Resilience

| Scenario | Behavior |
|----------|----------|
| **DB unavailable during selection** | Save to localStorage, queue for sync → No user impact |
| **Network error mid-flow** | Fall back to localStorage → UI works, will sync when online |
| **User clears localStorage** | PIN status & auth state still in DB → Server fallback works |
| **Offline then goes online** | `retrySyncQueue()` retries automatically on next auth |
| **Unsupported language code** | API rejects with 400 → Console warning, no state change |

## Testing Checklist

- [ ] Complete FTUE with English (default) language
- [ ] Complete FTUE with Hindi language, set PIN, complete profile
- [ ] Logout
- [ ] Login again with same email + PIN
  - [ ] Verify: Should skip PIN setup (existing PIN detected)
  - [ ] Verify: FTUE loads in Hindi (not English)
  - [ ] Console shows `[FTUEFlow] Setting language from cloud: hi`
- [ ] Clear browser localStorage
- [ ] Login again
  - [ ] Verify: PIN still recognized (server check)
  - [ ] Verify: Language still Hindi (from DB, not localStorage)
  - [ ] Console shows DB fetch success
- [ ] Offline scenario (dev tools network offline):
  - [ ] Change language to Spanish
  - [ ] Logout
  - [ ] Go online
  - [ ] Login
  - [ ] Verify: Spanish preference synced to DB eventually

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **localStorage + DB dual write** | Instant UI feedback + persistent storage + offline support |
| **Async cloud save** | Non-blocking; language updates immediately for better UX |
| **Queue + retry pattern** | Handles offline users gracefully; syncs when reconnected |
| **Cloud-first on read** | Users on multiple devices see synced preference |
| **Authenticated checks** | Prevents waste of API calls; graceful degradation for anon users |
| **"Online-first" not "Offline-first"** | App is primarily online; DB is source of truth |

## Migration Path

1. Deploy migration `2026051903_user_profiles_preferred_language.sql`
2. Deploy updated API endpoint `api/user-preferences.ts`
3. Deploy CloudLanguageService and updated LanguageContext
4. Deploy FTUEFlow + useLanguageSyncOnAuth hook
5. Clear any stale language caches in production if needed
6. Monitor logs for sync success/failure patterns

## Future Enhancements

- [ ] Sync language preference at app startup via middleware
- [ ] Persist language in Supabase auth metadata (for pre-auth users)
- [ ] Add telemetry for language selection → help identify underserved languages
- [ ] Support per-child language preferences (currently per-parent only)
- [ ] Regional variants (e.g., `es-MX`, `pt-BR`) with fallback chain

