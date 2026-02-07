# FTUE Quick Reference Card

## 📚 Documentation Files

| File | Purpose | Status |
|------|---------|--------|
| **FTUE-plan.md** | Master plan with architecture | ✅ Complete |
| **FTUE-JOURNEY-CORRECTED.md** | ⭐ Corrected flow analysis | ✅ NEW |
| **IMPLEMENTATION-SUMMARY.md** | What's done, what's next | ✅ Complete |
| **PHASE1-parent-ftue.md** | Parent verification tasks | 🟡 70% done |
| **PHASE2-kid-profiles.md** | Kid profile creation tasks | 🔴 Not started |
| **PHASE3-teacher-ftue.md** | Teacher verification tasks | 🔴 Not started |
| **PHASE4-compliance.md** | COPPA/GDPR compliance tasks | 🔴 Not started |
| **PHASE5-mobile-sync.md** | Firestore mobile sync (optional) | 🔴 Not started |

⭐ **READ FIRST**: `FTUE-JOURNEY-CORRECTED.md` - Contains critical analysis of current flow vs world-standard requirements with corrected sequence for COPPA/GDPR/UK AADC compliance.

---

## 🎯 Current Status: Phase 1 (70% Complete)

### ✅ What's Done
- Backend models & endpoints
- Pending consent storage (DB)
- Link-pending transaction logic
- Rate limiting
- TypeScript compiles

### 🔴 What's Left
1. Add normalized_email/phone to User model
2. Add role-scoped unique indexes
3. Update queries to use normalized fields
4. Frontend integration (call link-pending after sign-in)
5. Tests

**Time estimate**: 1-2 days

---

## 🚀 Next Actions

### Step 1: Complete Phase 1
```bash
# 1. Open task file
code PHASE1-parent-ftue.md

# 2. Implement Task 1.1 (User model normalization)
# Edit: backend/src/models/User.ts

# 3. Run migration
# SQL in PHASE1-parent-ftue.md Task 1.1

# 4. Test build
cd backend
npm run build

# 5. Test endpoints
npm start
curl http://localhost:3001/api/v1/parent/check?email=test@example.com
```

### Step 2: Test Phase 1 End-to-End
```bash
# Start emulators
.\scripts\start-local.ps1 -WithEmulators

# Test flow in browser:
# 1. Go to /parent-verification
# 2. Enter email + consent
# 3. Sign in with Google (emulator)
# 4. Verify link-pending called
# 5. Check DB: user created with normalized_email
```

### Step 3: Move to Phase 2
```bash
# Open next phase
code PHASE2-kid-profiles.md

# Start implementing kid profile creation
```

---

## 📋 Command Cheat Sheet

```powershell
# Build frontend + backend
npm run build

# Build backend only
cd backend; npm run build

# Start with emulators
.\scripts\start-local.ps1 -WithEmulators

# Start without emulators
.\scripts\start-local.ps1

# Run cleanup job
cd backend; npm run cleanup

# Find orphan users
cd backend; npm run reconcile-orphans
```

---

## 🔑 Key Endpoints

### Public (no auth)
- `POST /api/v1/pending/consent` - Save parent consent
- `GET /api/v1/parent/check?email=...` - Check if parent exists

### Authenticated
- `POST /api/v1/parent/link-pending` - Link pending consent after sign-in
- `POST /api/v1/profiles` - Create kid profile
- `GET /api/v1/profiles` - List kid profiles
- `GET /api/v1/users/me/gdpr-export` - Export user data
- `DELETE /api/v1/users/me/gdpr-delete` - Delete user data

---

## 🧪 Test Checklist

- [ ] Parent can submit consent
- [ ] Parent can sign in and link
- [ ] Parent can create kid profile
- [ ] Parent can set PIN
- [ ] Kid can select profile with PIN
- [ ] Data export works
- [ ] Data delete works
- [ ] Cleanup job removes expired records

---

## 📞 Quick Help

**Q: Where do I start?**  
A: Open `PHASE1-parent-ftue.md` and start with Task 1.1

**Q: Build fails?**  
A: Check `backend/src/models/User.ts` and ensure normalized fields added

**Q: How do I test?**  
A: Use `.\scripts\start-local.ps1 -WithEmulators` and test in browser

**Q: What's the critical path?**  
A: Phase 1 → Phase 2 → Phase 4 (skip Phase 3 & 5 for MVP)

**Q: Where are tests?**  
A: See "Testing" section in each PHASE*.md file

---

## 🎉 Success Criteria

### MVP Ready When:
- ✅ Parent can sign up, verify, and link account (Phase 1)
- ✅ Parent can create kid profiles with PIN (Phase 2)
- ✅ GDPR endpoints working (Phase 4)
- ✅ Cleanup job scheduled (Phase 4)
- ✅ All tests passing

### Production Ready When:
- ✅ All above +
- ✅ Legal review of consent flow
- ✅ Security audit
- ✅ Load testing
- ✅ Monitoring & alerts
- ✅ Backup & recovery tested

---

**Estimated time to MVP**: 7-12 days  
**Current progress**: ~20% complete (Phase 1 at 70%)

Good luck! 🚀
