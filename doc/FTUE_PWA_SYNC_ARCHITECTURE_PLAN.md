# FTUE, PWA, and Multi-Device Sync Architecture Plan

Status: decision locked, implementation pending
Date: 2026-06-23

## Implementation Tracker

Last updated: 2026-06-23

### Completed

- Phase 1 cache safety slice:
  - FTUE edge APIs now return `Cache-Control: no-store, private` plus `Pragma: no-cache` and `Expires: 0`.
  - Service worker no longer caches navigations, `/api/*`, FTUE/auth/parent/admin paths, `/index.html`, `/sw.js`, `/manifest.json`, or `/app-version.json`.
  - Vercel now publishes explicit no-store headers for protected documents and immutable cache headers for `/assets/*`.
  - Build now generates `apps/web/public/app-version.json` through `scripts/generate-app-version.mjs`.
- Authenticated bootstrap no longer falls back to local FTUE completion markers when the cloud FTUE check fails or times out.
- Parent FTUE completion now rejects `childProfile: null` on the server until DB-backed skip-child support exists.
- Review remediation slice:
  - Authenticated FTUE/runtime fallback now uses the live `useFtueCompletion` path and only allows offline post-FTUE runtime when the browser is offline, the FTUE completion marker exists, and a trusted mirrored child profile already exists locally.
  - Service worker now restores network-first navigation with offline fallback for post-FTUE routes while keeping FTUE/auth/parent/admin navigations network-only.
  - Service worker now caches `/embedded-games/*` as runtime media alongside hashed assets.
- Phase 2 parent skip-child slice:
  - Added `first_child_deferred_at` to `ftue_state` through a Supabase migration.
  - Added an authenticated `/api/ftue-parent` skip-child action that persists the deferral only after parent consent and PIN facts exist.
  - Parent effective step and frontend FTUE status now treat `child exists OR first_child_deferred_at exists` as complete only after consent and PIN.
  - `/api/ftue-complete` now accepts parent completion without a child only when the server deferral fact exists.
  - Parent child-profile FTUE UI now offers a server-backed “set up child profile later” path.
- Phase 3 child creation boundary slice:
  - Added `created_from` and `client_action_id` child profile columns plus DB guards against blank/default names, missing avatar, and missing DOB.
  - `/api/profiles-create` now validates allowed creation source, explicit child payload, parent PIN, child limit, duplicate nickname, and clientActionId idempotency before insert.
  - Browser child creation now routes through `/api/profiles-create` instead of direct browser inserts into `child_profiles`.
  - Parent FTUE completion now rejects supplied malformed/default child payloads; child setup can still be skipped through the server deferral fact.
- Phase 3 profile-sync hardening slice:
  - Cloud profile payloads, offline sync replay, cloud hydration, and player repository mirrors now reject blank/default child profiles instead of manufacturing placeholder children.
  - Authenticated profile gating now waits for cloud FTUE completion rather than treating local profile count as completion truth.
  - Legacy profile creation sync now carries DOB, explicit source, and idempotency metadata into the canonical API boundary.
- Phase 3 stale profile creator removal slice:
  - Authenticated FTUE-required users now render only a setup handoff while redirecting to `/ftue`, so the generic game profile picker cannot flash after email confirmation.
  - Removed the in-game `ProfileCreator` create mode and its `useProfileMode` toggle; game profile creation requests now route to the parent dashboard.
- Phase 3 empty-profile root guard slice:
  - Root `/` now treats `ftueRequired: false` with zero hydrated child profiles as a setup handoff, never as permission to render the game profile shell.
  - Authenticated parents with no child profile route to `/parent`; unauthenticated or unknown users route to `/ftue`.
  - Parent-only authoring routes such as `/parent/eq-upload` require recent Parent PIN verification before rendering parent/child details.
- Phase 3 network-failure fail-closed slice:
  - Authenticated zero-profile states with profile hydration errors now route to `/parent` instead of falling back to FTUE/game profile UI.
  - `user_profiles` bootstrap lookup now treats a missing row as a normal empty result instead of surfacing a Supabase 406 during first-login races.
- Phase 2 effective-step routing alignment slice:
  - Browser FTUE status now consumes the server-derived parent effective step from `/api/ftue-parent`, including consent, PIN, child, and first-child-deferred facts.
  - FTUE entry routing redirects to role landing only when `effectiveStep` is `complete`; incomplete authenticated parents remain in FTUE.
  - FTUE UI is seeded from the server-returned unfinished step so returning parents resume at `consent`, `parent-pin`, or `create-profile` instead of being sent to the dashboard early.

### Tested

- Added focused API header tests for `/api/ftue-parent` and `/api/ftue-complete`.
- Added focused PWA/config policy tests for `apps/web/public/sw.js` and `vercel.json`.
- Added authenticated bootstrap regression tests covering cloud failure and timeout fallback behavior.
- Added a parent completion guard test for the no-child server rejection path.
- Added live-path authenticated FTUE completion hook tests for offline runtime fallback, online fail-closed behavior, and untrusted local-profile rejection.
- Added API/status tests for parent child deferral persistence, no-child completion with/without the deferral fact, and parent status completion from `first_child_deferred_at`.
- Added API boundary tests for `/api/profiles-create` source validation, required child fields, PIN-gated server insert, and ApiClient serverless routing/default idempotency payload.
- Added profile-sync hardening tests for malformed local profile pruning, queued placeholder create drops, cloud payload validation, and authenticated FTUE gate behavior.
- Added regression tests proving authenticated incomplete FTUE does not render the game profile picker and that game profile creation routes to the parent dashboard instead of opening an in-game creator.
- Added regression tests for the exact `ftueRequired:false + profilesCount:0 + currentProfile:null` state so it cannot render the game shell.
- Added direct-route regression tests proving `/parent/eq-upload` cannot render parent authoring UI before Parent PIN verification.
- Added regression coverage for authenticated empty-profile hydration failures routing fail-closed to the parent dashboard.
- Added effective-step status and FTUE reentry tests for parent `consent`, `parent-pin`, `create-profile`, and `complete` routing.

### Still Pending

- App-version enforcement before FTUE/PIN/child/sync writes.
- Parent FTUE completion transaction guard for full `consent + PIN + child-or-deferred` validation inside `ftue_complete_atomic` once the RPC source is available in repo migrations.
- Parent dashboard Add child CTA polish.
- Consent dual-gate UX wiring and end-to-end latest-app guard coverage.

## Purpose

This plan locks the target architecture for:

- DB-authoritative FTUE resume and completion.
- Latest-app enforcement for critical onboarding flows.
- PWA/offline behavior that supports learning runtime without weakening compliance gates.
- Child profile creation boundaries.
- Safe multi-device sync for one account used across browsers/devices.
- Demo identity and conversion behavior.

This plan is the implementation checklist before changing runtime code further.

## Non-Negotiable Decisions

1. FTUE truth lives in the database, not localStorage or IndexedDB.
2. Authenticated FTUE resume is always derived from DB facts.
3. The browser may render a step, but the server decides the effective step.
4. Parent FTUE completion requires accepted consent and Parent PIN only. The first child profile is offered during FTUE but is skippable only by persisting a server-side `first_child_deferred_at` fact; skipping lands the parent on the dashboard with an Add child call to action.
5. Child profiles can be created only during FTUE or from the parent dashboard.
6. No default child profile can be created locally, queued offline, hydrated from cloud, or inserted in DB.
7. PWA/offline mode is allowed for learning runtime after FTUE, not for compliance gates.
8. Latest deployed app is required before progressing through FTUE, PIN setup, child creation, or sync replay.
9. Once a parent is authenticated, demo entry points are hidden and Index routes to dashboard/game; demo cannot be used with an email that already has an account.
10. Every durable local write (sync-queue item, demo session) is owner-tagged with ownerAuthUserId (or demo:<demoUid>) and is never flushed unless it matches the current authenticated owner.
11. Logout clears user-scoped caches, preserves device-only preferences, and never exposes the previous user's data to the next user on a shared device.

## Target Architecture

```text
UI layer
  FTUEFlow, ParentDashboard, Demo flows
  Renders server-returned effectiveStep

Application layer
  FtueResumeUseCase
  ParentFtueStepUseCase
  ChildProfileCreateUseCase
  AppVersionGuardUseCase
  SyncReplayUseCase

Domain layer
  FtueProgressPolicy
  ChildProfilePolicy
  AppVersionPolicy
  SyncConflictPolicy

Infrastructure layer
  Vercel API handlers
  Supabase repositories
  Service worker
  IndexedDB/local cache adapters
```

## Source of Truth Matrix

| Data | Canonical Source | Local Use Allowed | Notes |
| --- | --- | --- | --- |
| Auth identity | Supabase Auth | Session cache only | Anonymous users unsupported. |
| Role | DB/user profile | No local role truth | Local view context only. |
| FTUE current step | DB facts plus ftue_state | UI cache only | Server returns effectiveStep. |
| Consent | DB plus IndexedDB audit dual-gate | Draft only | Progress blocked if either write fails. |
| Parent PIN | DB parent_pins | Local verified-recently session flag only | Local PIN flag cannot complete FTUE. |
| Child profile | DB child_profiles | Pending mirror only | Server ID required for canonical child. |
| Demo identity | Cloud demo identity | Local runtime cache | Demo is not anonymous/local-only. |
| Gameplay/session runtime | IndexedDB then sync queue then DB | Yes | Offline-first after gates. |
| App version | Deployed app-version.json | Loaded-build comparison | Critical flows block on stale app. |
| Durable offline writes | DB after owner-guarded flush | Owner-tagged local queue | Never flush unless owner matches current user. |
| Device preferences | Local device only | Yes | Language/theme/a11y preserved across logout. |

## Backend FTUE Contract

### GET /api/ftue-status or /api/ftue-parent

Returns DB-derived state:

```json
{
  "role": "parent",
  "completed": false,
  "effectiveStep": "parent-pin",
  "facts": {
    "consentAccepted": true,
    "parentPinSet": false,
    "childProfileCount": 0,
    "firstChildDeferred": false,
    "latestRequired": true
  },
  "serverVersion": "build-id"
}
```

Rules:

- The endpoint must authenticate first.
- The endpoint must derive effectiveStep from DB facts.
- Stored current_step is a resume hint, not final truth.
- A stale draft cannot skip consent or PIN, and cannot skip child creation unless the server has a `first_child_deferred_at` fact.
- API responses for FTUE must use `Cache-Control: no-store, private`.

### Parent Effective Step Policy

```text
no accepted parent consent -> consent
accepted consent, no parent PIN -> parent-pin
consent + PIN, no child, no first_child_deferred_at -> create-profile (skippable)
consent + PIN, child exists or first_child_deferred_at exists -> complete -> parent-dashboard
```

### Completion Policy

Parent FTUE can be marked completed only in a server-side transaction that verifies:

1. Authenticated parent identity exists.
2. Accepted parent consent exists (dual-gated: cloud plus IndexedDB audit).
3. Parent PIN exists.
4. A child profile is optional at completion only when `first_child_deferred_at` is set server-side; if a child is supplied it must be a valid non-default child.
5. No placeholder/default child data is ever created or queued.

## Database Plan

### ftue_state

Add or verify first-class fields:

```sql
current_step text null,
completed_at timestamptz null,
first_child_deferred_at timestamptz null,
updated_at timestamptz not null default now(),
resume_version integer not null default 1,
draft_data jsonb null
```

Rules:

- `effectiveStep` is always recomputed from DB facts and is canonical. Fact-derivation already works today and stays the source of truth.
- `current_step` is OPTIONAL. Add it only as a soft resume hint; it must never override fact-derived `effectiveStep`.
- `completed_at` is set only by the completion use case.
- `first_child_deferred_at` is set only by the authenticated parent skip-child action and is treated as a DB fact for cross-device resume.
- Old draft JSON remains allowed only for resumability.

### child_profiles

Add or verify constraints:

```sql
nickname text not null,
date_of_birth date not null,
avatar_url text not null,
created_from text not null check (created_from in ('ftue', 'parent-dashboard', 'demo-conversion')),
client_action_id text null,
version integer not null default 1,
updated_at timestamptz not null default now()
```

Recommended uniqueness:

```sql
unique owner_profile_id + lower(trim(nickname)) where deleted_at is null
unique owner_profile_id + client_action_id where client_action_id is not null
```

Reject:

- Blank nickname.
- Nickname equal to `child` after trim/lowercase.
- Missing DOB.
- Missing avatar.
- Creation source outside FTUE, parent dashboard, or demo conversion.

## PWA and Latest-App Plan

### Service Worker Policy

Keep a small custom service worker, but narrow it.

Never cache:

```text
/api/*
/ftue*
/auth*
/parent*
/login*
/signup*
/index.html
/sw.js
/manifest.json
/app-version.json
```

Cache allowed:

```text
/assets/* content-hashed JS/CSS/images
static learning media that is versioned or content-hashed
```

Navigation behavior:

```text
FTUE/auth/parent navigation -> network only
post-FTUE gameplay navigation -> network first, offline fallback allowed
assets -> cache first
api -> network only, no-store
```

### Vercel Cache Headers

Add explicit headers:

```json
{
  "source": "/api/(.*)",
  "headers": [{ "key": "Cache-Control", "value": "no-store, private" }]
}
```

Also set no-store or no-cache for:

- `/index.html`
- `/sw.js`
- `/manifest.json`
- `/app-version.json`

Set immutable cache for:

- `/assets/(.*)`

### App Version Guard

Generate at build time:

```text
apps/web/public/app-version.json
```

Shape:

```json
{
  "buildId": "git-sha-or-vercel-commit-sha",
  "builtAt": "2026-06-23T00:00:00.000Z",
  "minSupportedBuildId": "optional"
}
```

Critical flow behavior:

```text
Before FTUE step submit, PIN setup, child creation, or sync replay:
  fetch /app-version.json with cache no-store
  if loaded build differs from deployed build:
    block action
    update service worker
    reload app after safe sync pause
```

Gameplay behavior:

```text
If stale app detected during gameplay:
  finish current interaction
  save local durable session state
  show update required before next session
```

## Child Profile Creation Boundary

Allowed entry points:

1. FTUE create-profile step.
2. Parent dashboard child management.
3. Demo conversion endpoint, preserving demo identity.

Forbidden entry points:

- Generic game profile picker for authenticated parents.
- Local-only profile creation as canonical child.
- Offline queued default child creation.
- Any direct browser write to child_profiles.

Server API must require:

```text
authenticate -> authorize -> validate source -> validate PIN/FTUE context -> validate child payload -> idempotent create -> return canonical child
```

## Multi-Device Sync Strategy

### Create Child

Client sends:

```json
{
  "clientActionId": "uuid",
  "source": "ftue",
  "name": "Ava",
  "avatar": "...",
  "dob": "2020-01-01"
}
```

Server behavior:

- Deduplicate by `owner_profile_id + clientActionId`.
- Reject duplicate active nickname unless this is same idempotent action.
- Return existing canonical row for repeated clientActionId.
- Return 409 for real conflict.

### Update Child

Client sends:

```json
{
  "expectedVersion": 3,
  "updates": {}
}
```

Server behavior:

- If version matches, apply update and increment version.
- If version stale, return 409 with canonical server row.
- Client refetches and asks parent to resolve meaningful conflicts.

### Offline Pending Rows

Local pending children may be shown only as pending UI state:

```text
Pending child profile - syncing
```

They must not:

- Complete FTUE.
- Count against DB child count until server confirms.
- Become selected canonical child for synced sessions.

## Demo Strategy

Demo remains cloud-backed, not anonymous.

Rules:

- Demo has cloud identity/session token.
- Demo gameplay may run offline-first.
- Demo conversion must preserve demo identity and queued progress.
- Demo conversion must use idempotency markers.
- Pending demo migration markers are cleared only after server-confirmed conversion.
- Demo cannot create a parent-owned child profile locally without conversion.
- The cloud demo session is canonical for identity, analytics, and conversion; the IndexedDB demoKidStore is a runtime cache only.
- Once a parent is authenticated, demo entry points are hidden and Index routes to dashboard/game.
- Demo conversion checks the email server-side; if an account already exists, route to login instead of creating a duplicate.
- On real login with unconverted demo progress, offer a one-tap save-to-account conversion before clearing the demo cache.

## Consent UX and Legality

Consent must be a clear affirmative action (GDPR Art. 7, CJEU Planet49). Pre-checked
non-essential boxes are illegal and are forbidden.

Consent screen design (lawful and high-conversion):

- Essential processing is shown ON and labelled as always-on child safety; it has no toggle.
- Analytics, AI insights, and marketing toggles default OFF.
- Primary action: Accept all and continue - one affirmative tap, legal, high conversion.
- Secondary action: Choose what to share - granular toggles for the careful parent.
- The chosen settings are persisted via the consent dual-gate (cloud plus IndexedDB audit).

Wow and value-prop steps (not consent) may use smart defaults plus Save and skip.
Compliance copy must never silently fall back to English.

## Logout and Multi-User Device Lifecycle

### Core Invariant

Every durable local write (sync-queue item, dead-letter item, demo session) is owner-tagged
with ownerAuthUserId or demo:<demoUid>. The flush handler must verify that the item owner
matches the current authenticated user before sending. No match means never flushed. This
single guard prevents cross-account write corruption even if clearing logic fails.

### Data Classification

User-scoped, CLEARED on logout:

```text
localStorage: profiles cache, consent cache, parent-PIN status cache, FTUE-completed flag, active_view_context
IndexedDB: profile mirror, demo:kid session
sessionStorage: demo portal mode, PIN verification session
```

Device-scoped, KEPT on logout:

```text
language, theme, accessibility preferences
```

Owner-tagged durable, KEPT but guarded:

```text
offline_sync_queue, dead_letter, consent_audit (isolated per owner)
```

The session token is cleared by supabase.auth.signOut().

### Logout Sequence

```text
1. If online: flush owner-matched queue, await with a short timeout.
2. If items remain and offline: warn that changes sync next time the same user signs in here, require confirm. Logout is still allowed.
3. supabase.auth.signOut().
4. clearUserScopedData() using an allowlist that preserves device prefs and owner-tagged durable stores.
5. Navigate to FTUE/login.
```

### Login Sequence

```text
1. Session established.
2. Cloud-authoritative hydrate scoped to this user (profiles, FTUE status, PIN, consent).
3. Rebuild local caches from cloud, overwriting any stale data.
4. Resume flush of only owner-matched queue items.
```

Because login always rehydrates from cloud and logout clears user-scoped caches, a new user
never sees the previous user's children, and the owner-guard stops the previous user's
pending writes from landing on the new user.

### Orphaned Queue Boundary

```text
If User A's owner-tagged queue remains when User B logs in:
  - The queue stays partitioned and owner-guarded.
  - It is never readable by or flushable for any other user.
  - It auto-purges after a 30-day TTL if the owner never returns.
  - If User A signs back in on the same device, the queue resumes and flushes.
```

### Multi-Device Same Account Merge

```text
Server is canonical.
clientActionId idempotency stops duplicate creates.
Profile edits resolve by server updated_at; each device rehydrates from cloud.
No fragile client-side merge logic.
```

## Implementation Phases

## Architect and PO Implementation Plan

This section is the execution contract. Each phase must ship behind focused tests and must not
weaken any hard rule below.

### Hard Architecture Rules

1. Cloud facts are canonical for authenticated FTUE, role, consent, PIN, completion, and child identity.
2. localStorage is never source of truth; it is cache/UI guard only through approved storage adapters.
3. IndexedDB is durable only for offline gameplay/session state, local audit, and owner-tagged queues.
4. Authenticated FTUE progression cannot use local-only success for consent, PIN, completion, or child creation.
5. Parent FTUE completion requires consent plus PIN plus either a valid child or `first_child_deferred_at` in DB.
6. Skipping child creation must persist `first_child_deferred_at` server-side before completion.
7. No default child can be created, queued, hydrated, synced, converted, or inserted.
8. Child creation sources are only `ftue`, `parent-dashboard`, and `demo-conversion`.
9. Every durable local write is owner-tagged and flushes only when owner matches the current user.
10. Logout clears user-scoped caches and preserves only device preferences and owner-guarded durable queues.
11. A different user on the same device cannot read, select, hydrate, or flush the previous user's data.
12. Demo entry points are hidden once authenticated, and existing-account emails route to login.
13. Service worker never caches APIs, auth, FTUE, parent, admin, app-version, manifest, sw.js, or index.html.
14. Critical writes block on latest app verification before submit or sync replay.
15. Server handlers follow authenticate -> authorize -> validate -> execute -> minimal response.
16. Non-essential consent defaults OFF; Accept all is a user action, not a preselected state.
17. Compliance-critical copy cannot silently fall back to English.
18. No TypeScript `any`, raw browser `localStorage`, browser `process.env`, or service_role exposure.

### PO Experience Rules

1. FTUE must feel short, guided, and warm: one meaningful decision per screen.
2. Parent psychology matters: explain safety, insight, and child benefit before asking for trust.
3. Consent must be lawful and high-conversion: primary Accept all and continue, secondary granular choice.
4. Child setup is encouraged as the best next action, but not forced after PIN.
5. Skipping child creation lands on dashboard with a clear Add child action, not a dead end.
6. Offline/logout warnings must be calm and concrete, never technical or alarming.
7. Demo must be easy to start, but conversion and existing-account checks must prevent abuse.
8. Shared-device logout must be obvious from parent dashboard.
9. Parent dashboard must never flash stale previous-user data during login, logout, or rehydrate.
10. Update-required states must protect work and explain the next action in plain language.

### Phase 0: Baseline Audit and Test Harness

Goal: lock the current behavior with focused tests before risky changes.

Tasks:

- Snapshot current FTUE parent resume behavior from DB facts.
- Snapshot current `ftue-complete` nullable child behavior.
- Snapshot service worker cache bypass expectations.
- Identify all raw localStorage access touched by FTUE, consent, PIN, profile, demo, and logout flows.
- Identify all child creation entry points and classify each as allowed, redirect, or remove.

Exit criteria:

- Focused baseline tests or failing TODO tests exist for the behavior each later phase will change.
- No implementation starts without known target files and validation commands.

Risk if skipped:

- We may accidentally preserve a local-truth bypass or create a regression without noticing.

### Phase 1: Safety, Cache Control, and Consent Dual-Gate

Goal: prevent stale app and unlawful consent progression before deeper FTUE changes.

- Narrow service worker caching rules.
- Add Vercel cache headers.
- Add app-version generation.
- Add latest-app guard for FTUE, PIN, child creation, sync replay.
- Implement the consent dual-gate (cloud write plus IndexedDB audit both succeed or block).
- Implement the lawful Accept-all consent UI with no pre-checked non-essential boxes.
- Add tests for service worker route bypass policy and consent dual-gate.

Exit criteria:

- `/api/*`, FTUE/auth/parent/admin navigations, `/index.html`, `/sw.js`, `/manifest.json`, and `/app-version.json` are never served stale by the service worker.
- Consent continuation blocks unless both cloud consent and IndexedDB audit succeed.
- Analytics, AI insights, and marketing default OFF; Accept all sets them only after click.
- Critical FTUE/PIN/child/sync actions verify latest app before writing.

PO acceptance:

- Parent sees a simple trust-building consent screen with Accept all and continue as the primary action.
- Failure states say what happened and offer retry without blaming the parent.

### Phase 2: DB-Authoritative FTUE Resume

Goal: make every authenticated resume decision derive from server facts on every device.

- Keep fact-derived effectiveStep as canonical (already works); do not require a new current_step column.
- Optionally add current_step only as a soft resume hint that never overrides effectiveStep.
- Add `first_child_deferred_at` to the DB-backed parent FTUE facts.
- Add a server action for authenticated skip-child that sets `first_child_deferred_at`.
- Move effective step derivation into a shared server/domain policy.
- Make authenticated bootstrap call server FTUE status only.
- Make FTUE UI render server-returned effectiveStep.
- Remove local currentStep as authenticated source of truth.
- Mark parent FTUE complete on consent plus PIN only when a child exists or `first_child_deferred_at` is persisted by the server.

Exit criteria:

- Device A and device B resolve the same parent effective step for consent-only, consent+PIN, child-created, and child-deferred states.
- Local FTUE completion markers cannot bypass consent, PIN, or `first_child_deferred_at`.
- `ftue-complete` validates consent, PIN, and child-or-deferred server-side in one transaction.

PO acceptance:

- Parent can skip child setup after PIN and land on dashboard without being trapped.
- Dashboard clearly invites Add child as the next natural action.

### Phase 3: Child Creation Boundary

Goal: eliminate hidden/default child creation and route all valid creation through explicit parent intent.

- Restrict authenticated child creation to FTUE and parent dashboard source.
- Add server source validation.
- Add DB constraints against default/malformed children.
- Remove or redirect generic game profile creation for authenticated parents.
- Require DOB or canonical age-derived DOB policy, avatar, non-placeholder name, source, and clientActionId for creates.
- Ensure pending local children never count as FTUE completion facts.

Exit criteria:

- Invalid/default children are rejected in UI, API, sync replay, demo conversion, and DB constraints.
- Generic game profile picker cannot create authenticated child profiles.
- Parent dashboard and FTUE creation both call the same canonical child create policy.

PO acceptance:

- Child creation feels like a friendly setup step, not a database form.
- Copy uses learning/profile language, not clinical or diagnostic language.

### Phase 4: Multi-Device Idempotency and Conflict Handling

Goal: make repeated clicks, offline replays, and multi-device edits safe.

- Add clientActionId to create endpoints.
- Add version/updated_at conflict handling to update endpoints.
- Update sync queue to treat child creation as pending until server confirms.
- Add duplicate-device tests.
- Add server uniqueness for owner + clientActionId and active nickname conflicts.
- Return existing canonical row for repeated clientActionId.
- Return 409 with canonical row for meaningful conflicts.

Exit criteria:

- Double-click create produces one child.
- Two tabs replaying the same queued create produce one child.
- Concurrent different creates enforce child limits and nickname uniqueness.
- Stale updates return 409 and do not overwrite newer server data.

PO acceptance:

- Parent sees clear pending/synced/conflict states without scary technical language.

### Phase 5: Demo Conversion Hardening

Goal: keep demo delightful while preventing duplicate accounts, identity loss, or conversion abuse.

- Add demo conversion idempotency tests.
- Verify demo identity preservation across reload/device/browser.
- Ensure conversion cannot clear retry markers early.
- Ensure demo child conversion creates server child only once.
- Hide demo entry points for authenticated users.
- Check existing email server-side before conversion; route existing accounts to login.
- Offer one-tap save-to-account when unconverted demo progress exists during real login.
- Treat cloud demo session as canonical and IndexedDB demo store as runtime cache.

Exit criteria:

- Authenticated parent never sees Try first/demo entry.
- Existing-account email cannot create a duplicate demo-converted account.
- Failed conversion keeps retry markers and queued progress.
- Replayed conversion creates one canonical mapping.

PO acceptance:

- Demo remains easy to start and motivating.
- Conversion feels like preserving progress, not a forced signup trap.

### Phase 6: Session Lifecycle and Multi-User Device Safety

Goal: make shared-device logout/login safe with no data leakage and no wrong-account sync.

- Owner-tag all durable writes with ownerAuthUserId or demo identity.
- Add the flush owner-guard so writes never land on the wrong account.
- Implement clearUserScopedData with a device-preference allowlist.
- Implement logout flush, offline-logout warning, and login cloud rehydration.
- Add the orphaned-queue 30-day TTL purge.
- Hide demo entry points for authenticated users and block demo for existing emails.
- Add tests for logout clearing, owner-guard, and shared-device isolation.

Exit criteria:

- Logout clears profile cache, consent cache, PIN status cache, FTUE completion cache, active_view_context, demo session cache, and PIN verification session.
- Language/theme/accessibility preferences remain.
- User B never sees User A's children, PIN status, consent, demo progress, or pending child UI.
- User A's owner-tagged queue never flushes under User B's token.
- User A's queue resumes only when User A signs back in on the same device.
- Orphaned owner-tagged queues purge after 30 days.

PO acceptance:

- Parent dashboard has a clear logout path.
- Offline logout warning says pending changes will sync when the same account signs in again.

### Phase 7: End-to-End Compliance and Release Gate

Goal: prove the whole experience works as a product, not only as isolated units.

Tasks:

- Run parent FTUE from fresh account through consent, PIN, skip child, dashboard Add child.
- Run parent FTUE from fresh account through consent, PIN, create child, dashboard.
- Resume incomplete FTUE from a second browser/device.
- Verify stale app blocks critical actions and preserves in-progress work.
- Verify shared-device logout/login with two different accounts.
- Verify demo start, demo progress, existing-email route to login, and successful conversion.
- Verify compliance copy, no preselected non-essential consent, no medical/therapy claims.

Exit criteria:

- Unit, integration, and selected e2e tests pass.
- No diagnostics errors.
- No raw localStorage/process.env/service_role/browser `any` regressions in touched files.
- No unrelated files changed.

Release decision:

- Ship only when all hard rules pass and each persona acceptance path has focused validation.

## Persona Acceptance Criteria

### Parent Persona

- Given a parent logs in on a new browser with incomplete FTUE, they are redirected to the DB-derived FTUE step.
- Given parent consent exists but no PIN exists, the parent lands on `parent-pin` on every device.
- Given consent and PIN exist but no child profile exists, the parent lands on `create-profile` on every device.
- Given a parent has consent and PIN and skips child creation, the server stores `first_child_deferred_at`, FTUE is marked complete, and the parent lands on the dashboard with an Add child call to action on every device.
- Given a parent logs out on a shared device, the next user never sees the parent's children, PIN, or consent.
- Given a parent logs out while offline with pending writes, logout is allowed after a warning and those writes flush only when the same parent signs back in on this device.
- Given the app is stale during FTUE, the parent cannot continue until the latest app is loaded.
- Given the parent tries to create a child from the generic game profile picker, they are redirected to FTUE or parent dashboard.
- Given two devices create the same child with the same clientActionId, only one server child exists.
- Given two devices create different children at the same time, child limits and duplicate nickname rules are enforced by DB/API.
- Given localStorage or IndexedDB contains a malformed/default child, it does not complete FTUE or create a server child.

### Child Persona

- Given a child starts gameplay after completed FTUE, sessions can run offline when allowed.
- Given the app becomes stale during gameplay, the current interaction is saved and update is required before the next session.
- Given no server-confirmed child profile exists, child gameplay does not start as a canonical authenticated child session.
- Given cached profile data exists locally, it is treated as a mirror, not identity truth.

### Teacher Persona

- Given a teacher logs in from another device, teacher FTUE resumes from DB facts/state.
- Given a teacher is authenticated, API reads/writes are no-store and not served from service worker cache.
- Given teacher dashboard data changes, stale PWA cache does not show old private API responses.
- Given teacher setup is incomplete, teacher cannot bypass required FTUE steps with local draft data.

### School Admin Persona

- Given a school admin enters via invite link, invite validation is server-side and no-store.
- Given the app is stale on invite acceptance, progression blocks until the latest app loads.
- Given local role/view context exists, it cannot grant school admin privileges.

### System Admin Persona

- Given a system admin logs in, MFA/admin gates are server-side and no-store.
- Given stale app code is detected before admin actions, actions are blocked until reload.
- Given service worker is active, `/api/admin-*` requests are never cached.

### Demo Kid Persona

- Given a demo kid starts a demo, a cloud demo identity/session exists.
- Given demo gameplay goes offline, progress can queue locally.
- Given the app updates during demo gameplay, progress is saved before reload.
- Given demo conversion starts, local-only child creation is not treated as canonical.
- Given a user is already authenticated, demo entry points are hidden and the app routes to dashboard/game.
- Given an email already has an account, demo conversion routes to login instead of creating a duplicate.

### Demo Parent Persona

- Given a demo parent explores insights, demo identity is cloud-backed.
- Given demo parent converts, conversion preserves demo identity and progress.
- Given conversion fails, retry markers remain.
- Given conversion is replayed from multiple devices, server idempotency creates one canonical account/child mapping.

### Demo Teacher Persona

- Given a demo teacher explores class insights, demo state is cloud-backed or clearly demo-scoped.
- Given conversion starts, teacher setup uses server validation.
- Given stale app code exists during conversion, conversion blocks until latest app loads.

## Technical Acceptance Criteria

### Cache and PWA

- `/api/*` responses are never served from service worker cache.
- `/ftue*`, `/auth*`, and `/parent*` navigations are network-only during critical gates.
- `/app-version.json` is fetched with no-store and blocks critical actions when stale.
- Old service worker caches are deleted on activation.
- Hashed Vite assets remain cacheable and immutable.

### FTUE

- Effective step is derived from DB facts in tests.
- Stored `current_step = complete` cannot complete parent FTUE without consent and PIN.
- A parent who skips child creation completes FTUE only after the server stores `first_child_deferred_at`, then lands on the dashboard.
- Authenticated route guard ignores localStorage FTUE completion markers.
- Cross-device resume test passes for consent-only, consent+PIN, and completed parent states.

### Child Profiles

- API rejects missing name, name `Child`, missing avatar, and missing DOB.
- DB constraints reject invalid child rows.
- Child create source must be FTUE, parent dashboard, or demo conversion.
- Generic game profile creation cannot create authenticated child profiles.

### Sync

- Create is idempotent by clientActionId.
- Update conflicts return 409 with canonical row.
- Pending local child rows do not count as completion facts.
- Offline sync replay validates latest app before sending critical writes.
- Durable writes are owner-tagged and never flush unless the owner matches the current user.
- Logout clears user-scoped caches and preserves device-only preferences and owner-tagged queues.

### Demo

- Demo identity is cloud-backed.
- Demo conversion is idempotent.
- Demo retry markers are retained until server success.
- Demo conversion cannot create default children.

## Validation Plan

Focused tests:

```text
FTUE policy unit tests
FTUE API status integration tests
Service worker route policy tests
Vercel header snapshot/config tests
Child profile API validation tests
Multi-device create idempotency tests
Update conflict tests
Demo conversion replay tests
```

Manual QA:

```text
Parent incomplete FTUE on device A, resume on device B
Parent stale app during FTUE, reload required
Parent creates child from FTUE, dashboard sees server child
Parent creates child from dashboard only after PIN
Two tabs create same child action, one DB row
Offline gameplay after FTUE, sync after reconnect
Demo conversion interrupted and retried
```

## Out of Scope for This Plan

- New marketing or landing pages.
- New reward systems.
- Child standalone accounts.
- Offline completion of consent, PIN, or FTUE.
- Peer ranking or leaderboard changes.
