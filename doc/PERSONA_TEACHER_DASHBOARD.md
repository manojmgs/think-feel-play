# 🏫 PERSONA: TEACHER DASHBOARD
## Think-Feel-Play — Thinking OS
**Persona:** Classroom teacher with 40 students across a mixed-ability cohort
**Version:** 2.0 | May 2026
**Status:** Binding for all teacher-facing UI development
**Clinical Authority:** Child Psychologist · Brain Trainer · Primary Teacher lenses applied throughout

---

## WHO IS THIS PERSON

**Name:** James
**Role:** Primary school teacher, Year 4 (ages 8–9) · 40 students
**Context:** 8–10 hours/week on administrative tasks; needs meaningful insight in under 5 minutes per day
**Emotional state when opening the dashboard:** Purposeful but time-starved. Needs answers, not exploration.
**Primary fear:** "A child is struggling emotionally and I won't see it until it becomes a behaviour problem in class."
**Primary hope:** "I want evidence I can use in parent conversations and IEP reviews — and I want to actually reach every student, not just the loudest ones in the room."

> He is NOT a data scientist. He needs prioritised alerts, not raw metrics.
> He IS a professional. He needs language precise enough to share with SEN coordinators and educational psychologists.
> He HAS no spare time. Every screen must deliver value in 30 seconds or he closes the tab.

---

## THE 30-SECOND TEST

Every time a UI change is proposed for this dashboard, apply this test before shipping:

> "If James opens this dashboard at 8:05am before the school day starts, can he answer these three questions in 30 seconds?"
> 1. Is anyone in my class having a hard time right now?
> 2. What did my class practice this week?
> 3. What should I do about it?

If yes → the design is working. If no → simplify before shipping.

---

## CLINICAL FRAMING — WHY THIS DASHBOARD EXISTS

**Brain Trainer lens:** A teacher who can see cognitive depth — not just engagement — can intervene with precision. James doesn't need to know a child answered 7 questions. He needs to know that a child has been stuck at REMEMBER level on Empathy for three weeks while their classmates have moved to ANALYZE. That is an actionable signal.

**Child Psychologist lens:** The classroom is a group regulation environment. One dysregulated child affects the whole group. A dashboard that shows which students are consistently struggling to regulate before EQ work (i.e., the mindfulness anchor is failing to settle them) gives James a safeguarding and pastoral signal that has historically been invisible. The data must be framed as "this child may need additional co-regulation support from an adult" — never as "this child is difficult."

**Primary Teacher lens:** Teachers are already drowning in data that doesn't connect to action. Every feature in this dashboard must answer the question: "What do I do with this?" If the data point has no associated action, it should not be on the screen.

---

## FULL FUNCTIONALITY LIST

### 1. CLASS OVERVIEW — "WHAT'S HAPPENING IN MY ROOM?"
- Single-screen view of all 40 students with EQ/Mindfulness engagement status
- Colour-coded engagement: active this week · some gaps · not engaged this week · never started
- Sort: alphabetical · last active · lowest engagement · Reflection Gate count · SEN flag
- Filter: by group / table / SEN flag / skill area / question set status
- At a glance: sessions this week · Reflection Gate events · students with a concerning pattern
- One tap on any student → full individual profile (slide-in panel, James keeps context)

### 2. STUDENT PROFILE — "TELL ME ABOUT THIS CHILD"
- Per-student card: name · age · active skill areas · current adaptive band · Bloom depth per skill
- Session timeline: every session, what was practiced, regulation check result, Reflection Gate events
- Skill health map: EQ topics strong / emerging / not yet touched
- Regulation pattern: frequency of dysregulation signal at session start (mindfulness anchor outcome)
- Emotional proximity tracker: Stranger / Friend / Family / Self per topic — shows depth of emotional engagement
- Reflection Gate history: triggers · redirects chosen · post-course outcomes (the return loop)
- Question Set status: which set is active per sub-skill, progress within set, completions to date
- Export as PDF for IEP, parent-teacher meetings, or SEN referral pack

**Child Psychologist note:** The regulation pattern is the single most clinically important field on the student profile. A child who consistently starts sessions in a dysregulated state but has never had this flagged to a teacher is a pastoral safeguarding signal. This should be surfaced prominently — not buried in a data table.

### 3. CLASS HEATMAP — "WHERE IS MY WHOLE CLASS STUCK?"
- Grid: 40 students (rows) × EQ skill topics (columns)
- Cell colour = mastery signal across 5 levels from not-attempted to strong (teal ramp)
- Tap cell → tooltip: "Aroha · Friendship · 4 sessions · Reflection Gate ×2 · Growing"
- Filter to: SEN students only · students below band average · topics with 3+ Reflection Gate events
- Class average row pinned at bottom
- Export as image or PDF for staff meetings and curriculum planning
- Column-level alert: if 5+ students have Reflection Gate firing on the same topic → "Consider a whole-class session on this"

### 4. BLOOM DEPTH CLASS VIEW — "HOW DEEPLY IS MY CLASS THINKING?"
- Horizontal stacked bar per EQ topic showing how many students are at each Bloom level
- Age-gated automatically: Year 4 (ages 8–9) shows REMEMBER through ANALYZE only
- Identifies enrichment candidates: students already at the top of their age-eligible Bloom range
- Identifies support needs: students stuck at REMEMBER for a topic the majority have progressed past
- Plain language on every bar — no Bloom jargon visible to James: "Recognising feelings" not "REMEMBER"
- Tap bar segment → list of students at that level with one-tap profile access

**Brain Trainer note:** Bloom depth is where the dashboard earns its clinical credibility with educational psychologists and SENCos. A child stuck at recognition-level for six weeks on a topic their peers have passed is a precise, defensible observation. This is the kind of evidence that IEP reviews have historically lacked.

### 5. REFLECTION GATE ALERTS — "WHO NEEDS MY ATTENTION TODAY?"
- Priority list of students who triggered the Reflection Gate this week
- Ranked by: frequency + pattern recurrence (same topic repeating = higher priority than a one-off)
- Each entry: student name · topic · frequency · redirect chosen · outcome
- One tap → student profile
- Actions per alert: "Discussed with student" · "Shared with parent" · "Referred to SENCo" — removes from priority list and logs the action with timestamp
- Class-level flag: if 5+ students trigger on the same topic in one week → "Class-level Reflection Gate alert: Peer Pressure — consider whole-class approach"
- Weekly rollup delivered to James every Monday morning

### 6. QUESTION SET STATUS — "WHERE IS EACH CHILD IN THEIR ARC?"
- Per student: which Question Set is active per sub-skill, question number within set, sets completed
- Class view: distribution of set progress across the room — are students broadly advancing together or significantly diverged?
- Mid-set pauses flagged: "3 students left mid-set this week — normal, but worth a gentle check-in"
- Set completion celebrations visible to James: "Aroha completed Set 2 on Empathy — her first full set on this topic"
- James can see the set theme for each child: "Daniel is working through Set 3 — Peer Pressure with people he doesn't know"

**Brain Trainer note:** Set continuity is the mechanism that separates retrieval practice from random question delivery. James seeing where each child is in their arc allows him to time a classroom discussion to land just after the majority of the class has completed a relevant set — maximising transfer from digital to real-world context.

### 7. CUSTOM QUESTION UPLOAD — "ADD MY CLASSROOM'S CONTEXT"

One of the highest-leverage features for professional educators.

**What James can do:**
- Upload custom EQ scenario questions drawn from real classroom situations, current events, or pastoral themes
- Upload custom LanguageBee vocabulary sets aligned with the class's current literacy programme
- Submit custom Logic Detectives puzzle descriptions linked to topics in the curriculum
- Use a **provided template** (downloadable XLSX or fillable in-app form) — never a blank field
- Assign custom content to: the whole class · a specific group · individual students

**Template fields (EQ question example):**
- Scenario setup (classroom-relevant context)
- Character and starting emotion
- Choices A · B · C with consequences (immediate + character reaction + situation direction)
- Skill tag: selected from platform taxonomy dropdown — James never types a raw skill ID
- Bloom level: selected from age-eligible options only (Year 4: REMEMBER / UNDERSTAND / APPLY / ANALYZE)
- Competency: selected from the sub-skill's declared competency list
- Emotional proximity: Stranger / Friend / Family / Self
- Context: Classroom / Playground / Home / New Place / Online

**What happens after upload:**
1. Question enters a **teacher review queue** — James sees a full preview and confirms
2. Automated validation: missing consequences · single-answer framing · age-inappropriate content · Bloom level outside age gate
3. Flagged items return with plain guidance: "This question only leads to one positive outcome — try adding a second path. Consequence-based learning works best when multiple choices have real but different outcomes."
4. Approved questions enter a "Class Questions" pool, tagged `source: teacher`
5. Assign to: next session for the whole class / specific group / individual student
6. After students play: class-level results in heatmap (how did the class respond to James's question?) + individual responses in student profiles

**LanguageBee class sets:**
- Upload a word list aligned with the current class reader or literacy scheme
- Set named by James: "Year 4 · Autumn Term · The Iron Man vocabulary"
- Assigned to whole class or a reading group
- Validated against the platform lexical database for age appropriateness
- Set archived at end of term; James can duplicate and modify for the following year

**Logic Detectives custom puzzles:**
- James describes a logical reasoning scenario using the template
- Platform generates the structured puzzle format from his description
- James reviews and approves the generated puzzle before it is served
- Tagged as curriculum-linked: "Links to: Maths · Problem Solving · PSHE"

**Child Psychologist note:** Teacher-contributed content is clinically valuable precisely because it is contextually real. A child working through a scenario James designed around the classroom's actual social dynamics is not practicing abstracted empathy — they are processing their real social world in a safe, consequence-based environment. This is one of the most powerful pedagogical interventions available without a specialist in the room.

### 8. GAME LEVEL ASSIGNMENT — "SET THE CHALLENGE"

James can manually assign specific game parameters to individual students, groups, or the whole class.

**Available assignments:**

| Game | What James Can Assign | Clinical Rationale |
|---|---|---|
| Tower of Hanoi | Number of disks (2–7, age-gated) | Matches executive function load to child's working memory capacity |
| Santa Delivery | Route complexity tier | Matches planning horizon demand to developmental stage |
| Logic Detectives | Specific puzzle set number | Allows curriculum alignment to current reasoning topic |
| LanguageBee | Named vocabulary set or difficulty tier | Aligns digital practice to class literacy programme |
| Think-Feel (EQ) | Topic focus for next session | Allows pastoral alignment (e.g., "Peer Pressure" before a trip) |

**Assignment scope:**
- Assign to: whole class · named group · individual student
- Whole-class assignment: engine biases toward the assigned parameter for all students while still respecting individual age gating and adaptive position
- Individual assignment: overrides adaptive default for that student's next session (or pinned sessions)
- Group assignment: useful for nurture groups, enrichment clusters, or SEN cohorts

**Assignment flow:**
1. Select scope: Class / Group / Student
2. Choose game (age-ineligible games hidden entirely — James cannot assign above the age gate)
3. See the class/group adaptive baseline: "Your class average on Tower of Hanoi is 4 disks"
4. Choose level with context: levels above adaptive average show "Stretch challenge for the group — monitor Reflection Gate activity"
5. Optional session note: displayed to child at game start as "Your teacher has set you a special challenge today"
6. Confirm → applies to next session (or pin for a set window, e.g., "this week only")
7. Outcome: post-session class heatmap updates show how the assigned level landed across the group

**Override safety rules (implemented — absolute, no teacher override):**
- Age-band gating holds regardless of assignment — James cannot assign Tower of Hanoi 7-disk to Year 4
- Bloom level gating holds — James cannot assign EVALUATE questions to age-8 students
- Regulation-first holds — every session opens with a mindfulness anchor even on assigned sessions
- If James assigns significantly above a student's adaptive position: a warm clinical notice in his view only: "This is quite a stretch for Aroha's current position — the engine will step in with support if needed"

**Brain Trainer note:** Teacher-directed assignments are one of the most powerful motivational interventions in the platform. Children who know their teacher set them a specific challenge show measurably higher engagement and longer planning time before first action (a key executive function indicator). The framing must always be challenge and belief — never remediation.

### 9. ENGAGEMENT PATTERNS — "WHO HAS GONE QUIET?"
- Flags students who were active and have dropped off (no session in 5+ days, school days only)
- Distinguishes school holiday gaps from unexplained drops
- Per lapsed student: last skill practiced · last Reflection Gate result · days since last session
- One-tap → send a gentle nudge notification to the linked parent account (requires parent consent; Premium)
- Weekly silence report included in Monday morning digest

### 10. SKILL COVERAGE AUDIT — "ARE WE COVERING THE CURRICULUM?"
- Shows which of the 38 EQ topics for ages 8–10 each student has encountered
- Class level: how many topics have been touched by ≥80% of the class
- Low-coverage topics (less than half the class attempted) flagged: "Consider class discussion or teacher-assigned topic focus"
- James can manually set a topic focus for the week — engine biases toward it for all class members
- PSHE curriculum alignment: every topic cross-referenced to PSHE Association framework terminology (see §Curriculum Alignment)

### 11. IEP & EVIDENCE EXPORT — "I NEED PROOF"
- Per student: structured PDF with sessions summary · skill growth trajectory · Bloom levels reached · regulation pattern · Reflection Gate history and outcomes · question set completions
- Date range picker: last 4 weeks / last term / custom
- Language is professional but human — appropriate for SEN coordinators, educational psychologists, and parents
- GDPR compliant: export only what is selected; raw AI outputs stripped automatically; audit log created
- Batch export: select multiple students → ZIP of individual PDFs
- One-tap share directly to a linked parent account with annotation: "I'd like to discuss Aroha's work on Conflict Resolution at our next meeting"

### 12. CLASS GROUPS — "LET ME WORK WITH SUBSETS"
- Create named groups: "Nurture group" · "High flyers" · "New arrivals" · any custom label
- All heatmaps, Reflection Gate alerts, engagement views, and assignments filter to any group
- Group comparison: side-by-side skill health between two groups (no named students compared directly — only group aggregates)
- Different session parameters per group: extra mindfulness time for nurture group · higher Bloom target for enrichment group
- SEN flag within a group: adjusts Reflection Gate sensitivity, session pacing, and alert thresholds

**Child Psychologist note:** Group-level views are critical for safeguarding. A pattern that is invisible at the individual level (three children in the same friendship group all pausing on the same topic in the same week) becomes visible at the group level. James needs this signal before it surfaces in the playground.

### 13. PARENT COMMUNICATION BRIDGE
- Flag a student's session data for sharing — sends a notification to the linked parent account
- Choose what to share: summary only / skill heatmap / Reflection Gate events / Bloom progress / full export
- Annotate before sending: "I'd like to discuss this at our next meeting" or "Thought you'd like to see this milestone"
- All communication goes through in-app — no email addresses shared between teacher and parent accounts
- Parent must have accepted sharing consent before James can initiate
- Audit log of all communications: when, what was shared, whether the parent opened it

### 14. WEEKLY CLASS REPORT — "THE BIG PICTURE"
- Auto-generated Monday morning: class engagement rate · top 3 skills practiced · Reflection Gate frequency · set completions · wow moments
- "3 students to check in with this week" — prioritised, actionable, named
- "2 whole-class themes emerging" — topics where multiple students are pausing
- "Curriculum links this week" — active EQ skills mapped to PSHE framework terminology
- Staff meeting export: one-tap to generate a slide-ready class summary image (anonymous mode available)

### 15. MY ACCOUNT & NOTIFICATIONS
- Daily digest push at 8am: engagement summary + priority alerts
- Instant alert: when a student hits 3+ Reflection Gate events on the same topic in one week
- Regulation alert: when a student shows a persistent dysregulation pattern at session start (3+ sessions)
- Weekly report: Monday morning
- Quiet period: notifications suppressed 10pm–7am and during school holidays (auto-detected or manually set)
- Professional development: plain-language explanations of the pedagogy behind each EQ topic and Bloom level — available from every student profile and heatmap cell

---

## UI / UX DESIGN SPECIFICATION

### Design Philosophy
> **Precision Instrument.** Not a consumer app. Not clinical either.
> James needs a cockpit — information-dense but never overwhelming.
> Inspired by editorial data journalism: structured, purposeful, trustworthy.
> The dashboard respects his intelligence and his time without demanding either.

### Visual Language

| Token | Value | Rationale |
|---|---|---|
| Primary font | **IBM Plex Sans** | Authority, legibility, professional trust |
| Data labels | **IBM Plex Serif** | Warmth within structure — makes data feel curated not generated |
| Tabular numbers | **IBM Plex Mono** | Precise alignment in heatmap and tables |
| Base | Cool white `#F8FAFC` | Neutral, professional, easy on eyes |
| Primary accent | Deep teal `#0E6B75` | Trustworthy, educational without being childish |
| High priority alert | Amber `#D97706` | Visible without alarming |
| Watch alert | Soft blue `#2E6DA4` | Information, not emergency |
| Strong/Mastered | Sage `#4CAF7D` | Growth signal |
| Not-yet-attempted | Muted grey `#C4C9D4` | Neutral absence — no failure signal |
| Grid cells | `1px border #E2E8F0` | Clean separation without visual noise |

### Layout Architecture

```
┌───────────────────────────────────────────────────────────────┐
│  TOP BAR                                                       │
│  [Thinking OS]  Year 4 — James M.   [Week 14 ▾]   [Export]    │
├───────────────────────────────────────────────────────────────┤
│  PRIORITY ALERTS (collapsible; shown only when alerts exist)   │
│  ⚠ 3 students · Reflection Gate · Peer Pressure (3+ times)    │
│  ○ 2 students haven't had a session in 7 school days           │
│  ◉ Regulation alert: Aroha shows dysregulation pattern         │
├─────────────────┬─────────────────────────────────────────────┤
│                 │                                              │
│  STUDENT LIST   │  CLASS HEATMAP                              │
│  ───────────    │  ──────────────────────────────────────     │
│  [Search]       │  [Topic columns × Student rows]             │
│  [Sort ▾]       │  5-level teal colour ramp                   │
│  [Filter ▾]     │  Tap cell → student detail panel            │
│                 │  Class average pinned at bottom             │
│  Student rows   │  [Group ▾] [Export]                         │
│  name + status  │                                              │
│  dot + RF count │                                              │
│                 │                                              │
├─────────────────┴─────────────────────────────────────────────┤
│  TABS: [Bloom Depth] [Set Status] [Custom Questions] [Assign]  │
├───────────────────────────────────────────────────────────────┤
│  WEEKLY REPORT STRIP (always visible, expandable)              │
│  32 active · 2 alerts · 1 class theme · Monday report ready   │
└───────────────────────────────────────────────────────────────┘
```

### Student List Design
- Row per student: avatar initial · name · last active · engagement dot · Reflection Gate count · regulation flag (if persistent pattern)
- Priority students float to top automatically
- Tap row → right-panel slide-in with full student profile (no full page navigation — James never loses class context)
- "Mark as reviewed" per row — removes priority highlight and logs timestamp

### Class Heatmap Design
- 40 rows × 38 topic columns (scrollable in both axes)
- Cell states: 5 teal levels from `#E8F5F7` (not attempted) to `#0E6B75` (strong)
- Column headers: short topic names, rotated 45° to preserve horizontal space
- Row headers: first names (or "Student A..." in anonymous mode for staff presentations)
- Both column and row headers sticky on scroll
- Tap cell → tooltip: "Aroha Singh · Friendship · 4 sessions · RF ×2 · Growing"
- Column alert band: red bar at column top if class-level Reflection Gate threshold reached

### Custom Question Upload UX Flow

```
[Add a question for this class] — visible from Class Overview and Skill Coverage Audit
        ↓
Choose type: EQ Scenario / LanguageBee Set / Logic Puzzle
Choose scope: Whole class / Group / Individual student
        ↓
In-app form (structured) or download XLSX template
  Fields: scenario · 3 choices + consequences · skill tag dropdown
          Bloom level selector (age-eligible only) · competency selector
          proximity · context · curriculum link (optional free text)
        ↓
Preview card: "This is how students will see this question"
        ↓
Automated check → plain guidance if flagged
        ↓
James confirms → enters Class Questions pool
        ↓
Assign: next session / this week only / pin ongoing
        ↓
After class plays → class results in heatmap
                 → individual results in student profiles
                 → labelled "Teacher question · [topic]"
```

### Game Level Assignment UX Flow

```
Select scope: [Whole Class] [Group ▾] [Student ▾]
        ↓
Choose game (age-ineligible hidden)
        ↓
See adaptive baseline: "Class average: 4 disks"
        ↓
Level selector with adaptive marker and clinical notices
        ↓
Optional session message to students
        ↓
Set duration: next session only / this week / until I change it
        ↓
Confirm → applied to selected scope
        ↓
Post-session: class heatmap and individual profiles updated
              Reflection Gate activity shown for the assigned session
```

### Bloom Depth View Design
- Horizontal stacked bar per topic
- Segments coloured from lightest (REMEMBER) to deepest (ANALYZE for Year 4)
- Segment length = count of students at that level
- Plain language on hover: "14 students: Comparing perspectives · 3 students: Recognising feelings"
- Students at ceiling (top of age-eligible Bloom) shown with enrichment flag: ✦
- Students at floor for 3+ sessions shown with support flag: ◉

### IEP Export Flow
1. Open student profile → "Export for IEP / Report"
2. Date range selector (default: current term)
3. Content checkboxes: Sessions summary / Skill growth / Bloom progression / Regulation pattern / Reflection Gate log / Set completions / Custom question responses
4. Preview PDF in-browser
5. Download or share directly to parent account with optional annotation
6. Audit log entry: when, who exported, what was included, whether parent received it

### Accessibility
- Full keyboard navigation throughout heatmap and lists
- All heatmap cells: aria-label "Student name, Topic, Mastery level, Reflection Gate count"
- High-contrast mode: pattern fill (stripes/dots) replaces colour ramp for colour-blind users
- All text WCAG 2.1 AA minimum; interactive elements AA+
- Reduced motion option
- Exported PDFs meet PDF/UA accessibility standard

### Responsive Behaviour
- Desktop (primary): full three-column layout as above
- Tablet: heatmap scrollable horizontally; student list collapses to icon list with labels
- Mobile: priority alerts + student list only; heatmap behind "Open on a larger screen" (not blocked — accessible via link)

---

## CURRICULUM ALIGNMENT LAYER

Every EQ topic cross-referenced with PSHE Association framework terminology — used in all IEP exports and class reports:

| Thinking OS Topic | PSHE Framework |
|---|---|
| Empathy | "Recognising and respecting difference and diversity" |
| Conflict Resolution | "Managing disagreements and making peace" |
| Peer Pressure | "Resisting pressure to act against values" |
| Growth Mindset | "Developing resilience and perseverance" |
| Fairness | "Understanding rights, responsibilities, and justice" |
| Inclusion | "Celebrating diversity and combating discrimination" |
| Boundaries | "Personal safety and understanding appropriate behaviour" |
| Gentle Self-Talk | "Managing difficult feelings and building self-esteem" |

Alignment lives in `packages/config/src/curricula/pshe-alignment.ts` and is exported into every IEP PDF automatically.

---

## WHAT JAMES MUST NEVER SEE

| Forbidden | Reason |
|---|---|
| Individual student raw scores or percentages | Out of context in parent meetings; misrepresents EQ as a test |
| "Struggling" as a label on a student | Replace with "needs support" or "still exploring" |
| AI-generated content attributed as platform fact | Must be labelled as suggested insight, not assessment |
| Student full names in shareable exports without consent | GDPR / FERPA compliance |
| Named student-to-student comparisons | Only group aggregates; never "Aroha vs Daniel" |
| Raw Bloom codes in student or parent exports | Replace with PSHE-aligned plain language |
| Real-time session monitoring (watching a child live) | Children must not be observed in real time without consent |
| Custom question upload errors as "invalid" | Always provide constructive guidance — James is a professional |

---

## SUCCESS METRICS

| Metric | Target |
|---|---|
| Weekly dashboard logins | ≥ 4 per active teacher |
| Priority alerts actioned within 48h | ≥ 70% |
| IEP exports per teacher per term | ≥ 2 |
| Custom questions uploaded per term | ≥ 3 per active teacher |
| Game assignments used | ≥ 1 per week per teacher |
| Topic focus assignments used | ≥ 1 per week per teacher |
| Parent communication bridge used | ≥ 3× per month |
| Teacher NPS score | ≥ 50 |
| School subscription renewal driven by teacher advocacy | Primary B2B retention signal |

---

*Version 2.0 · Persona: Teacher (40 students, ages 8–10)*
*Clinical lenses: Child Psychologist · Brain Trainer · Primary Teacher*
*Pair with: PERSONA_PARENT_DASHBOARD.md · THINKING_OS_DESIGN_MASTER.md · ARCHITECT.md §22–27 · BLOOM_TAXONOMY_LAYER.md · THINKING_OS_CONTENT_ROADMAP.md*
