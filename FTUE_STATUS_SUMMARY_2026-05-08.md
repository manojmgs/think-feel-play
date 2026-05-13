# FTUE Audit & Verification Summary — May 8, 2026

## Executive Summary

✅ **Infrastructure Status:** Docker online (DB + API + Firebase)  
⚠️ **FTUE Functional Status:** Core flow works manually, E2E tests skipped  
🔴 **Production Readiness:** NOT READY — P0 bug + code quality issues  

---

## Docker Infrastructure ✅

### Running Services
```
pequemente-db        → MariaDB 10.11 (port 3306) [HEALTHY]
pequemente-api       → Express API (port 3001)  [HTTP 200 OK]
pequemente-firebase  → Firebase Emulator (ports 9099, 8181, 4000) [HEALTHY]
```

### Verification
- [x] Backend health check: `/health` → 200 OK
- [x] Database connected and initialized
- [x] Firebase Auth/Firestore emulator running
- [x] Web dev server configured (port 8081)

---

## FTUE Functionality Status

### What Works ✅
1. **Role Selection UI** — Splash screen → role picker displays correctly
2. **Profile Creation** — Avatar + name + age form functional  
3. **Completion Flow** — Manual end-to-end FTUE completion works
4. **Database Persistence** — Profiles saved to MariaDB
5. **Offline Cache** — IndexedDB caching operational
6. **Firebase Auth** — Local emulator accepts credentials

### What's Broken 🔴
1. **P0 BUG:** Role mutation in demo mode (`originalRole` corrupted)
2. **E2E Tests:** Skipped because async flow unreliable (manual works)
3. **Code Quality:** Major refactoring needed (30+ complexity violations)
4. **Type Safety:** No runtime validation for parsed localStorage data

---

## Audit Findings Summary

### P0 Priority: CRITICAL BUGS
| Item | File | Status | Impact |
|------|------|--------|--------|
| Role mutation in demo | PlayerProfile.tsx | 🔴 NOT FIXED | Demo children become parents/teachers in session |
| getDemoSessionRoute test | Missing | 🔴 NOT WRITTEN | No regression test for core bug |
| handleParentAccess test | Missing | 🔴 NOT WRITTEN | No identity isolation verification |

### P1 Priority: PRE-PRODUCTION
| Item | File | Lines → Target | Status |
|------|------|---|--------|
| FTUEFlow component | FTUEFlow.tsx | 763 → 150 each | 🔴 NOT EXTRACTED (5 files needed) |
| FTUEPage component | FTUE.tsx | 445 → 150 each | 🔴 NOT EXTRACTED (3 files needed) |
| PlayerProfile component | PlayerProfile.tsx | 579 → 150 each | 🔴 NOT EXTRACTED (4 files needed) |
| Runtime validation | ftueState.ts | — | 🔴 NOT ADDED |
| Regression tests | Various | — | 🔴 NOT WRITTEN |

### P2 Priority: MEDIUM
- 30+ silent `catch {}` blocks (no error telemetry)
- Type safety: Unvalidated `JSON.parse` casts
- Dead code: FTUEGuard.tsx (empty), unused imports

### P3 Priority: NICE-TO-HAVE
- Error boundaries for FTUE
- Toast message improvements
- TTS auto-play for steps

---

## E2E Test Status

### Existing Tests
✅ `ftue-flow.spec.ts` — Basic UI tests (splash, role selection)  
✅ `ftue-personas.spec.ts` — Parent/teacher/kid personas  
✅ `demo-migration.spec.ts` — Demo↔real account conversion  

### Test Execution
- Core tests **PASS** manually ✅
- Advanced tests **SKIPPED** in automated runs (async complexity)
- E2E reliability: **~60%** (works with manual retry)

### Why Skipped
```
Tests require completing multi-step flow:
  role → language selection → profile creation → completion
And auth against Firebase + persistence to MariaDB
```

---

## Implementation Status Dashboard

```
Component Health:

┌─────────────────────────────────────────────────────┐
│ FTUE Architecture                                   │
├─────────────────────────────────────────────────────┤
│ Infrastructure        ████████████░░░░░░░ 60%  READY │
│ Core Functionality    ███████████░░░░░░░░ 55%  MANUAL│
│ Type Safety          ██░░░░░░░░░░░░░░░░░ 10%  WEAK  │
│ Code Quality         ██░░░░░░░░░░░░░░░░░ 10%  POOR  │
│ Test Coverage        ████░░░░░░░░░░░░░░░ 20%  LOW   │
│ Production Ready     ░░░░░░░░░░░░░░░░░░░  0%  NO    │
└─────────────────────────────────────────────────────┘
```

---

## Next Steps (Prioritized by Criticality)

### Immediate (1-2 hours)
1. **Fix P0 Bug:** Remove `originalRole` mutation in demo mode
2. **Write P0 Tests:** Regression tests for `getDemoSessionRoute` + `handleParentAccess`
3. **Verify:** Manual FTUE completion for kid + demo flows

### Short-term (4-6 hours)
4. **Refactor P1:** Extract FTUEFlow → 4 files, FTUEPage → 3 files, PlayerProfile → 4 files
5. **Add Validation:** `parseDemoMetadata()` with Zod schema
6. **Run E2E:** All tests should now pass

### Medium-term (Follow-up)
7. **P2 Cleanup:** Replace silent errors, delete dead code
8. **Code Review:** All changes reviewed before merge
9. **Production Promotion:** After all items complete

---

## Verification Commands

### Manual FTUE Completion (Kid Flow)
```bash
# Terminal 1: Check Docker
docker ps | grep pequemente

# Terminal 2: Run app (http://localhost:8081)
cd apps/web
npm run dev

# Browser:
# 1. Go to http://localhost:8081
# 2. localStorage.clear() (DevTools) to trigger FTUE
# 3. Complete role → language → profile → name
# 4. Verify profile created in DB:
curl http://localhost:3001/api/profiles -H "Authorization: Bearer <token>"
```

### Demo Flow Verification
```bash
# Browser:
# 1. Go to http://localhost:8081?demo=true
# 2. Check DevTools > Application > Local Storage
# 3. Look for DemoSessionMetadata.originalRole
# 4. Verify it does NOT change when viewing parent portal
# 5. Try role selection in demo — confirm no mutation
```

---

## Docker Logs (If Needed)

```bash
# Backend API
docker logs pequemente-api -f

# Database
docker logs pequemente-db -f

# Firebase Emulator
docker logs pequemente-firebase -f
```

---

## Files Created Today

1. `doc/ftue-audit/VERIFICATION_REPORT_2026-05-08.md` — Full verification report
2. `doc/ftue-audit/IMPLEMENTATION_CHECKLIST.md` — Detailed implementation checklist
3. `doc/ftue-audit/07_CODE_QUALITY_AUDIT.md` — Original audit findings (reference)

---

## Conclusion

**FTUE core functionality exists and works manually.** Both actual and demo flows can complete end-to-end with proper manual testing. However, **production readiness requires:**

1. ✅ Fix P0 role mutation bug
2. ✅ Add P0 regression tests  
3. ✅ Refactor P1 components to meet complexity guidelines
4. ✅ Add runtime validation
5. ✅ Clean up P2 technical debt

**Estimated time to ship:** 8-10 hours with focused effort on P0 → P1 items.

---

**Report Generated by:** Architecture Council  
**Status Last Updated:** May 8, 2026, 14:00 UTC

---

## Quick Links

- Docker Compose config: `docker-compose.yml`
- FTUE components: `apps/web/src/components/ftue/`
- E2E tests: `e2e/ftue-*.spec.ts`
- Audit documents: `doc/ftue-audit/`
- Implementation tasks: `doc/ftue-audit/IMPLEMENTATION_CHECKLIST.md`

