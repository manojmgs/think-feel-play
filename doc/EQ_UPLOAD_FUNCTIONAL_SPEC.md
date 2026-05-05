# EQ Question Upload — Functional Specification

> **Feature:** End-to-End Question Upload UI for the Think-Feel (EQ) Module  
> **Personas:** Admin · Teacher · Parent  
> **Platform:** pequeMente — Thinking OS for ages 3–17  
> **Status:** ✅ Implemented — Phase 1  
> **Date:** May 4, 2026  
> **Pillar:** Emotional Intelligence (EQ)  
> **Companion docs:** `doc/EQ_UPLOAD_TECHNICAL_SPEC.md` · `doc/EQ_QUESTION_UPLOAD_ARCHITECTURE.md` · `doc/EQ_UPLOAD_QA_TEST_PLAN.md`

---

## 1. Purpose & Why This Exists

Children develop emotional intelligence through **consequence-based learning**, not correction-based quizzes. The Think-Feel game presents real social scenarios and asks children to choose what a character will do — they see what happens next, not whether they were "right" or "wrong."

To keep this content rich, culturally relevant, and pedagogically sound, we need educators (teachers), caregivers (parents), and platform managers (admins) to contribute scenarios. However, poorly authored content can:

- Undermine a child's psychological safety (using judgement language)
- Break age-appropriateness rules (showing complex ethics to 3-year-olds)
- Corrupt progress tracking (writing to child data tables prematurely)
- Violate the platform's three-language promise (missing Hindi or Spanish)

This system solves all of those risks with a **guided, validated upload experience** for each persona.

---

## 2. User Personas

### 2.1 Admin
**Who:** Platform operator or content manager.  
**Motivation:** Maintain a high-quality, culturally diverse question bank. Review and approve contributions from teachers and parents.  
**Capabilities:** Full CRUD on all EQ questions, publish immediately without approval step, bulk-approve pending drafts.

### 2.2 Teacher (teacherAdmin / collegeAdmin)
**Who:** Classroom teacher or school content coordinator.  
**Motivation:** Create scenarios relevant to their students' real classroom challenges. Have those scenarios reviewed before appearing in the game.  
**Capabilities:** Create EQ questions → submit for admin review. View own submitted questions. Cannot self-approve.

### 2.3 Parent (parentAdmin)
**Who:** A child's caregiver.  
**Motivation:** Personalise the game with situations from the child's actual life (e.g., "Maya and her little brother argue about the TV remote").  
**Capabilities:** Create EQ questions with age band auto-locked to the child's profile. Cannot change Bloom level or use admin controls. All submissions require admin approval.

---

## 3. What a Question Is (Child Psychology Lens)

A **ConsequenceQuestion** is a social micro-story with four parts:

| Part | What it does for the child | Example |
|------|---------------------------|---------|
| **Scenario** | Activates empathy — puts child in character's shoes | *"Maya is at lunch. Her friend takes her cookie without asking."* |
| **Challenge** | Creates cognitive engagement — "what would you do?" | *"Maya's stomach tightens. What does Maya do?"* |
| **Choices** | Shows 2–5 possible actions the character might take | *"Says how she feels" / "Grabs it back" / "Walks away"* |
| **Consequence** | For each choice: what happens next — no praise, no blame | *"Her friend apologises. They both feel better."* |
| **Reflection** | (Ages 8+) Metacognition prompt to surface the insight | *"What did you notice about which choice changed things most?"* |

### 3.1 What Is NEVER Shown to the Child
- Which choice was "correct"
- A score, points, stars, or progress percentage
- The word "Wrong", "Incorrect", "Bad choice", or "Game Over"
- `qualityRank` or `thinkingPattern` (internal pedagogy data only)

---

## 4. Feature Walkthrough by Persona

### 4.1 Admin Workflow

```
Admin opens AdminPanel
  └── Clicks "🧠 EQ Questions" tab
      ├── List View: shows all pending drafts + own questions
      │   └── EQAdminApprovalQueue
      │       ├── Table: sub-skill | age | creator | date
      │       ├── Preview button → game-card preview dialog
      │       ├── Approve button → publishes immediately
      │       ├── Reject button → dialog for reason, keeps as draft
      │       └── Bulk approve checkbox + "Approve Selected" button
      │
      └── Create button → EQQuestionUploadWizard (5 steps)
          └── On submit: "Publish Now" → status = active immediately
```

### 4.2 Teacher Workflow

```
Teacher opens AdminPanel → Education tab → EQ Questions tab
  └── Sees empty state: "Questions you create appear here after approval"
      └── Clicks "Create EQ Question"
          └── EQQuestionUploadWizard (5 steps)
              └── On submit: "Submit for Review" → status = draft
                  └── Toast: "Your question is pending admin approval"
```

**Teacher information prompts displayed during creation:**
- "Your question will be reviewed before students see it"
- "All three languages (English, Hindi, Spanish) are required"
- "Never use correct/incorrect labels — use consequences, not judgment"

### 4.3 Parent Workflow

```
Parent navigates to /parent/eq-upload?childId={id}
  └── ParentEQQuestionForm landing screen
      ├── Explainer: "No right or wrong answers"
      ├── Explainer: "Age-matched to {childName}'s profile"
      ├── Explainer: "{childName}'s progress is safe (drafts have no effect)"
      └── "Start Creating" button
          └── EQQuestionUploadWizard
              ├── Age band LOCKED to child's profile
              └── On submit: "Submit for Review" → status = draft
```

---

## 5. The 5-Step Wizard

### Step 1 — Metadata
Sets the *educational context* of the question.

| Field | What it controls | Rules |
|-------|-----------------|-------|
| EQ Sub-Skill | Which emotional competency is being practiced | Required. One of 10 EQ sub-skills from taxonomy |
| Age Band | Which children can receive this question | Required. Resets Bloom level on change |
| Bloom Level | Cognitive depth (REMEMBER → CREATE) | Required. Only age-appropriate levels selectable |
| Competency ID | Unique skill identifier for adaptive engine | Format: `EQ_SUBSKILL.COMPETENCY_NAME` |

**UI Safety:** When age band changes, the Bloom level selector resets and shows only allowed levels — a 5-year-old cannot be assigned ANALYZE or higher.

### Step 2 — Scenario
Builds the story setup.

| Field | Guidance shown in UI |
|-------|---------------------|
| Scenario Setup | "2–3 sentences, present tense, realistic everyday situation" |
| Character Name | "Use gender-neutral names when possible (e.g. Alex, Maya, Sam)" |
| Initial Emotion | How the character feels before making the choice |
| Other Characters | Optional secondary characters (comma-separated) |
| AI Prompt Helper | Generates a copy-paste LLM prompt with all parameters pre-filled |

**AI Prompt Helper behaviour:**
- Only activates when all 4 metadata fields are complete
- Generates a read-only prompt — author must manually copy, paste into AI, and manually fill each field
- Clearly labelled "DRAFT — Review before submitting"
- Cannot auto-fill the form (intentional — preserves author accountability)

### Step 3 — Challenge & Choices
Creates the decision point and 2–5 consequence branches.

**Challenge field:** The question put to the child. Must end with "What does [character] do?"

**Each Choice card contains:**

| Field | Description | Why it matters |
|-------|-------------|----------------|
| Action | What the character does (verb-first language) | Child reads this as a possible choice |
| Immediate Consequence | What happens next | The learning moment — visible to child |
| Character Reaction | Emotion after consequence | Builds emotional vocabulary |
| Situation Change | improves / stays-same / worsens | Teaches natural consequences |
| Thinking Pattern | Internal coaching note (e.g. "Self-regulation + Communication") | Never shown to child — used by progress analytics |
| Helpfulness (1–5) | How constructive the choice was | 5 = very helpful, 1 = unhelpful |
| Quality Rank (0–3) | Pedagogical quality rating | 3 = models skill well, 0 = avoidance |
| Long-term Hint | Optional short phrase (e.g. "The problem didn't go away") | Shows after consequence |
| Emoji | Visual representation | Decorative — aids recognition for young children |

> ⚠️ **qualityRank and thinkingPattern are NEVER shown to the child.** They power the adaptive engine and parent reporting only.

**Age-appropriate choice limits enforced:**
- Ages 3–5: maximum **3 choices**
- Ages 5–7: maximum **4 choices**
- Ages 8–17: maximum **5 choices**

### Step 4 — Reflection
Guides metacognition after the child has seen all consequences.

| Field | Rules |
|-------|-------|
| Reflection Prompt | Open-ended. Never "What was the best choice?". Start with "What did you notice…" |
| Insight to Reveal | One sentence universal principle. No praise, no judgment. |

**Required for age bands 8-10, 11-13, 14-17. Optional (recommended) for 3-5 and 5-7.**

UI shows a "Required for ages 8+" badge and blocks Next if empty for older age bands.

### Step 5 — Preview & Submit
Before submission, the author sees:

1. **Language Preview tabs** — switch between en / hi / es to check all three languages
2. **Game-card preview** — exactly how the scenario will appear in the Think-Feel game
3. **10-point pre-ship compliance checklist:**
   - Age band set
   - Sub-skill set
   - Bloom level set
   - Scenario has en+hi+es
   - Challenge has en+hi+es
   - Minimum 2 choices
   - All choices have qualityRank
   - All choices have helpfulness
   - No isCorrect field
   - Reflection present (if ages 8+)

4. **Two action buttons:**
   - **"Save as Draft"** — saves without requesting approval (can edit later)
   - **"Publish Now"** (Admin) or **"Submit for Review"** (Teacher/Parent)

---

## 6. Approval Workflow

```
┌─────────────────────────────────────────────────────────┐
│                    QUESTION LIFECYCLE                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Teacher / Parent ──creates──► [DRAFT]                   │
│                                  │                       │
│  Admin ──creates──► [ACTIVE]     │ Admin reviews         │
│  (skip approval)                 │                       │
│                                  ├── Approve ──► [ACTIVE]│
│                                  │    (enters game pool) │
│                                  │                       │
│                                  └── Reject ──► [DRAFT]  │
│                                       (stays draft,      │
│                                        can edit+resubmit)│
│                                                          │
│  Anyone ──delete──► [ARCHIVED]                           │
│  (soft delete, never destroyed)                          │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**Effect on game play:**
- DRAFT questions: zero effect on any child. Not served by the game engine.
- ARCHIVED questions: removed from pool, historical analytics preserved.
- ACTIVE questions: enter the adaptive question pool and may be served to children in the matching age band.

---

## 7. Multi-Language Requirements

Every text field (scenario, challenge, each choice action and consequence, reflection) must have:

| Locale | Code | Status |
|--------|------|--------|
| English | `en` | **Required** |
| Hindi | `hi` | **Required** |
| Spanish | `es` | **Required** |
| French | `fr` | Optional |
| Arabic | `ar` | Optional |
| German | `de` | Optional |

The UI shows a ✅/❌ badge on every text field. A red badge = submission blocked at that step.

---

## 8. Child Progress Data Safety

This table is the **absolute guarantee** to parents and educators:

| Action | Writes to child `question_history`? | Writes to `game_sessions`? | Writes to `band_progress`? |
|--------|-------------------------------------|----------------------------|----------------------------|
| Save as Draft | ❌ Never | ❌ Never | ❌ Never |
| Submit for Review | ❌ Never | ❌ Never | ❌ Never |
| Admin Rejects | ❌ Never | ❌ Never | ❌ Never |
| Admin Approves | ❌ Never | ❌ Never | ❌ Never |
| Child **plays** approved question | ✅ Yes (normal) | ✅ Yes (normal) | ✅ Yes (normal) |

**A rejected or draft question has zero effect on any child's profile, progress, or reported skills.**

---

## 9. The "No Correct Answer" Principle (Child Psychology)

This is the most important design principle in the system. From the MODULE_BIBLE:

> *"Decisions must have visible consequences, not right/wrong labels."*

**Why this matters psychologically:**
- Children ages 3–7 are in the preoperational stage — they learn by observation of outcomes, not by being told they are wrong.
- Children ages 8–12 are developing concrete operational thinking — they need to discover patterns, not be handed them.
- Labelling a choice "Wrong" triggers shame and defensive processing, shutting down the learning.
- Showing a consequence lets the child draw their own conclusion — this creates **durable, self-authored learning**.

**What the system enforces instead:**

| Old (forbidden) | New (required) |
|-----------------|----------------|
| `isCorrect: true/false` | `helpfulness: 1–5` (for game display) |
| "Wrong answer" feedback | Consequence description (outcome-based) |
| Score deduction | `qualityRank: 0–3` (internal, invisible to child) |
| "Game Over" | "Here's what happened next…" |

**Any author attempt to add `isCorrect` anywhere in the payload is rejected by three separate guards:**
1. The UI never renders an `isCorrect` input
2. `validateEQUpload()` pre-scans raw JSON before Zod parsing
3. The server route scans raw payload with regex before storing

---

## 10. Glossary

| Term | Definition |
|------|-----------|
| **ConsequenceQuestion** | The schema type for one complete EQ scenario with choices |
| **qualityRank (0–3)** | Internal pedagogical quality score. Never visible to child. |
| **helpfulness (1–5)** | How helpful a choice is. Controls consequence tone in game. |
| **bloomLevel** | Cognitive depth level per Bloom's taxonomy (REMEMBER → CREATE) |
| **ageBand** | Age range the question targets: 3-5 / 5-7 / 8-10 / 11-13 / 14-17 |
| **LocalizedString** | A text field with en, hi, es required (and fr/ar/de optional) |
| **thinkingPattern** | Internal coaching label for the cognitive strategy shown (e.g. "Help-seeking") |
| **Reflection** | Post-consequence metacognition prompt shown to child (ages 8+) |
| **DRAFT** | Saved question not yet approved — has no game effect |
| **ACTIVE** | Approved question in the live game pool |
| **ARCHIVED** | Soft-deleted question — removed from pool, history preserved |

