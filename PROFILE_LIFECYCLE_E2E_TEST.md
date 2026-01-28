# Profile Lifecycle E2E Test Implementation

## Overview

This document describes the real-data E2E test implementation for validating profile lifecycle, gameplay, and Parent Dashboard synchronization with Firebase + MariaDB backend.

## Files Created/Modified

### New Files

1. **`backend/scripts/createTestUser.ts`**
   - Creates dedicated Firebase test user for E2E testing
   - User: `test-parent@pequemente.test` with password `TestPass123!`
   - Custom claims: `{ role: 'parentAdmin', isTestUser: true }`
   - Commands:
     - `npm run seed:test-user` - Create/update test user
     - `npm run seed:test-user:delete` - Delete all test users
     - `npm run seed:test-user:info` - Show test user info

2. **`src/services/FirebaseLogger.ts`**
   - Production-safe logging service with on/off toggle
   - Levels: `error`, `warn`, `info`, `debug`, `off`
   - Only logs to Firestore when `featureFlags.firebaseLogging = true`
   - Essential events (profile/game lifecycle) logged when enabled
   - Verbose events (UI clicks) require `featureFlags.analyticsVerbose = true`

3. **`e2e/profile-lifecycle-sync.spec.ts`**
   - Comprehensive E2E test for profile lifecycle
   - Creates 2 test profiles (TEST_Child1, TEST_Child2)
   - Plays games across events (Think & Feel, Logic Detectives)
   - Verifies Parent Dashboard sync and data display
   - Takes screenshots before profile deletion for manual verification
   - Cleans up TEST_* profiles after test

### Modified Files

1. **`src/config/featureFlags.ts`**
   - Added `firebaseLogging: false` - Master switch for Firestore logging
   - Added `analyticsVerbose: false` - Controls verbose event logging

2. **`src/services/AnalyticsService.ts`**
   - Added feature flag checks for cost-aware Firestore logging
   - Essential events (GAME_START, PROFILE_CREATED, etc.) logged when enabled
   - Non-essential events require verbose mode

3. **`backend/package.json`**
   - Added npm scripts for test user management

4. **`.env.example`**
   - Added `VITE_FIREBASE_LOGGING_LEVEL=off`
   - Added `VITE_ANALYTICS_SAMPLE_RATE=100`
   - Added `VITE_E2E_TEST_USER_EMAIL=test-parent@pequemente.test`

5. **`backend/.env.example`**
   - Added `E2E_TEST_USER_EMAIL` and `E2E_TEST_USER_PASSWORD`

## Running the E2E Test

### Prerequisites

1. **Start Docker services:**
   ```bash
   docker-compose up -d mariadb backend firebase
   ```

2. **Create test user:**
   ```bash
   cd backend
   npm run seed:test-user
   ```

3. **Start frontend:**
   ```bash
   npm run dev
   ```

### Run the Test

```bash
# Run with visible browser
npx playwright test e2e/profile-lifecycle-sync.spec.ts --headed

# Run headless (CI mode)
npx playwright test e2e/profile-lifecycle-sync.spec.ts
```

### Screenshots

Screenshots are saved to `./screenshots/profile-lifecycle/`:
- `01_after_setup.png` - Initial state after FTUE bypass
- `02_profile1_created.png` - TEST_Child1 profile created
- `03_child1_game_start.png` - Game selection screen
- `04_child1_thinkfeel_complete.png` - After completing game
- `05_profile2_created.png` - TEST_Child2 profile created
- `06_child2_logic_start.png` - Logic game start
- `07_child2_logic_complete.png` - After completing logic game
- `08_parent_dashboard_initial.png` - Parent Dashboard before sync
- `09_parent_dashboard_synced.png` - After clicking Sync Profiles
- `10_parent_dashboard_scrolled.png` - Scrolled dashboard
- `11_before_delete_child2_overview.png` - **Full view before deletion**
- `12_before_delete_child2_top.png` - **Top section before deletion**
- `13_before_delete_child2_skills.png` - **Skills section before deletion**
- `14_before_delete_child2_activity.png` - **Activity section before deletion**
- `15_delete_confirmation_dialog.png` - Delete confirmation dialog
- `16_after_delete.png` - After profile deletion
- `17_after_delete_synced.png` - After sync post-deletion
- `18_final_dashboard_state.png` - Final dashboard state
- `19_final_skills_section.png` - Final skills view
- `20_final_activity_section.png` - Final activity view

## Cost Management (Firebase Logging)

By default, Firebase logging is **OFF** in production:

```typescript
// src/config/featureFlags.ts
export const featureFlags = {
  firebaseLogging: false,      // Master switch - OFF by default
  analyticsVerbose: false,     // Verbose logging - OFF by default
};
```

To enable logging in development:

```env
# .env.local
VITE_FIREBASE_LOGGING_LEVEL=debug
```

Then update feature flags:
```typescript
firebaseLogging: true,
analyticsVerbose: true,  // Optional: for UI click events
```

### Essential Events (Always logged when enabled)
- `PROFILE_CREATED`, `PROFILE_DELETED`, `PROFILE_SYNCED`
- `GAME_START`, `GAME_COMPLETE`
- `LOGIN_SUCCESS`, `LOGIN_FAILED`, `LOGOUT`
- `PAYMENT_SUCCESS`, `PAYMENT_FAILED`
- `ERROR`, `AUTH_ERROR`

### Verbose Events (Require analyticsVerbose)
- Page views
- UI interactions
- Debug messages

## Test User Cleanup

Test users are identified by `isTestUser: true` custom claim.

To cleanup all test users:
```bash
cd backend
npm run seed:test-user:delete
```

The E2E test also auto-cleans TEST_* prefixed profiles in `test.afterAll`.
