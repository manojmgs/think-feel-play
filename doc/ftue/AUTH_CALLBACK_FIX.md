# Auth Callback and `user_profiles` Fix

## What was broken

1. Google and magic-link sign-in redirected to `/auth/callback`, but the React router did not define that route.
2. Post-login profile reads and cloud sync writes depended on `user_profiles`, but local environments could fail when:
   - `auth_user_id` was not uniquely indexed
   - `progress` / `player_profile` columns were missing
   - old recursive RLS policies still existed in Supabase
3. Restrictive browsers could block `localStorage`, so auth/session helpers needed to keep working with in-memory fallback.

## What changed

### Web app

- Added `apps/web/src/pages/AuthCallbackPage.tsx`
- Added `apps/web/src/pages/LoginPage.tsx`
- Added centralized route helpers in `apps/web/src/constants/authRoutes.ts`
- Updated Google/email callback URLs to use one shared constant
- Preserved the current route before OAuth redirects and restored it after callback
- Switched auth/profile verification helpers to safe storage adapters where possible
- Made `user_profiles` and cloud sync fail open for the current session when Supabase schema/RLS is not ready yet
- Added returning-user landing logic so successful sign-in does not bounce existing users back into `/ftue`
- Detect duplicate email sign-up attempts and hand them straight back to the sign-in screen with the email preserved
- Mark real FTUE completion as a returning authenticated session so parent dashboard → home navigation does not regress back into `/ftue`
- Stop auto-creating a default child for parent FTUE; parents now land in the parent dashboard and add the first child explicitly after PIN setup
- Auto-select the first available child profile when storage contains child profiles but no current profile id was resolved yet

### Supabase

Added migration:

- `supabase/migrations/20260518_user_profiles_auth_callback_fix.sql`

It:

- adds `progress` and `player_profile` if missing
- adds a unique index on `user_profiles(auth_user_id)`
- drops all existing `user_profiles` policies
- recreates a simple non-recursive own-row policy set

## Why this fixes the observed errors

### `/auth/callback` 404

The callback route now exists, so Google/email redirect flows land on a real page that waits for Supabase to finish restoring the session and then routes back into the app.

### `user_profiles` recursion / 400 / 500 noise

The client now degrades safely when the backend schema or policy is temporarily broken, and the migration supplies the missing database prerequisites so the permanent fix can be applied server-side.

### Successful login returning to `/ftue`

The app now separates **new account onboarding** from **returning account sign-in**:

- **New auth account** → route to `/ftue`
- **Returning parent** → route to `/parent` unless a specific deep link should be restored
- **Returning teacher** → route to `/teacher`
- **Returning school/org/system admin** → route to their workspace route
- **Returning user coming from a deep link** (for example `/billing`) → return to that route

This is enforced in three places:

1. login page handling
2. OAuth callback handling
3. FTUE/index guards, using a returning-user marker that survives reloads until logout

### Retry sign-up with an already registered email

Supabase can return a duplicate-signup response without a normal hard error. The client now normalizes that response into an explicit `email-already-in-use` path, then:

- switches the modal to **Sign In**
- keeps the typed email intact
- clears password/PIN confirmation fields

This removes the dead-end where a family kept pressing **Create Account** even though the email already belonged to an existing account.

### Parent dashboard showing a fake default child

The previous parent fallback UI could display the parent name with a default age of 6 when no actual child profile existed yet. That made the app look as if a child had already been created.

The parent flow now behaves like this instead:

- parent completes FTUE and sets a PIN
- parent lands on the parent dashboard
- if no child profiles exist, the dashboard shows an explicit **Add your first child** empty state
- the first child is created only when the parent chooses to add one

### Tracking prevention / blocked storage

The login flow no longer depends on raw `localStorage` everywhere. When the browser blocks storage, the app falls back more safely and avoids losing the auth flow.

## Rollout steps

1. Apply the Supabase migration.
2. Restart the dev server.
3. Sign in with Google.
4. Verify the app lands back on the previous page or `/`.
5. Verify logout returns the user to the anonymous session without `user_profiles` errors.

