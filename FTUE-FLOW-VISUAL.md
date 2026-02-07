# FTUE Visual Flow Diagram (Corrected)

## 🎯 Complete User Journey Map

```
┌─────────────────────────────────────────────────────────────────────┐
│                          APP LAUNCHES                                │
│                    (First Time User)                                 │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │  SPLASH SCREEN │  ⏱️ 2-3 seconds
                    │  ✨ Animation  │  📊 No data collection
                    └────────┬───────┘
                             │
                             ▼
        ╔════════════════════════════════════════════════╗
        ║  STEP 1: LANGUAGE SELECTION ⭐ CRITICAL       ║
        ║  🌍 Flag-based visual selection                ║
        ║  📝 NO text (just country names)              ║
        ║  ⚖️  GDPR: Must understand legal text         ║
        ║  💾 Store: localStorage (temporary)           ║
        ╚════════════════════════════════════════════════╝
                             │
                             ▼
        ╔════════════════════════════════════════════════╗
        ║  STEP 2: AGE GATE ⭐ CRITICAL                 ║
        ║  🎂 "How old are you?"                        ║
        ║  • <13 → Kid path (COPPA protected)          ║
        ║  • 13-17 → Teen path (simplified parent)     ║
        ║  • 18+ → Adult path (Parent/Teacher)         ║
        ║  ⚖️  Age determines legal requirements         ║
        ╚════════════════════════════════════════════════╝
                             │
                ┌────────────┼────────────┐
                │            │            │
                ▼            ▼            ▼
         ┌──────────┐ ┌──────────┐ ┌──────────┐
         │   KID    │ │  PARENT  │ │ TEACHER  │
         │  (<13)   │ │  (18+)   │ │  (18+)   │
         └────┬─────┘ └────┬─────┘ └────┬─────┘
              │            │            │
              └────────────┴────────────┘
```

---

## 👶 KID PATH (<13 years old)

```
┌─────────────────────────────────────────────────────────────────┐
│  AGE DETECTED: UNDER 13                                         │
│  ⚠️  COPPA COMPLIANCE REQUIRED                                  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  STEP 3: PARENT VERIFICATION ⭐           ║
        ║  👨‍👩‍👧 "We need a parent to continue"      ║
        ║  📧 Collect PARENT email only             ║
        ║  ✉️  Send verification email              ║
        ║  ⚖️  COPPA: Before ANY kid data collection ║
        ║  🔗 Parent clicks link → returns to app   ║
        ╚═══════════════════════════════════════════╝
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 4: PRIVACY POLICY (Parent views)    │
        │  📄 Plain language, <13 version           │
        │  👀 Parent reads on behalf of child       │
        │  ☑️  "I understand" checkbox              │
        │  📱 Displayed in selected language        │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 5: GRANULAR CONSENT (Parent grants) │
        │  ✅ Learning analytics (REQUIRED)         │
        │  📊 Weekly progress reports (Optional)    │
        │  🏫 Share with school (Optional)          │
        │  🤖 Future AI features (Optional)         │
        │  ⚖️  GDPR: Specific, informed consent      │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  STEP 6: PARENT SIGN-IN ⭐ NEW            ║
        ║  🔑 Google OAuth popup                    ║
        ║  🔄 Link pending consent to DB user       ║
        ║  📡 POST /api/v1/parent/link-pending      ║
        ║  💾 Create canonical parent user record   ║
        ╚═══════════════════════════════════════════╝
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  STEP 7: CREATE KID PROFILE ⭐ NEW        ║
        ║  👤 Parent enters kid's name              ║
        ║  🎂 Confirm age (already have it)         ║
        ║  🎨 Select avatar                         ║
        ║  ❌ NO email/phone for kid                ║
        ║  📡 POST /api/v1/profiles                 ║
        ║  💾 Profile linked to parent user_id      ║
        ╚═══════════════════════════════════════════╝
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 8: PARENT PIN SETUP                 │
        │  🔢 4-digit PIN                           │
        │  🔒 Stored locally (never server)         │
        │  🛡️  Gates access to parent settings      │
        │  💾 localStorage only                     │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 9: KID ONBOARDING (Kid takes over)  │
        │  🎨 Avatar customization (if needed)      │
        │  🎮 Quick tutorial (3-5 minutes)          │
        │  🎯 Interactive game intro                │
        │  🎉 Fun, age-appropriate language         │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  ✅ FTUE COMPLETE - START PLAYING         ║
        ║  🎮 Kid can access games                  ║
        ║  📊 Data collection begins (with consent) ║
        ║  🔒 Parent controls active                ║
        ╚═══════════════════════════════════════════╝
```

---

## 👨‍👩‍👧 PARENT PATH (18+ years old)

```
┌─────────────────────────────────────────────────────────────────┐
│  AGE DETECTED: 18+                                              │
│  ROLE: PARENT                                                   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 3: PRIVACY POLICY (Parent reads)    │
        │  📄 Adult version, full detail            │
        │  🔍 What data collected, how used         │
        │  🔒 Data storage, sharing policies        │
        │  ⚖️  Rights: access, delete, export        │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 4: GRANULAR CONSENT (Self)          │
        │  📧 Marketing emails (Optional)           │
        │  📊 Analytics (Required for app)          │
        │  🤝 Share with partners (Optional)        │
        │  ⚖️  GDPR: Specific consent per purpose    │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  STEP 5: PARENT VERIFICATION & SIGN-IN    ║
        ║  📧 Email verification                    ║
        ║  🔑 Google OAuth sign-in                  ║
        ║  📡 POST /api/v1/parent/link-pending      ║
        ║  💾 Create parent user in DB              ║
        ╚═══════════════════════════════════════════╝
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  STEP 6: CREATE FIRST KID PROFILE         ║
        ║  👤 Kid's name, age, avatar               ║
        ║  📡 POST /api/v1/profiles                 ║
        ║  🔗 Linked to parent user_id              ║
        ╚═══════════════════════════════════════════╝
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 7: PARENT PIN SETUP                 │
        │  🔢 4-digit PIN (local storage)           │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  ✅ FTUE COMPLETE - PARENT DASHBOARD      ║
        ║  👪 View kid profiles                     ║
        ║  📊 Access reports                        ║
        ║  ⚙️  Manage settings                       ║
        ║  ➕ Add more kids                         ║
        ╚═══════════════════════════════════════════╝
```

---

## 👨‍🏫 TEACHER PATH (18+ years old, Institutional)

```
┌─────────────────────────────────────────────────────────────────┐
│  AGE DETECTED: 18+                                              │
│  ROLE: TEACHER                                                  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 3: PRIVACY POLICY (Teacher version) │
        │  📄 School data sharing policies          │
        │  🏫 FERPA compliance (US)                 │
        │  ⚖️  GDPR compliance (EU)                  │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  STEP 4: TEACHER VERIFICATION             ║
        ║  🏫 Institutional email (@school.edu)     ║
        ║  🏛️  Institution name                      ║
        ║  🔐 Verification code (optional)          ║
        ║  📡 POST /api/v1/pending/teacher-verification ║
        ╚═══════════════════════════════════════════╝
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 5: ADMIN APPROVAL (if required)     │
        │  ⏳ "Pending approval"                    │
        │  ✉️  Email when approved (within 24h)     │
        │  🛡️  Prevents fake teacher accounts        │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  STEP 6: TEACHER SIGN-IN (After approval) ║
        ║  🔑 Google OAuth (institutional email)    ║
        ║  📡 POST /api/v1/teacher/link-pending     ║
        ╚═══════════════════════════════════════════╝
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  STEP 7: TEACHER ONBOARDING               │
        │  📚 Dashboard tour                        │
        │  📝 Create assignments guide              │
        │  👥 Invite students process               │
        │  ⚠️  Parent consent requirement explained  │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  ✅ FTUE COMPLETE - TEACHER DASHBOARD     ║
        ║  🏫 Create classes                        ║
        ║  📝 Assign homework/games                 ║
        ║  📊 View student progress                 ║
        ║  👨‍👩‍👧 Request parent consent              ║
        ╚═══════════════════════════════════════════╝
```

---

## 🎮 GUEST/DEMO PATH (No Age Restriction)

```
┌─────────────────────────────────────────────────────────────────┐
│  USER CLICKS: "Try Demo" or "Play as Guest"                    │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  DEMO DISCLAIMER                          │
        │  ⚠️  "Progress won't be saved"            │
        │  🔒 "No personal data collected"          │
        │  ✅ "Sign up" CTA visible                 │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ┌───────────────────────────────────────────┐
        │  DEMO TUTORIAL (Limited)                  │
        │  ⏱️  5-10 minutes gameplay                │
        │  🎮 Limited features                      │
        │  💾 No data persistence                   │
        │  🎯 Showcase core mechanics               │
        └─────────────────┬─────────────────────────┘
                         │
                         ▼
        ╔═══════════════════════════════════════════╗
        ║  CONVERSION PROMPT                        ║
        ║  💾 "Want to save progress?"              ║
        ║  🔐 "Create account to continue"          ║
        ║  🔄 Restart from Language Selection       ║
        ╚═══════════════════════════════════════════╝
```

---

## 🔄 Sequence Comparison: OLD vs NEW

### ❌ OLD (Non-Compliant) Flow
```
1. Splash
2. Role Selection        ← Age unknown, wrong
3. Parent Verification
4. Privacy Policy        ← Wrong language possible
5. Consent               ← User may not understand
6. Language Selection    ← TOO LATE! ⚠️
7. Parent PIN            ← Wrong place
8. Age Selection         ← TOO LATE! ⚠️
9. Avatar
10. Parent Setup
11. Tutorial
```

### ✅ NEW (Compliant) Flow
```
1. Splash
2. Language Selection    ← FIRST! ⭐
3. Age Gate              ← SECOND! ⭐
4. Role (inferred)       ← Based on age
5. Parent Verification   ← Before kid data
6. Privacy Policy        ← In correct language ✓
7. Consent               ← User understands ✓
8. Parent Sign-In        ← NEW: Link to DB ⭐
9. Create Kid Profile    ← NEW: Parent creates ⭐
10. Parent PIN           ← Correct place ✓
11. Kid Onboarding       ← Avatar, tutorial
```

---

## 📊 Data Collection Timeline

### 🔒 Before Consent (No Personal Data)
- ✅ Language preference (session only)
- ✅ Age range (session only)
- ❌ NO names, emails, or identifiers

### 🔓 After Parent Consent
- ✅ Parent email (verified)
- ✅ Kid's first name (no surname)
- ✅ Kid's age
- ✅ Avatar choice
- ✅ Game progress, scores
- ✅ Learning analytics

### 🚫 Never Collected from Kids
- ❌ Email address
- ❌ Phone number
- ❌ Location/GPS
- ❌ Full name
- ❌ School/address

---

## 🎯 Key Compliance Points

### ✅ COPPA (USA <13)
- Parent verification BEFORE kid data collection
- No email/phone from kids
- Verifiable parental consent
- Clear privacy notice

### ✅ GDPR (EU All Ages)
- Language choice FIRST (informed consent)
- Age-based flow (different rules <16 vs 16+)
- Granular, specific consent
- Right to access, delete, export

### ✅ UK AADC (<18)
- Age determined early (age-appropriate design)
- Privacy settings high by default
- No nudge techniques
- Age-appropriate language

---

## 🚀 Implementation Priority

### 🔴 CRITICAL (Must Fix)
1. Move Language to Step 2
2. Move Age Gate to Step 3
3. Add Parent Sign-In step
4. Add Create Kid Profile step

### 🟡 IMPORTANT (Should Fix)
5. Move Parent PIN to after profile
6. Update privacy policy versions (age-based)
7. Add teacher verification flow

### 🟢 ENHANCEMENT (Nice to Have)
8. Add demo/guest flow
9. Add resume-from-interruption
10. Add progress indicators

---

**This corrected flow ensures full compliance with COPPA (US), GDPR (EU), and UK AADC while providing an optimal user experience.**
