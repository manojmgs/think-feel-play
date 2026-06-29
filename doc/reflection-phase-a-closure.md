# Reflection — Phase A Closure

Status: **COMPLETE (PASS)**
Date: 2026-06-29
Scope: Reflection bounded context, Phase A (device-local, compliance-first seam)

## Phase A Goal

Reflection is a cross-module pedagogy primitive (MODULE_BIBLE §16), not
Logic-Detectives-specific. Free-text is sensitive learner-authored content
(§5 storage policy). Phase A delivers a reusable, compliance-first seam with
local IndexedDB text persistence only — **no cloud, no AI, no unsafe fallback**.

## Commits

| Commit    | Title                                                  |
| --------- | ------------------------------------------------------ |
| `fa88359` | feat(reflection): Slice 1 contract hardening           |
| `9f38fab` | feat(reflection): add explicit policy provider seam    |
| `db9c447` | feat(reflection): add IndexedDB text store adapter     |
| `ba53094` | feat(logic-detectives): capture reflections through ReflectionService |
| `7875cf0` | fix(reflection): harden Logic-Detectives capture identity |

## Architecture

```
LD ReflectionScreen (UI, ephemeral note)
  -> captureReflectionNote (handler: builds input, resolveLocalProfileId)
    -> ReflectionService (Facade: validate identity + text, stamp ids)
      -> ConsentGuardedStore (Decorator: strips text if retention denied)
        -> IndexedDbReflectionTextStoreAdapter (app infra, IndexedDB ONLY)
           reflection_text store, upsert by idempotencyKey
```

Patterns: Ports/Adapters (hexagonal), Strategy (age -> kind), Facade
(`ReflectionService`), Decorator (`ConsentGuardedStore`), Null Object
(`MetadataOnlyStore`).

Core package `@pequemente/reflection` is pure domain (no React / `window` / I/O).
Durable adapters live in `apps/web` and implement `IReflectionStore`.

## Requirements Verified

1. **Bounded context** — core reusable, not LD-specific; clean core/browser
   boundary; IndexedDB adapter in app infra; LD UI uses facade only.
2. **Age-band strategy** — shared `reflectionKindForBand`; LD consumes it;
   `ageBandAtCapture` + `reflectionKindAtCapture` persisted; younger bands never
   forced into free-text.
3. **Metadata/text separation** — free-text isolated in `reflection_text`;
   never in localStorage / sessionStorage / logs / analytics / session_answers.
4. **IndexedDB-only storage** — dedicated store; non-destructive `v4` upgrade;
   IDB unavailable/failure -> `textSaved=false`; no localStorage fallback;
   empty/whitespace and max-length (500) handled safely.
5. **Stable IDs + sync readiness** — entry carries `reflectionId`,
   `childProfileId`, `moduleId`, `sessionId`, `questionId`, `deviceId`,
   `createdAt`, `updatedAt`, `schemaVersion`, `idempotencyKey`,
   `ageBandAtCapture`, `reflectionKindAtCapture`, `textVersion`. Upsert by
   deterministic key avoids duplicate storage.
6. **Multi-device / offline readiness** — device-local in Phase A; retry/same-tab
   safe; quota/unavailable errors structured; incognito failure -> safe
   `textSaved=false`; no silent unsafe fallback.
7. **Consent/policy seam** — four independent flags
   (`reflectionTextStorageAllowed`, `reflectionCloudSyncAllowed`,
   `reflectionAiUseAllowed`, `analyticsAllowed`); analytics/AI never imply text
   storage; `cloudSyncAllowed` does not trigger cloud behavior in Phase A.
8. **Demo/local identity** — LD never uses raw deviceId as childProfileId;
   missing profile -> `demo-local:<deviceId>` via `resolveLocalProfileId`,
   documented as local/demo only (never authenticated child).
9. **Purge/erasure readiness** — `eraseForChild` and `purgeBefore` on
   port/adapter/stores; no cloud erasure in Phase A.
10. **Tests** — strategy (3), service (14), adapter (5), handler (6),
    LD shell integration (37). All green.
11. **Code quality** — SOLID/DIP, KISS/YAGNI; no premature cloud/sync/AI/
    dashboard; no UI storage leakage; no learner free-text logging.

## Validation

- `tsc -b --noEmit`: clean (0 errors).
- `@pequemente/reflection`: 17 tests pass.
- `apps/web` reflection + LD shell suites: 43 tests pass.

## Files

Core (`packages/reflection/src/`): `types.ts`, `service.ts`, `strategy.ts`,
`policy.ts`, `port.ts`, `consentGuard.ts`, `idempotency.ts`, `index.ts`,
`stores/metadataOnly.ts`, `__tests__/service.test.ts`,
`__tests__/strategy.test.ts`.

App (`apps/web/src/`): `infra/offline/IndexedDbReflectionTextStoreAdapter.ts`
(+ test), `services/storage/offlineDb.ts`,
`services/reflection/reflectionService.ts`,
`services/reflection/captureReflectionNote.ts` (+ test),
`components/game/logic-detectives/ui/LogicDetectivesShell.tsx`,
`components/game/logic-detectives/ui/screens/ReflectionScreen.tsx`.

## Known Minor Items (non-blocking)

1. `reflectionIdempotencyKey` omits `deviceId` — correct for device-local
   de-dup; revisit reconciliation key when a shared cloud store arrives.
2. `purgeBefore` exists on port/adapter/stores but is not exposed on the
   `ReflectionService` facade; acceptable until a retention runner is added.
3. `reflectionService.ts` hardcodes `createDefaultPolicy(true)` via
   `StaticReflectionPolicyProvider` — flagged temporary; replace with a
   consent-backed provider in Phase B before any consent gating is claimed.
4. Confirm last-write-wins semantics for `textVersion` on metadata-only re-save.

## Phase B Backlog — PARKED

Status: **PARKED** — do not start without an explicit go-ahead. Items are
ordered by dependency; consent wiring (B1) gates the cloud/AI items.

1. **Consent-backed policy provider** — replace `StaticReflectionPolicyProvider`
   with a consent-backed `ReflectionPolicyProvider` wired to the per-child cloud
   consent dual-gate (§6). Blocks B3 and B4.
2. **Cloud idempotency / reconciliation strategy** — decide the cloud key,
   including whether `deviceId` belongs in it; resolves Minor #1. Decision must
   precede B3.
3. **Cloud sync adapter + SyncQueue replay** — add an `IReflectionStore` cloud
   adapter with replay; only after B1 (consent) and B2 (key decision).
4. **AI-use pathway** — add only behind `reflectionAiUseAllowed`; never implied
   by analytics/cloud flags.
5. **Retention runner** — invoke `purgeBefore`; expose `purgeBefore` on the
   `ReflectionService` facade if the runner needs it (Minor #2).
6. **Demo-to-auth migration policy** — define how `demo-local:<deviceId>`
   reflection text migrates to an authenticated child profile on conversion.
7. **Parent/teacher insight surfaces** — only with proper analytics/metadata
   gating; metadata-only, never raw learner free-text.
8. **Optional metadata-only adapter** — reuse `session_answers` for non-text
   tiers if metadata volume warrants separating it from `reflection_text`.

## Recommendation

Phase A is **complete**. Ship as the device-local, compliance-first foundation.
Address Minor #1 and #3 as the first tasks of Phase B before consent-gating or
cloud sync is claimed in production.
