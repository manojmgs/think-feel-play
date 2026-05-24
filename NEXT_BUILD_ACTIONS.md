# SPRINT F1 — STEP 0 AUDIT COMPLETE ✅

**Date:** May 22, 2026  
**Status:** Audit execution complete. Ready for build.

---

## 📊 AUDIT SUMMARY (Exact Format as Requested)

```
Demo email capture:     MISSING
Demo analytics tables:  MISSING
Demo Vercel functions:  NONE
Value prop screen:      MISSING
GDPR consent tiers:     EXISTS | IndexedDB gate: YES
Returning user check:   EXISTS
Teacher mode memory:    EXISTS
Session window:         SERVER-SIDE
Realtime hooks:         PARTIAL (child EXISTS | class MISSING)
Device invalidation:    EXISTS
```

---

## 🎯 WHAT TO BUILD

### Priority 1: Critical for Demo (4 items)

**Task 1: Demo Analytics Supabase Tables**
- Status: ❌ MISSING
- File: `supabase/migrations/20260521_demo_analytics.sql`
- Scope: 2 tables (+indexes, no RLS)
- Est. time: 30 min

**Task 2: Demo Vercel Functions (5 endpoints)**
- Status: ❌ MISSING  
- Files: `api/demo-session-{start|update|lookup|convert}.ts` + `api/demo-analytics-event.ts`
- Scope: HTTP endpoints for demo lifecycle
- Est. time: 60 min

**Task 3: DemoStartScreen Component**
- Status: ❌ MISSING
- File: `apps/web/src/components/ftue/demo/DemoStartScreen.tsx`
- Scope: Email capture, age selector, consent checkboxes
- Est. time: 45 min

**Task 4: ValuePropStep Component**
- Status: ❌ MISSING
- File: `apps/web/src/components/ftue/steps/ValuePropStep.tsx`
- Scope: Parent FTUE splash screen
- Est. time: 20 min

### Priority 2: Realtime Support (1 item)

**Task 5: useClassRealtime Hook**
- Status: 🟡 PARTIAL (child exists, class missing)
- File: `apps/web/src/hooks/useClassRealtime.ts`
- Scope: Realtime for ALL schools
- Est. time: 15 min

---

## ✅ WHAT TO SKIP (Already built)

| Item | Status | Notes |
|------|--------|-------|
| GDPR consent 4-tier | ✅ | 79 patterns found |
| Returning user routing | ✅ | Auth flow complete |
| Teacher mode memory | ✅ | active_role storage working |
| Session window | ✅ | Heartbeat + hook ready |
| Device invalidation | ✅ | register-session.ts done |

---

## 📐 BUILD ORDER

**Recommended sequence (dependencies first):**

```
1. Demo analytics tables (SQL)
   ↓ (depends on)
2. Demo Vercel functions (5 API endpoints)
   ↓ (provides API for)
3. DemoStartScreen (calls demo-* API)
   ∥ (parallel with)
4. ValuePropStep (UI only, no dependencies)
   ↓ (optional, after main flow)
5. useClassRealtime (hook for teachers)
```

---

## 📋 RESOURCES

**Detailed build specs:** (attached file)
- `copilot-ftue-fix-prompt.md` — Full TASK 0-10 breakdown

**Architecture docs:** (in repo)
- `docs/05_delivery/05_sprint_f1_ftue_fix.md` — F1 specification
- `docs/01_ftue/09_multi_device_session_design.md` — Multi-device design
- `docs/02_architecture/04_demo_analytics_schema.md` — Schema details

**Supporting docs:**
- `STEP_0_AUDIT_FINAL_REPORT.md` — Full audit table
- `F1_IMMEDIATE_ACTIONS.md` — Next steps checklist

---

## 🚀 NEXT ACTION

Choose any of the 5 tasks and ask to build it:

**Option A (recommended):**
> Build TASK 1 (Demo Analytics Tables)

**Option B:**
> Build TASK 2 (Demo Vercel Functions)

**Option C:**
> Build TASK 3 (DemoStartScreen Component)

**Option D:**
> Build TASK 4 (ValuePropStep Component)

**Option E:**
> Build TASK 5 (useClassRealtime Hook)

---

## 📅 TIMELINE

- Task 1: 30 min
- Task 2: 60 min  
  **Subtotal: ~90 min (1.5 hrs)**
- Task 3: 45 min
- Task 4: 20 min
  **Subtotal: ~65 min (1 hr)**
- Task 5: 15 min

**Total effort: ~170 minutes (~2.8 hours)**

---

## ✅ STEP 0 DELIVERABLES COMPLETE

- ✅ Backfill migration created
- ✅ Audit executed (all 10 components)
- ✅ Status report generated
- ✅ Build priorities identified
- ✅ Resource documentation ready
- ✅ Next steps clarified

**Audit status: READY FOR IMPLEMENTATION**

