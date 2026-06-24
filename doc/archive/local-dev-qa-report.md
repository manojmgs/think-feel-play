# Local Dev QA Report

Date: 2026-06-01

## Scope

- Validate local frontend startup
- Validate browser auth/admin route behavior
- Validate build and targeted admin/auth tests
- Diagnose Vercel local runtime behavior

## Root Causes Confirmed

1. `apps/web` was not explicitly loading repo-root `.env*` files, even though the canonical env files live at the monorepo root.
2. Browser Supabase config used dynamic `import.meta.env[name]` access, which prevents Vite from inlining custom `VITE_*` variables.
3. `/school`, `/org-admin`, and `/system-admin` had no route-level role guard, so anonymous users could render privileged admin shells.
4. `vercel dev` is not stable in this Windows environment:
  - direct TLS to Vercel fails with a self-signed certificate chain error
  - local linked Vercel metadata at `.vercel/project.json` reports `framework: "h3"` and `rootDirectory: null`, which does not match this monorepo's actual Vite frontend location at `apps/web`
  - with TLS verification disabled, local requests still stall and Vercel reports `NO_RESPONSE_FROM_FUNCTION` and `No entrypoint found`

## Fixes Applied

- `apps/web/vite.config.ts`
  - set `envDir` to repo root
- `apps/web/src/lib/supabase.ts`
  - switched browser env reads to static `import.meta.env.VITE_*` access
- `apps/web/src/components/auth/RequireRoleRoute.tsx`
  - added a reusable role guard for route-level protection
- `apps/web/src/App.tsx`
  - protected `/school`, `/org-admin`, and `/system-admin`
- `apps/web/src/components/auth/__tests__/RequireRoleRoute.test.tsx`
  - added regression coverage for protected route behavior

## Validation Summary

- `npm --prefix apps/web run dev`
  - PASS
  - Vite served the app at `http://localhost:8080`
- Browser smoke at `/`
  - PASS
  - landing/profile creation UI rendered correctly
- Browser smoke at `/school`, `/org-admin`, `/system-admin` as anonymous
  - PASS after fix
  - all redirected to `/login`
- `npm run build`
  - PASS
- `npm run test -- src/components/auth/__tests__/RequireRoleRoute.test.tsx`
  - PASS (5/5)
- `npm run test -- src/__tests__/auth/authScenarios.test.ts src/__tests__/sprint7.orgAdmin.integration.test.ts src/__tests__/sprint8.systemAdmin.test.ts src/__tests__/sprint8.systemAdmin.integration.test.ts`
  - PASS (108 tests passed, 24 todo)
- `npm run lint`
  - FAIL due pre-existing repo-wide lint errors outside the touched files
- `npm run test`
  - FAIL due pre-existing suite failures outside the touched files
- `vercel dev --listen 3000`
  - FAIL due local TLS trust chain
- `NODE_TLS_REJECT_UNAUTHORIZED=0; vercel dev --listen 3000`
  - FAIL function/runtime path remains unstable (`NO_RESPONSE_FROM_FUNCTION`, `No entrypoint found`)

## Recommended Local Workflow

1. Frontend: `npm --prefix apps/web run dev`
2. Build check: `npm run build`
3. Auth/admin regression check:
   - `npm --prefix apps/web run test -- src/components/auth/__tests__/RequireRoleRoute.test.tsx`
   - `npm --prefix apps/web run test -- src/__tests__/auth/authScenarios.test.ts src/__tests__/sprint7.orgAdmin.integration.test.ts src/__tests__/sprint8.systemAdmin.test.ts src/__tests__/sprint8.systemAdmin.integration.test.ts`

## Vercel Local Workflow Status

- Not currently recommended as the primary local path in this environment.
- Before using it, the machine TLS trust chain must be fixed.
- Even after bypassing TLS verification, the current local Vercel runtime remains unstable for this repo.
- The local Vercel project linkage should be corrected first so the linked project uses the right framework and root directory for `apps/web`.

## Remaining Risks

- Legacy `/admin` route is still publicly reachable and appears to have an older, broader access model. It was not changed here because the intended allowed-role contract is unclear.
- Full lint and full Vitest are not green; the failures are pre-existing and mostly outside the touched slice.
- Playwright E2E was not executed because `e2e/global-setup.ts` requires `E2E_AUTH_TOKEN`, which was not available in this session.