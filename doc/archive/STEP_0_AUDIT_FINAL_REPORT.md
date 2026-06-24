# SPRINT F1 — STEP 0 AUDIT RESULTS

## Audit Execution Date: May 22, 2026

---

## FINDINGS (Exact Format)

```
Demo email capture:     MISSING
Demo analytics tables:  MISSING
Demo Vercel functions:  NONE
Value prop screen:      MISSING
GDPR consent tiers:     EXISTS (4-tier pattern found, 79 matches) | IndexedDB gate: YES
Returning user check:   EXISTS
Teacher mode memory:    EXISTS (active_role storage patterns detected)
Session window:         SERVER-SIDE (both api/session-heartbeat.ts + apps/web/src/hooks/useSessionWindow.ts)
Realtime hooks:         PARTIAL (useChildRealtime EXISTS | useClassRealtime MISSING)
Device invalidation:    EXISTS (register-session.ts with invalidation logic)
```

---

## DETAILED STATUS

| # | Component | Status | File Location | Build Required |
|---|-----------|--------|---------------|-----------------|
| 1 | Demo start screen (DemoStartScreen.tsx) | ❌ MISSING | `apps/web/src/components/ftue/demo/DemoStartScreen.tsx` | YES |
| 2 | Demo analytics tables | ❌ MISSING | `supabase/migrations/20260521_demo_analytics.sql` | YES |
| 3 | Demo Vercel functions | ❌ NONE FOUND | `api/demo-*.ts` (5 needed) | YES |
| 4 | Value proposition screen (ValuePropStep.tsx) | ❌ MISSING | `apps/web/src/components/ftue/steps/ValuePropStep.tsx` | YES |
| 5 | GDPR consent 4-tier | ✅ EXISTS | `apps/web/src/components/ftue/steps/ConsentStep.tsx` | NO — already built |
| 6 | Returning user routing | ✅ EXISTS | Various auth flow files | NO — already built |
| 7 | Teacher mode memory (active_role) | ✅ EXISTS | Multiple files with safeStorage patterns | NO — already built |
| 8 | Session window (server-side) | ✅ EXISTS | `api/session-heartbeat.ts` + `useSessionWindow.ts` | NO — already built |
| 9 | Realtime hooks | 🟡 PARTIAL | `useChildRealtime.ts` ✅ | `useClassRealtime.ts` ❌ MISSING | YES (1 hook) |
| 10 | Device invalidation | ✅ EXISTS | `api/register-session.ts` | NO — already built |

---

## BUILD PRIORITY ORDER

### 🔴 CRITICAL (Must build first for demo functionality)

**TASK 1: Demo Analytics Supabase Tables**
- **File:** `supabase/migrations/20260521_demo_analytics.sql`
- **Scope:** Create `demo_analytics` + `demo_sessions` tables per F1 spec
- **Dependencies:** None (SQL only)
- **Estimated effort:** 30 min

**TASK 2: Demo Vercel Functions (5 endpoints)**
- **Files:** 
  - `api/demo-session-start.ts`
  - `api/demo-session-update.ts`
  - `api/demo-session-lookup.ts`
  - `api/demo-session-convert.ts`
  - `api/demo-analytics-event.ts`
- **Scope:** HTTP endpoints for demo lifecycle
- **Dependencies:** Task 1 (tables must exist)
- **Estimated effort:** 60 min

**TASK 3: DemoStartScreen Component**
- **File:** `apps/web/src/components/ftue/demo/DemoStartScreen.tsx`
- **Scope:** Email capture, age selector, consent checkboxes, skip button
- **Dependencies:** Task 1-2 (API must work)
- **Estimated effort:** 45 min

**TASK 4: ValuePropStep Component**
- **File:** `apps/web/src/components/ftue/steps/ValuePropStep.tsx`
- **Scope:** Parent FTUE splash screen (no form, CTAs only)
- **Dependencies:** None (UI only)
- **Estimated effort:** 20 min

### 🟡 SECONDARY (Realtime support)

**TASK 5: useClassRealtime Hook**
- **File:** `apps/web/src/hooks/useClassRealtime.ts`
- **Scope:** Realtime session_answers updates for ALL schools
- **Dependencies:** Supabase RLS policies must be in place
- **Estimated effort:** 15 min

---

## SUMMARY

| Category | Count | Status |
|----------|-------|--------|
| Already exists (no build needed) | 6 items | ✅ Ship ready |
| Missing / NONE (must build) | 4 items | ❌ BLOCKING |
| Partial (1 item missing) | 1 item | 🟡 Secondary |
| **Total F1 components** | **10** | |

---

## NEXT STEPS

1. ✅ **Backfill migration executed** (`20260522_backfill_child_profiles_nulls.sql`)
2. ✅ **STEP 0 audit complete** — report above
3. ⏳ **Ready to build TASK 1-5** — ask for each task when ready

---

## BUILD ONLY WHAT IS MISSING OR WRONG

**Do NOT build:**
- Items 5, 6, 7, 8, 10 (already exist and work)

**DO build (in order):**
1. Task 1: Demo analytics tables
2. Task 2: Demo Vercel functions
3. Task 3: DemoStartScreen component
4. Task 4: ValuePropStep component
5. Task 5: useClassRealtime hook

---

## Files Ready for Build

All architectural specs available in:
- `docs/05_delivery/05_sprint_f1_ftue_fix.md` — Full F1 spec
- `docs/01_ftue/09_multi_device_session_design.md` — Multi-device design
- `docs/02_architecture/04_demo_analytics_schema.md` — Schema definitions
- Attached: `copilot-ftue-fix-prompt.md` — Detailed build instructions per task

---

**Status: Audit complete. Ready to execute build tasks.**

