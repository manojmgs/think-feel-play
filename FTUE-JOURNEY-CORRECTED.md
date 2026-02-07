# FTUE Journey - Corrected Sequence

> **IMPORTANT UPDATE**: Age Gate has been removed from FTUE. Parent sets child's age during kid profile creation.

## 🌍 Corrected World-Standard FTUE Flow

### 🎮 Universal Flow (All Roles Start Here)

```
1. SPLASH SCREEN (2-3 seconds)
   └─> Magical entry animation
   └─> Brand introduction
   └─> NO data collection

2. LANGUAGE SELECTION ⭐ CRITICAL FIRST STEP
   └─> Flag-based selection
   └─> NO text except country names (visual)
   └─> NO data collection yet
   └─> Store temporarily in session/localStorage
   └─> WHY FIRST: All subsequent text must be in chosen language

3. ROLE SELECTION
   └─> "Who are you?"
   └─> Options: Kid, Parent, Teacher
   └─> Kid → Parent verification required (COPPA)
   └─> Parent/Teacher → Role-specific flow
   └─> NOTE: Age Gate removed - parent sets kid's age during profile creation
```

---

### 👶 Kid Flow (Age <13 - COPPA Protected)

```
4. PARENT VERIFICATION ⭐ MUST HAPPEN BEFORE ANY DATA COLLECTION
   └─> "We need a parent or guardian to continue"
   └─> Collect parent email ONLY
   └─> Send verification email
   └─> Parent clicks link → comes back to app
   └─> WHY: COPPA requires verifiable parental consent before collecting kid data

5. PRIVACY POLICY (Parent views, in selected language)
   └─> Plain language, age-appropriate version (<13)
   └─> Parent reads on behalf of child
   └─> "I have read and understood" checkbox
   └─> WHY: Informed consent requires parent understanding policy

6. GRANULAR CONSENT (Parent grants on behalf of child)
   └─> Learning analytics (REQUIRED for app to function)
   └─> Weekly progress reports (Optional)
   └─> Share with school (Optional)
   └─> Future AI features (Optional)
   └─> Each consent clearly explained in parent-friendly language
   └─> WHY: GDPR requires specific, informed, freely given consent

7. PARENT SIGN-IN (Link pending consent to account)
   └─> Google OAuth popup
   └─> If parent exists → link account
   └─> If new parent → create account
   └─> Backend: POST /parent/link-pending
   └─> WHY: Create canonical parent user record in DB

8. PARENT PIN SETUP
   └─> 4-digit PIN (stored locally, never sent to server)
   └─> Used to gate kid access to parent settings
   └─> WHY: Prevent kids from changing parent controls

9. FTUE COMPLETE → PARENT DASHBOARD
   └─> Welcome tour
   └─> Create kid profiles from dashboard
   └─> Kid profiles created with: name, age, avatar
```

---

### 👨‍👩‍👧 Parent Flow (Age 18+)

```
4. PRIVACY POLICY (Parent reads for themselves)
   └─> Adult version, full detail
   └─> Clear explanation of what data is collected
   └─> How data is used, shared, stored
   └─> Rights (access, delete, export)

5. GRANULAR CONSENT (Parent grants for themselves)
   └─> Marketing emails (Optional)
   └─> Analytics (Required for app function)
   └─> Share data with partners (Optional)
   └─> WHY: GDPR requires specific consent per purpose

6. PARENT VERIFICATION & SIGN-IN
   └─> Email verification (already captured above)
   └─> Google OAuth sign-in
   └─> Backend: POST /parent/link-pending
   └─> Creates canonical parent user in DB

7. PARENT PIN SETUP

8. FTUE COMPLETE → PARENT DASHBOARD
   └─> Welcome tour
   └─> Create kid profiles from dashboard
   └─> Overview of features
   └─> Quick actions: add child, view reports, adjust settings
```

---

### 👨‍🏫 Teacher Flow (Age 18+, Institutional)

```
4. PRIVACY POLICY (Teacher version)
   └─> Includes school data sharing policies
   └─> FERPA compliance (US schools)
   └─> GDPR compliance (EU schools)

5. TEACHER VERIFICATION
   └─> Institutional email required (e.g., @school.edu)
   └─> Institution name
   └─> Verification code (if provided by admin)
   └─> Backend: POST /pending/teacher-verification

6. ADMIN APPROVAL (if required)
   └─> "Your request is pending approval"
   └─> Email notification when approved
   └─> WHY: Institutional verification to prevent fake teacher accounts

7. TEACHER SIGN-IN (After approval)
   └─> Google OAuth with institutional email
   └─> Backend: POST /teacher/link-pending

8. TEACHER ONBOARDING
   └─> Dashboard tour
   └─> How to create assignments
   └─> How to invite students
   └─> Parent consent requirement explanation

9. TEACHER DASHBOARD
   └─> Create first class/assignment
```

---

### 🎮 Guest/Demo Flow (No Account)

```
4. DEMO DISCLAIMER
   └─> "Try without account - progress won't be saved"
   └─> "No personal data collected in demo mode"
   └─> Clear "Sign up" CTA visible

5. DEMO TUTORIAL (Limited)
   └─> 5-10 minute demo gameplay
   └─> Limited features
   └─> No data persistence

6. CONVERSION PROMPT
   └─> After demo: "Want to save progress? Create account"
   └─> Restart from Language Selection (step 2) to create account
```

---

## 🔄 Corrected Sequence Summary

### 🌍 Universal Steps (All Users)
1. **Splash Screen** (2s)
2. **Language Selection** ⭐ FIRST
3. **Role Selection**

### 👶 Kid Path
4. Parent Verification
5. Privacy Policy (parent views)
6. Granular Consent (parent grants)
7. Parent Sign-In (link account)
8. Parent PIN Setup
9. FTUE Complete → Dashboard (create kid profiles here)

### 👨‍👩‍👧 Parent Path
4. Privacy Policy (parent views)
5. Granular Consent
6. Parent Sign-In
7. Parent PIN Setup
8. FTUE Complete → Dashboard (create kid profiles here)

### 👨‍🏫 Teacher Path
4. Privacy Policy (teacher version)
5. Teacher Verification
6. Admin Approval Wait
7. Teacher Sign-In
8. Teacher Onboarding
9. Teacher Dashboard

---

## 📊 Comparison: Current vs Corrected

| Step | Current Order | Corrected Order | Why Changed |
|------|---------------|-----------------|-------------|
| Language | 6th | **2nd** ⭐ | GDPR: Informed consent requires understanding language FIRST |
| Age | 8th | **3rd** ⭐ | COPPA/GDPR: Age determines legal requirements, must know early |
| Role Selection | 2nd | 3rd (combined with age) | Simplified: age determines role for kids |
| Parent Verification | 3rd | 4th (kids only) | Correct: Before any kid data collection |
| Privacy Policy | 4th | 5th (after role known) | Can show age-appropriate version |
| Consent | 5th | 6th | Correct: After policy understood |
| Parent Sign-In | ❌ Missing | **7th** ⭐ | NEW: Link pending consent to DB user |
| Create Kid Profile | ❌ Missing | **8th** ⭐ | NEW: Parent creates kid profile |
| Parent PIN | 7th (during FTUE) | **9th** (after profile) | Moved: PIN gates profile access |
| Avatar | 9th | 10th (kid only) | Simplified: Part of kid onboarding |
| Tutorial | 11th | 11th | Same: Last step before playing |

---

## 🚨 Critical Changes Required

### 1. Move Language Selection to STEP 2 (After Splash)
**Priority**: 🔴 CRITICAL - GDPR compliance  
**Impact**: All legal text must be in user's language  
**Implementation**: Update `FTUEFlow.tsx` initial step order

### 2. Move Age Gate to STEP 3 (After Language)
**Priority**: 🔴 CRITICAL - COPPA/GDPR compliance  
**Impact**: Age determines which legal flow to use  
**Implementation**: Add age question before role selection

### 3. Add Parent Sign-In Step (After Consent)
**Priority**: 🔴 CRITICAL - Data persistence  
**Impact**: Without this, parent consent not linked to DB user  
**Implementation**: Already implemented in Phase 1, needs integration

### 4. Add Create Kid Profile Step (After Sign-In)
**Priority**: 🔴 CRITICAL - Kid account creation  
**Impact**: Kids need profiles, not user accounts  
**Implementation**: Already implemented in Phase 2, needs integration

### 5. Move Parent PIN to After Profile Creation
**Priority**: 🟡 MEDIUM - UX improvement  
**Impact**: PIN should gate profile access, not be in main FTUE  
**Implementation**: Move ParentPinSetup to after CreateKidProfile

---

## 📝 Implementation Checklist

### Immediate Changes (Phase 1 Completion)
- [ ] Update `FTUEFlow.tsx` step order:
  ```typescript
  const correctedFlow: FTUEStep[] = [
    'splash',
    'language',      // MOVED UP from position 6
    'role',          // Now happens after age known
    'parent-verification',
    'privacy-policy',
    'consent',
    'parent-signin', // NEW: Link pending consent
    'create-kid-profile', // NEW: Parent creates kid
    'parent-pin',    // MOVED: After profile exists
    'avatar',        // Kid customization
    'tutorial',
    'complete'
  ];
  ```

- [ ] Add age-gate step component
- [ ] Update role selection logic to use age
- [ ] Add parent sign-in step (call `/parent/link-pending`)
- [ ] Add create kid profile step (Phase 2 component)
- [ ] Move parent PIN to after profile creation

### Documentation Updates
- [ ] Update FTUE-plan.md with corrected flow
- [ ] Update PHASE1-parent-ftue.md
- [ ] Update PHASE2-kid-profiles.md
- [ ] Update all phase files with corrected sequence

---

## 🎯 Success Criteria

### Legal Compliance ✅
- [ ] Language selected BEFORE any legal text shown
- [ ] Age known BEFORE consent requested
- [ ] Parent verification BEFORE kid data collection (<13)
- [ ] Clear, specific consent per data use
- [ ] Age-appropriate language for all steps

### Technical Compliance ✅
- [ ] Parent consent linked to DB user (canonical)
- [ ] Kid profiles created (not users)
- [ ] Parent PIN gates profile access
- [ ] No kid data collected before parent consent

### UX Quality ✅
- [ ] Logical flow (language → age → legal → account → play)
- [ ] Minimal steps (don't ask twice for same info)
- [ ] Clear progress indicators
- [ ] Can resume if interrupted

---

## 📚 References

- **COPPA**: 15 U.S.C. §§ 6501–6506 (Children's Online Privacy Protection Act)
- **GDPR**: Regulation (EU) 2016/679, especially Articles 6-8 (Consent), 12-14 (Transparency)
- **UK AADC**: Age Appropriate Design Code (Children's Code), ICO guidance
- **FERPA**: 20 U.S.C. § 1232g (Family Educational Rights and Privacy Act) - for teachers

---

## 🚀 Next Steps

1. **Review this document** with legal team (recommended)
2. **Update FTUEFlow.tsx** with corrected sequence
3. **Test compliance** with each regulation
4. **Update documentation** (all PHASE files)
5. **Implement Phase 1 remaining tasks** (normalized fields, link-pending integration)
6. **Implement Phase 2** (kid profile creation)
7. **Launch with compliant flow** 🎉

**Estimated time to implement corrected flow**: 2-3 days (includes Phase 1 completion + sequence changes)
