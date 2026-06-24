**Vercel Deployment & E2E Runbook**

- **Purpose:** Deploy `apps/web` to Vercel and provide reusable local/CI commands for E2E testing.

- **Build settings (Vercel project):**
  - **Framework Preset:** Other (Vite static)
  - **Root Directory:** `apps/web`
  - **Build Command:** `pnpm --filter apps/web -- recursive run build` or from repo root `pnpm --filter apps/web run build`
  - **Output Directory:** `apps/web/dist`

- **Required Environment Variables (set in Vercel project Settings 3 Environment Variables):**
  - `VITE_SUPABASE_URL` = your Supabase URL
  - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
  - (Optional) `PLAYWRIGHT_BASE_URL` = URL of deployed site for CI playback

- **Manual deploy via Vercel CLI (recommended for first-time):**
  1. Install CLI: `npm i -g vercel` or `pnpm add -g vercel`
  2. From repo root run:
```
cd apps/web
vercel --prod
```
  - Follow prompts; set Project Root to `apps/web` when asked.

- **Local E2E run (how tests were run locally):**
  1. Start the built SPA server used by Playwright:
```
npm run serve:e2e
# serves built SPA on http://127.0.0.1:8081 by default
```
  2. Run the hardened FTUE Playwright spec (example):
```
# from repo root (PowerShell example)
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:8081'
npx playwright test e2e/ftue-hardened.spec.ts --project=chromium --workers=1
```
  - Or run the whole suite: `npx playwright test`

- **Playwright in CI (recommended patterns):**
  - Option A: Point Playwright at the deployed Vercel URL
    - Set `PLAYWRIGHT_BASE_URL` to `https://<your-project>.vercel.app` in CI env and run `npx playwright test`.
  - Option B: Let Playwright spawn the web server (default playwright.config.ts webServer)
    - Ensure CI has `pnpm install` and the build step completes. The config will run `npm run serve:e2e` unless `PLAYWRIGHT_BASE_URL` is set.

- **Gotchas & Notes (important):**
  - Preserve the dev cache-reset flag in test seeds: `sessionStorage['pequemente-dev-cache-reset-done']='1'` when running on `localhost` to avoid index.html's dev cache-reset reload loop.
  - IndexedDB DB version must be consistent across stores: the repo uses `pequemente_offline` DB version `3`, with a single shared schema in `apps/web/src/services/storage/offlineDb.ts` (`openOfflineDb`). Every opener MUST go through it so all object stores (`kv`, `profiles`, `pending_actions`) are created together. Bump the version there when the schema changes.
  - For tests that hit the auth callback, seed the real Supabase auth storage key pattern `sb-<project-ref>-auth-token` (the app looks for this key when bootstrapping session). Playwright seed helpers in `e2e` already handle this.
  - If Playwright tests hang on auth, consider adding a small `navigator.locks` shim in test init (the repo's tests add this when needed).

- **Troubleshooting:**
  - If Playwright webserver fails to find `apps/web/dist/index.html`, run a local build first: `pnpm --filter apps/web run build`.
  - To run a single test with logs: `npx playwright test e2e/ftue-hardened.spec.ts -g "parent consent" --debug`.

- **Where to edit tests & seeds:**
  - Playwright spec: `e2e/ftue-hardened.spec.ts`
  - Global setup: `e2e/global-setup.ts`

If you want, I can also add a GitHub Actions workflow that deploys `apps/web` to Vercel and runs Playwright against the deployed preview.
