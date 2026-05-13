# FTUE Flows — Per Persona
**Status:** Active Design | **Sprints:** 3 (Parent), 4 (Teacher)

---

## Routing Architecture

```
/ftue                    → FTUEEntry (choose path)
/ftue/demo/kid           → DemoKid flow      (no auth)
/ftue/demo/parent        → DemoParent flow   (no auth)
/ftue/demo/teacher       → DemoTeacher flow  (no auth)
/ftue/demo/complete      → Conversion screen (no auth)
/ftue/parent/*           → Parent FTUE       (auth mid-flow)
/ftue/teacher/*          → Teacher FTUE      (auth mid-flow)
/parent                  → ParentDashboard   (auth required — real profile must exist)
/teacher                 → TeacherDashboard  (auth required — real profile must exist)
```

> **Rule:** No route navigates to `/parent` or `/teacher` without confirmed Firebase auth AND a real profile in MariaDB. Demo users never reach these routes via FTUE completion.

---

## Parent FTUE — Real Account (8 Steps)

| Step | Screen | What Happens | Data Written |
|---|---|---|---|
| 1 | Value proposition | 30-second animated preview of a populated dashboard. No form. No friction. | Nothing |
| 2 | GDPR consent (EU) | Three layers: Essential (required) / Analytics (toggle off) / AI Insights (toggle off). Plain language. Consent written to IndexedDB **before any other data**. | `consentStore` (IndexedDB) |
| 3 | Account creation | Email / Google / Phone. If offline: queued for sync. Progress not lost. | Firebase Auth + SyncQueue |
| 4 | Child profile | Nickname or name, age band, language, avatar. Privacy note shown. | `localStorage` → SyncQueue |
| 5 | Preview dashboard | "Here is what you'll see after [Child]'s first session." Synthetic preview. Clearly labelled. | Nothing |
| 6 | Hand device to child | "Hand your phone to [Name]." Screen transitions to child-first design. | Nothing |
| 7 | Child first session | 3 real questions. Regulation anchor mandatory. Bloom gated by age. TTS fires for ages 3–7. | `sessionStore` + `masteryStore` |
| 8 | Parent WOW moment | Dashboard populated with first real data. "Look what [Name] just showed us." | Nothing new |

### GDPR Rules for EU/Italy Parents

- GDPR banner fires **before any data collection** — including the child's name
- Essential consent alone = local storage only (no cloud sync)
- Cloud sync is blocked until analytics consent given
- User can withdraw consent at any time → withdrawal triggers local-only mode
- `consentVersion` and `locale` recorded at consent time

### Offline Resilience

- All FTUE writes go to `localStorage` + `IndexedDB` first
- `SyncQueue` holds writes for MariaDB
- Reconnect triggers automatic flush
- FTUE completion blocked if consent not durably written to IndexedDB

---

## Teacher FTUE — Independent vs School

### Step 1 — Path Selection (branching point)
> "Are you setting up for a school or independently?"

**Independent path:**
- Auto-creates personal workspace (e.g., "Maria's Tutoring")
- User sees label: **"Your workspace"** — never the word "school"
- Data model: workspace with teacher as both owner and only member

**School path:**
- Enter school name OR join with school code provided by SchoolAdmin
- Valid code → teacher linked to school → teacher sees school dashboard

### Step 2 — Class Setup
- Add students: manual entry (V1), CSV import (V1), class code (V1)
- Age band set per class (not per individual student)
- No student email collected for ages under 13

### Step 3 — Teacher WOW Moment *(target: visible within 3 minutes of FTUE start)*
- Simulated class of 6–8 synthetic children mid-session
- Heatmap animates as if responses are coming in live
- One data point explicitly labelled: **"IEP evidence"**
- "This is a preview" label always visible

### Step 4 — Dashboard Orientation
- 3-step tooltip tour
- Highlight: "This is where you'll find IEP evidence"
- CTA: "Explore your class dashboard" or "Invite first student now"

### Step 5 — Invite Students
- Class code generated
- Share via: copy link, QR code, email (teacher's choice)
- Students join with code — no student email required under 13

### Parent Add-On Upsell (Teacher + Parent)
> **Rule:** Show the parent add-on upsell **only when the teacher switches to parent mode**. Never during teacher FTUE. Never at school.

The psychological reason: at school, professional identity is active ("the school should cover this"). At home in parent mode, parent identity is active ("I want this for my child"). Wrong context = no conversion.

---

## FTUE State Machine

```
States:
  IDLE
  DEMO_KID_PERSONALISE
  DEMO_KID_CHARACTER
  DEMO_KID_REGULATE
  DEMO_KID_SESSION          (substates: Q1, Q2, Q3, REFLECTION_GATE)
  DEMO_KID_INSIGHT
  DEMO_KID_CONVERSION
  DEMO_KID_LOCAL_ONLY       (ongoing, 7-day window)
  DEMO_PARENT_DASHBOARD
  DEMO_TEACHER_DASHBOARD
  REAL_PARENT_VALUE_PROP
  REAL_PARENT_GDPR_CONSENT
  REAL_PARENT_AUTH
  REAL_PARENT_CHILD_PROFILE
  REAL_PARENT_CHILD_FTUE    (hand device to child)
  REAL_PARENT_COMPLETE
  REAL_TEACHER_PATH_SELECT
  REAL_TEACHER_WORKSPACE
  REAL_TEACHER_CLASS_SETUP
  REAL_TEACHER_WOW_MOMENT
  REAL_TEACHER_INVITE
  REAL_TEACHER_COMPLETE

Transitions:
  IDLE → DEMO_KID_PERSONALISE          (on "Try it first")
  IDLE → REAL_PARENT_VALUE_PROP        (on "I'm a Parent")
  IDLE → REAL_TEACHER_PATH_SELECT      (on "I'm a Teacher")
  DEMO_KID_CONVERSION → REAL_PARENT_AUTH  (on "Save progress" → creates account)
```

### Persistence per State

| State | Written to localStorage | Written to IndexedDB |
|---|---|---|
| DEMO_KID_PERSONALISE | `demo:kid.name`, `demo:kid.ageGroup` | — |
| DEMO_KID_SESSION (each answer) | `demo:kid.sessions[].answers` | `demo:kid` backup |
| REAL_PARENT_GDPR_CONSENT | `ftue:draft` | `consentStore` (**required before proceeding**) |
| REAL_PARENT_AUTH | `ftue:draft` | `ftue:draft:v1` |
| REAL_PARENT_CHILD_PROFILE | `ftue:draft` | `ftue:draft:v1` |
| REAL_PARENT_COMPLETE | `ftue:completed` | `ftue:completed:v1` |

### Recovery Rule

On page load, FTUE checks `ftue:draft:v1` (IndexedDB first, localStorage fallback). If a draft exists at a non-trivial step (not splash/language/role), the flow resumes from that step. The user sees: "Welcome back — let's continue where you left off."
