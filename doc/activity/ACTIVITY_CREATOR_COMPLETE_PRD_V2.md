# 📚 ACTIVITY CREATOR & COMPETITION MODE — COMPLETE PRD v2.0
## AI-Powered Learning Activity & Tournament Platform

**Version:** 2.0  
**Created:** February 11, 2026  
**Status:** FINAL — Ready for Implementation  
**Integration:** 56-Skill Taxonomy, Reflection Gate, Teaching Library, All Games

---

## 📋 EXECUTIVE SUMMARY

### What We're Building

A **dual-mode activity platform** where teachers and parents can create:

1. **SINGLE ACTIVITIES** — Custom learning tasks (with Reflection Gate)
2. **COMPETITION MODE** — Multi-game tournaments (no Reflection Gate)

Both integrate with existing 6-pillar system, 7 games, and unified analytics.

### The Problem We Solve

**Teachers say:**
- "I need custom practice for my class, but creation takes 30+ minutes"
- "I want class competitions but can't track multiple games"
- "I don't know which questions are age-appropriate"

**Parents say:**
- "I want to practice specific skills at home but don't know how"
- "I can't create educational content from scratch"
- "I need guidance on WHAT to teach"

**Our Solution:**
- **AI generates activities in 30 seconds** (or reuse existing questions)
- **Competition mode** combines multiple games with live leaderboards
- **Teaching Library** guides HOW to teach each skill
- **Rule Engine** auto-validates age-appropriateness
- **Unified dashboard** shows all progress

---

## 📋 TABLE OF CONTENTS

1. [Product Overview](#1-product-overview)
2. [User Roles & Permissions](#2-user-roles--permissions)
3. [Activity Creation Modes](#3-activity-creation-modes)
4. [Question Strategy (Reuse vs AI vs Manual)](#4-question-strategy)
5. [Competition Mode](#5-competition-mode)
6. [Reflection Gate Integration](#6-reflection-gate-integration)
7. [Rule Engine & Validation](#7-rule-engine--validation)
8. [Student Experience](#8-student-experience)
9. [Analytics & Leaderboards](#9-analytics--leaderboards)
10. [Database Schema](#10-database-schema)
11. [API Endpoints](#11-api-endpoints)
12. [UI/UX Specifications](#12-uiux-specifications)
13. [Implementation Roadmap](#13-implementation-roadmap)
14. [Success Metrics](#14-success-metrics)

---

## 1. PRODUCT OVERVIEW

### 1.1 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                 ACTIVITY CREATOR SYSTEM                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────┐          ┌──────────────┐           │
│  │   SINGLE     │          │ COMPETITION  │           │
│  │  ACTIVITY    │          │    MODE      │           │
│  │              │          │              │           │
│  │ • Practice   │          │ • Multi-game │           │
│  │ • Homework   │          │ • Tournament │           │
│  │ • Reflection │          │ • Leaderboard│           │
│  │   ENABLED    │          │ • NO Reflect │           │
│  └──────────────┘          └──────────────┘           │
│         ↓                          ↓                   │
│  ┌──────────────────────────────────────────────────┐  │
│  │         QUESTION SOURCES (3 OPTIONS)             │  │
│  │  1. Reuse Bank | 2. AI Generate | 3. Manual     │  │
│  └──────────────────────────────────────────────────┘  │
│         ↓                          ↓                   │
│  ┌──────────────────────────────────────────────────┐  │
│  │           EXISTING 7 GAMES INTEGRATION           │  │
│  │  EQ | Detective | Hanoi | Santa | Clock |       │  │
│  │         Language Bee | Word Sudoku               │  │
│  └──────────────────────────────────────────────────┘  │
│         ↓                          ↓                   │
│  ┌──────────────────────────────────────────────────┐  │
│  │      SHARED 56-SKILL TAXONOMY + RULE ENGINE      │  │
│  └──────────────────────────────────────────────────┘  │
│         ↓                          ↓                   │
│  ┌──────────────────────────────────────────────────┐  │
│  │         UNIFIED PARENT/TEACHER DASHBOARD         │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 1.2 Two Creation Paths

**PATH A: SINGLE ACTIVITY**
- Teacher/parent creates ONE focused activity
- Can be: Custom questions OR reuse existing OR AI-generated
- Reflection Gate ENABLED
- For: Practice, homework, skill reinforcement
- Time: 30 seconds to 5 minutes

**PATH B: COMPETITION MODE**
- Teacher creates multi-round tournament
- Combines 2-5 games (any mix)
- Reflection Gate DISABLED (fairness)
- For: Class competitions, assessments, motivation
- Time: 2-3 minutes setup

---

## 2. USER ROLES & PERMISSIONS

### 2.1 Teacher Permissions

| Feature | Can Do? | Scope |
|---------|---------|-------|
| Create Single Activity | ✅ Yes | Own classes |
| Create Competition | ✅ Yes | Own classes |
| Reuse Question Bank | ✅ Yes | All questions |
| AI Generate Questions | ✅ Yes | Unlimited |
| Assign to Class | ✅ Yes | Own classes |
| Assign to Individual | ✅ Yes | Any student in class |
| View Class Analytics | ✅ Yes | Own classes |
| View Competition Leaderboard | ✅ Yes | Own competitions |
| Share Activities | ✅ Yes | Within school (optional) |
| Edit Others' Activities | ❌ No | Unless shared |

### 2.2 Parent Permissions

| Feature | Can Do? | Scope |
|---------|---------|-------|
| Create Single Activity | ✅ Yes | Own children |
| Create Competition | ❌ No* | N/A |
| Reuse Question Bank | ✅ Yes | All questions |
| AI Generate Questions | ✅ Yes | Limited (10/day free, unlimited premium) |
| Assign to Own Child | ✅ Yes | Own children only |
| Assign to Other Children | ❌ No | N/A |
| View Child Analytics | ✅ Yes | Own children only |
| View Competition Leaderboard | ✅ Yes | If child participated |
| Share Activities | ❌ No | N/A |

**Note:** Competition mode for parents in V2 (family tournaments)

### 2.3 Student Permissions

| Feature | Can Do? |
|---------|---------|
| Create Activities | ❌ No (V1) |
| View Assigned Activities | ✅ Yes |
| Complete Activities | ✅ Yes |
| View Own Progress | ✅ Yes |
| View Leaderboard | ✅ Yes (if in competition) |
| Replay Activities | ✅ Yes (practice mode) |

---

## 3. ACTIVITY CREATION MODES

### 3.1 Mode Selection (First Screen)

```
┌────────────────────────────────────────────────────────┐
│ CREATE NEW                                             │
├────────────────────────────────────────────────────────┤
│ What do you want to create?                            │
│                                                         │
│ ┌──────────────────────────────────────────────────┐  │
│ │ 📚 SINGLE ACTIVITY                               │  │
│ │ ──────────────────────────────────────────────── │  │
│ │ Create focused practice for one skill            │  │
│ │                                                  │  │
│ │ • One game/subject                               │  │
│ │ • 3-10 questions                                 │  │
│ │ • With reflection & learning                     │  │
│ │ • ~30 sec to create with AI                      │  │
│ │                                                  │  │
│ │ [Create Activity →]                              │  │
│ └──────────────────────────────────────────────────┘  │
│                                                         │
│ ┌──────────────────────────────────────────────────┐  │
│ │ 🏆 COMPETITION MODE                              │  │
│ │ ──────────────────────────────────────────────── │  │
│ │ Multi-round tournament with live leaderboard     │  │
│ │                                                  │  │
│ │ • 2-5 game rounds                                │  │
│ │ • Live rankings                                  │  │
│ │ • No reflection (speed focused)                  │  │
│ │ • ~2-3 min to create                             │  │
│ │                                                  │  │
│ │ [Create Competition →]                           │  │
│ └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```

### 3.2 Single Activity Creation Flow

**STEP 1: Choose Skill**

```
┌────────────────────────────────────────┐
│ What skill should this teach?          │
├────────────────────────────────────────┤
│ [Search skills...] "empathy"           │
│                                        │
│ Results:                               │
│ ✓ EQ_EMPATHY (Your class avg: 45%)    │
│   8 students struggling                │
│   📚 Teaching Guide Available          │
│                                        │
│ [Select This Skill →]                  │
└────────────────────────────────────────┘
```

**STEP 2: Choose Age & Difficulty**

```
┌────────────────────────────────────────┐
│ EQ_EMPATHY Activity Settings           │
├────────────────────────────────────────┤
│ Age: [7 ▼] (Auto-filled from class)   │
│                                        │
│ Difficulty:                            │
│ ( ) Easy   - Ages 5-7                  │
│ (●) Medium - Ages 7-9   ← Recommended  │
│ ( ) Hard   - Ages 10+                  │
│                                        │
│ [Continue →]                           │
└────────────────────────────────────────┘
```

**STEP 3: Choose Question Source** (See Section 4)

**STEP 4: Review & Assign**

---

## 4. QUESTION STRATEGY

### 4.1 The 3-Tier System

**TIER 1: REUSE EXISTING QUESTIONS** ⭐ (Default, Fastest)

```
┌────────────────────────────────────────────────────────┐
│ 📚 QUESTION SOURCE                                     │
├────────────────────────────────────────────────────────┤
│ (●) Use Our Question Bank (RECOMMENDED)               │
│     ✓ 150+ tested questions for EQ_EMPATHY            │
│     ✓ Already used by 500+ teachers                   │
│     ✓ Age-validated & proven effective                │
│     ⏱️ Ready in 30 seconds                             │
│                                                         │
│     Preview (4 questions selected for you):            │
│     ┌──────────────────────────────────────────────┐  │
│     │ Q1: How does Emma feel? [😊😢😠]            │  │
│     │ Q2: Why is she sad?                          │  │
│     │ Q3: What clues show her feelings?            │  │
│     │ Q4: What would you do to help?               │  │
│     └──────────────────────────────────────────────┘  │
│                                                         │
│     [✓ Use These Questions]                            │
│     [Show More Questions (12 available)]               │
│                                                         │
│ ( ) AI Generates Custom Questions                      │
│     🤖 Describe scenario, AI creates questions         │
│     ⏱️ Ready in 30 seconds                             │
│                                                         │
│ ( ) I'll Write My Own                                  │
│     ✏️ Full control, takes 5-10 minutes               │
│                                                         │
└────────────────────────────────────────────────────────┘
```

**How System Picks "Best 4" Questions:**

```typescript
async function selectBestQuestions(skillId, age, difficulty) {
  const questions = await db.questions.findAll({
    where: {
      skill_id: skillId,
      age_min: age - 1,
      age_max: age + 1,
      difficulty: difficulty,
      
      // Quality filters
      success_rate: { between: [0.6, 0.8] }, // Sweet spot
      avg_rating: { greaterThan: 4.0 },
      times_used: { lessThan: 100 }, // Not overused
      
      status: 'active'
    },
    order: [
      ['avg_rating', 'DESC'],
      ['times_used', 'ASC'], // Fresh questions first
      ['created_at', 'DESC']
    ],
    limit: 4
  });
  
  return questions;
}
```

**"Show More" Option:**

```
Click "Show More Questions" →

┌────────────────────────────────────────┐
│ All Available Questions (12)           │
├────────────────────────────────────────┤
│ Currently selected: ✓✓✓✓ (4 of 12)    │
│                                        │
│ [Grid of 12 questions with checkboxes] │
│                                        │
│ Q1: ✓ How does Emma feel?              │
│ Q2: ✓ Why is she sad?                  │
│ Q3: ✓ What clues show feelings?        │
│ Q4: ✓ What would you do?               │
│ Q5: [ ] How would you help Emma?       │
│ Q6: [ ] What made Emma upset?          │
│ ...                                    │
│                                        │
│ [Use Selected (4)] [Cancel]            │
└────────────────────────────────────────┘
```

---

**TIER 2: AI GENERATES CUSTOM QUESTIONS** 🤖

```
┌────────────────────────────────────────────────────────┐
│ 🤖 AI Question Generator                               │
├────────────────────────────────────────────────────────┤
│ Skill: EQ_EMPATHY                                      │
│ Age: 7                                                 │
│                                                         │
│ Describe the scenario you want:                        │
│ ┌──────────────────────────────────────────────────┐  │
│ │ Create empathy activity about a child who        │  │
│ │ lost their favorite toy during Diwali            │  │
│ │ celebration at school. Focus on understanding    │  │
│ │ why they're upset and how friends can help.      │  │
│ └──────────────────────────────────────────────────┘  │
│                                                         │
│ Advanced Options (optional):                           │
│ [ ] Include cultural context (Diwali traditions)       │
│ [ ] Add image descriptions for illustration            │
│ [✓] Use simple vocabulary (grade 2 max)               │
│                                                         │
│ Number of questions: [4 ▼]                            │
│                                                         │
│ [Generate Questions (30s)] [Cancel]                    │
└────────────────────────────────────────────────────────┘

↓ 30 seconds later

┌────────────────────────────────────────────────────────┐
│ ✅ Questions Generated!                                │
├────────────────────────────────────────────────────────┤
│ Preview:                                               │
│ Q1: How do you think Ravi feels when he can't find    │
│     his diya (lamp)?                                   │
│     [😊 Happy] [😢 Sad] [😠 Angry]                     │
│                                                         │
│ Q2: Why might Ravi feel this way?                      │
│     [Lost special Diwali diya] [It's celebration time] │
│                                                         │
│ Q3: What could you do to help Ravi?                    │
│     [Help him look] [Tell teacher] [Share your diya]   │
│                                                         │
│ Q4: How would helping Ravi make YOU feel?              │
│     [Happy I helped] [Proud] [It doesn't matter]       │
│                                                         │
│ ✅ Age-appropriate: All words grade 2 or below         │
│ ✅ Cultural context included (Diwali)                  │
│ ✅ Reflection trigger on Q3 & Q4 wrong answers         │
│                                                         │
│ [✏️ Edit Questions] [🔄 Regenerate] [✓ Use These]     │
└────────────────────────────────────────────────────────┘
```

---

**TIER 3: MANUAL CREATION** ✏️

```
┌────────────────────────────────────────────────────────┐
│ ✏️ Write Your Own Questions                            │
├────────────────────────────────────────────────────────┤
│ 📚 Teaching Guide Tips (for EQ_EMPATHY):               │
│ ✓ Use stories with clear emotions                     │
│ ✓ Show facial expressions/body language                │
│ ✓ Ask "How do they feel?" then "Why?"                 │
│ ✗ Don't ask abstract definitions                      │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ QUESTION 1                                             │
│ ┌──────────────────────────────────────────────────┐  │
│ │ Question text:                                   │  │
│ │ How does Emma feel?                              │  │
│ │ ✓ Simple sentence (3 words)                      │  │
│ │ ✓ Age-appropriate vocabulary                     │  │
│ └──────────────────────────────────────────────────┘  │
│                                                         │
│ Answer Choices:                                        │
│ [ ] Text  [●] Image  [ ] Emoji                         │
│                                                         │
│ Choice 1: [😊 Happy] [Wrong ▼]                         │
│ Choice 2: [😢 Sad]   [✓ Correct ▼]                    │
│ Choice 3: [😠 Angry] [Wrong ▼]                         │
│ [ ] This choice triggers reflection                    │
│                                                         │
│ [+ Add Choice] [+ Add Question]                        │
│                                                         │
│ [Save & Continue]                                      │
└────────────────────────────────────────────────────────┘
```

---

### 4.2 Question Bank by Game Type

**For Games with Existing Questions:**

| Game | Question Bank | Selection Method |
|------|---------------|------------------|
| **Think & Feel (EQ)** | 500+ questions | Reuse (Tier 1) default |
| **Language Bee** | 2000+ words by theme | Pick word list OR AI generates |
| **Logic Detective** | 300+ puzzles | Reuse by difficulty |

**For Games with Dynamic Generation:**

| Game | Creation Method |
|------|----------------|
| **Tower of Hanoi** | Auto-generates puzzle at difficulty level |
| **Word Sudoku** | Auto-generates grid at difficulty |
| **Santa Delivery** | Auto-generates route at difficulty |
| **Clock Quest** | Auto-generates time problems at level |

**Simplified Flow for Puzzle Games:**

```
Creating: Tower of Hanoi Activity

┌────────────────────────────────────────┐
│ Tower of Hanoi Settings                │
├────────────────────────────────────────┤
│ Difficulty:                            │
│ ( ) Easy   - 3 disks, 7 moves          │
│ (●) Medium - 4 disks, 15 moves         │
│ ( ) Hard   - 5 disks, 31 moves         │
│                                        │
│ Time Limit:                            │
│ ( ) No limit                           │
│ (●) 5 minutes                          │
│ ( ) 10 minutes                         │
│                                        │
│ [Create Activity]                      │
└────────────────────────────────────────┘

No questions to create — puzzle auto-generated!
```

---

## 5. COMPETITION MODE

### 5.1 Competition Creation Flow

**STEP 1: Basic Info**

```
┌────────────────────────────────────────────────────────┐
│ 🏆 CREATE COMPETITION                                  │
├────────────────────────────────────────────────────────┤
│ Competition Name:                                      │
│ [Spring Brain Olympics________________________]        │
│                                                         │
│ Assign to:                                             │
│ (●) Entire Class (Grade 3A - 24 students)              │
│ ( ) Select Students...                                 │
│                                                         │
│ Due Date: [Feb 15, 2026 ▼]                            │
│                                                         │
│ [Continue to Rounds →]                                 │
└────────────────────────────────────────────────────────┘
```

**STEP 2: Add Rounds (Drag to Reorder)**

```
┌────────────────────────────────────────────────────────┐
│ 🏆 BUILD YOUR COMPETITION                              │
│ Drag rounds to reorder ↕️                              │
├────────────────────────────────────────────────────────┤
│                                                         │
│ 📍 ROUND 1: EQ Challenge                               │
│    ┌──────────────────────────────────────────────┐   │
│    │ Game: Think & Feel                           │   │
│    │ Questions: 5 (from question bank)            │   │
│    │ Difficulty: Medium                           │   │
│    │ Time Limit: 10 minutes                       │   │
│    │ Points: 100 max                              │   │
│    │ Scoring: +20 per correct, -5 per wrong       │   │
│    │ [Edit] [Remove]                              │   │
│    └──────────────────────────────────────────────┘   │
│                                                         │
│ 📍 ROUND 2: Tower of Hanoi                             │
│    ┌──────────────────────────────────────────────┐   │
│    │ Difficulty: Medium (4 disks)                 │   │
│    │ Min Moves: 15                                │   │
│    │ Time Limit: 5 minutes                        │   │
│    │ Points: 100 max                              │   │
│    │ Scoring: +10 per correct move, -5 per extra │   │
│    │ Speed Bonus: +20 if under 3 min             │   │
│    │ [Edit] [Remove]                              │   │
│    └──────────────────────────────────────────────┘   │
│                                                         │
│ 📍 ROUND 3: Language Bee                               │
│    ┌──────────────────────────────────────────────┐   │
│    │ Word List: Science Vocabulary (Grade 3)      │   │
│    │ Words: 10                                    │   │
│    │ Time Limit: 8 minutes                        │   │
│    │ Points: 100 max                              │   │
│    │ Scoring: +10 per word                        │   │
│    │ [Edit] [Remove]                              │   │
│    └──────────────────────────────────────────────┘   │
│                                                         │
│ [+ Add Round] (Max 5 rounds)                           │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ COMPETITION SUMMARY:                                   │
│ Total Rounds: 3                                        │
│ Total Points: 300                                      │
│ Est. Time: ~23 minutes                                 │
└────────────────────────────────────────────────────────┘
```

**STEP 3: Competition Settings**

```
┌────────────────────────────────────────────────────────┐
│ ⚙️ COMPETITION SETTINGS                                │
├────────────────────────────────────────────────────────┤
│ LEADERBOARD:                                           │
│ [✓] Show live leaderboard during competition          │
│ [✓] Show final rankings at end                        │
│ [ ] Hide scores from students (practice mode)         │
│ [✓] Email rankings to parents after completion        │
│                                                         │
│ ROUND RULES:                                           │
│ (●) Sequential - Must complete Round 1 before Round 2  │
│ ( ) Open - Can complete rounds in any order           │
│                                                         │
│ REPLAYS:                                               │
│ [✓] Allow students to replay rounds (best score)      │
│ [ ] One attempt only per round                        │
│                                                         │
│ POST-COMPETITION LEARNING:                             │
│ [✓] Offer practice activities after competition       │
│     (Shows skills they struggled with)                 │
│                                                         │
│ ⚠️ COMPETITION MODE FEATURES:                          │
│ • Reflection Gate: DISABLED                            │
│ • Hints: DISABLED                                      │
│ • Retries: DISABLED (one attempt per question)         │
│ • Time Limits: ENFORCED                                │
│                                                         │
│ [Create Competition] [Save as Draft]                   │
└────────────────────────────────────────────────────────┘
```

### 5.2 Available Round Types

**Any of the 7 Games:**

```
ROUND TYPE OPTIONS:

📚 Think & Feel (EQ)
   - Use question bank OR AI generate
   - 3-10 questions
   - Points per correct answer

🕵️ Logic Detectives
   - Use puzzle bank
   - Select difficulty
   - Points based on time + accuracy

🎮 Tower of Hanoi
   - Select difficulty (3-5 disks)
   - Points for min moves + speed

🎅 Santa Delivery
   - Route optimization challenge
   - Points for efficiency + time

🕐 Clock Quest
   - Time-telling challenges
   - Select difficulty level

🐝 Language Bee
   - Pick word list OR AI generate
   - Points per correct word

🔤 Word Sudoku
   - Auto-generated puzzle
   - Points for completion + time
```

---

## 6. REFLECTION GATE INTEGRATION

### 6.1 Critical Rule: Competition vs Single Activity

```
┌─────────────────────────────────────────────────┐
│ REFLECTION GATE BEHAVIOR                        │
├─────────────────────────────────────────────────┤
│ SINGLE ACTIVITY:                                │
│ ✅ Reflection Gate ENABLED                      │
│ ✅ Triggers after 2-3 mistakes                  │
│ ✅ Pauses activity for learning                 │
│ ✅ Shows pillar-specific options                │
│ ✅ Tracked in analytics                         │
│                                                 │
│ COMPETITION MODE:                               │
│ ❌ Reflection Gate DISABLED                     │
│ ❌ No pauses (unfair to competitors)            │
│ ❌ No hints (unfair advantage)                  │
│ ✅ Immediate feedback only ("✓" or "✗")        │
│ ✅ Post-competition learning offered            │
└─────────────────────────────────────────────────┘
```

### 6.2 Single Activity Reflection Flow

**Same as existing system — see REFLECTION_GATE_SPECIFICATION_V1.1.md**

**Example Trigger in Custom Activity:**

```
Child answers Question 3 wrong in "Lost Teddy" activity:
Q: "What would you do to help Emma?"
Child picks: "Keep playing and ignore her" ❌

↓ Reflection Gate Triggers

┌────────────────────────────────────────┐
│ 🤔 Let's Think About It                │
├────────────────────────────────────────┤
│ What did you notice in the story?      │
│                                        │
│ [😢 Emma was sad and crying]           │
│ [⚡ I chose too quickly]                │
│ [📖 I didn't read carefully]           │
│                                        │
│ [Continue]                             │
└────────────────────────────────────────┘

↓ (Ages 8+ get strategy step)

┌────────────────────────────────────────┐
│ What could you try differently?        │
│                                        │
│ [❤️ Think about how others feel]       │
│ [👀 Look for emotion clues]            │
│ [🐢 Take more time to think]           │
└────────────────────────────────────────┘

Activity continues...
Parent sees reflection in dashboard ✅
```

### 6.3 Competition Post-Game Learning

**After competition ends:**

```
┌────────────────────────────────────────────────────────┐
│ 🏆 Spring Brain Olympics - COMPLETE!                  │
├────────────────────────────────────────────────────────┤
│ Your Final Rank: 🥉 3rd of 24                         │
│ Total Score: 185/300                                   │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ 💡 SKILLS YOU PRACTICED:                              │
│                                                         │
│ Round 1 (EQ): 4/5 correct (80%) ✅ Strong!            │
│ Round 2 (Hanoi): 45/100 pts ⚠️ Could improve          │
│ Round 3 (Language): 8/10 correct (80%) ✅ Good!       │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ 🎯 WANT TO GET BETTER?                                │
│                                                         │
│ You struggled with Tower of Hanoi planning.            │
│ Practice this skill to improve:                        │
│                                                         │
│ [Practice Tower of Hanoi Now]                          │
│ (This practice WILL have reflection & hints)           │
│                                                         │
│ [View Full Leaderboard] [Play Again]                   │
└────────────────────────────────────────────────────────┘
```

**If student clicks "Practice Now":**
- Launches SINGLE ACTIVITY mode (not competition)
- Reflection Gate ENABLED
- Hints ENABLED
- Focus on skill they struggled with
- Results tracked separately from competition

---

## 7. RULE ENGINE & VALIDATION

### 7.1 Validation Layers

**LAYER 1: Age-Appropriateness**

```typescript
const AGE_RULES = {
  '5-7': {
    vocabulary: { maxGradeLevel: 2 },
    sentence: { maxWords: 15 },
    story: { maxWords: 150 },
    questions: { maxCount: 5 },
    math: {
      operations: ['addition', 'subtraction'],
      numberRange: [0, 20]
    }
  },
  '8-10': {
    vocabulary: { maxGradeLevel: 5 },
    sentence: { maxWords: 20 },
    story: { maxWords: 250 },
    questions: { maxCount: 8 },
    math: {
      operations: ['addition', 'subtraction', 'multiplication', 'division'],
      numberRange: [0, 100]
    }
  }
  // ... etc for all age groups
};
```

**LAYER 2: Content Safety**

```typescript
// Auto-checks for inappropriate content
const SAFETY_CHECKS = {
  violence: false,
  adult_content: false,
  political_content: false,
  religious_content: false,
  profanity: false
};
```

**LAYER 3: Pedagogical Quality**

```typescript
// Based on Teaching Library guidance
function checkPedagogicalQuality(activity, teachingGuide) {
  const issues = [];
  
  // Check if follows "DO" guidelines
  if (!teachingGuide.dos.some(guideline => 
    activityFollows(activity, guideline)
  )) {
    issues.push({
      type: 'pedagogical',
      message: 'Activity might not follow best practices',
      suggestion: teachingGuide.dos[0]
    });
  }
  
  // Check if violates "DON'T" guidelines
  teachingGuide.donts.forEach(guideline => {
    if (activityViolates(activity, guideline)) {
      issues.push({
        type: 'pedagogical',
        severity: 'warning',
        message: `Avoid: ${guideline.description}`,
        suggestion: guideline.alternative
      });
    }
  });
  
  return issues;
}
```

### 7.2 Validation UI

```
After teacher creates/generates activity:

┌────────────────────────────────────────────────────────┐
│ ✅ VALIDATION RESULTS                                  │
├────────────────────────────────────────────────────────┤
│ Activity: "The Lost Teddy Bear"                        │
│ Skill: EQ_EMPATHY | Age: 7 | Difficulty: Easy         │
│                                                         │
│ QUALITY SCORE: 92/100 ⭐⭐⭐⭐                          │
│                                                         │
│ ✅ PASSED ALL CHECKS:                                  │
│ • Age-appropriate vocabulary (Grade 2 max)             │
│ • Story length appropriate (145 words)                 │
│ • Questions clear and focused                          │
│ • No safety issues detected                            │
│ • Reflection triggers properly set                     │
│                                                         │
│ ⚠️ 1 SUGGESTION (Optional):                            │
│ • Consider adding hint for Question 2                  │
│   Ages 7 students struggle with "why" questions        │
│   💡 Suggested hint: "Think about what happened"      │
│                                                         │
│ [Add Suggested Hint] [Ignore] [✓ Publish As-Is]       │
└────────────────────────────────────────────────────────┘
```

**If errors found:**

```
❌ 2 ERRORS FOUND (Must fix before publishing):

1. Vocabulary Too Advanced
   Word "consequence" is grade 5 (limit: grade 2 for age 7)
   💡 Suggestion: Use "what happens" instead

2. Story Too Long
   Current: 250 words | Max for age 7: 150 words
   💡 Suggestion: Shorten by 100 words or split into 2 activities

[Fix Errors] [Edit Activity]
```

---

## 8. STUDENT EXPERIENCE

### 8.1 Activity Discovery (Updated UI)

**Based on your uploaded screenshots:**

```
┌─────────────────────────────────────────────────────────┐
│ Hi Manoj! 👋                            [🔔 2]  [🔊]   │
│ Switch Player ▼                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 🎯 YOUR TASKS (2 new!)                  [Dismiss All]  │
│ ─────────────────────────────────────────────────────  │
│ [Scroll horizontally →]                                │
│                                                         │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐         │
│ │📚 Lost     │ │🔢 Apple    │ │🏆 Spring   │         │
│ │  Teddy     │ │  Division  │ │  Olympics  │         │
│ │From: Mrs.  │ │From: Mom   │ │COMPETITION │         │
│ │  Smith     │ │Due: Today  │ │24 students │         │
│ │5 min  NEW! │ │8 min       │ │Live! 🔴    │         │
│ │[START]     │ │[START]     │ │[JOIN NOW]  │         │
│ └────────────┘ └────────────┘ └────────────┘         │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Choose a Game                                           │
│ 🎯 Select a game mode to start learning                │
│ [All Games ▼] [🔍]                  ← Filter toggle    │
│                                                         │
│ ┌────────────────────────────────────────────────────┐ │
│ │ 🧠❤️ Think & Feel                                   │ │
│ │ Critical Thinking Game                             │ │
│ │ Answer questions about feelings and thinking...    │ │
│ └────────────────────────────────────────────────────┘ │
│                                                         │
│ ┌────────────────────────────────────────────────────┐ │
│ │ 🧩 Word Sudoku                                     │ │
│ │ Learn New Words                                    │ │
│ │ Learn vocabulary through fun Sudoku puzzles!       │ │
│ └────────────────────────────────────────────────────┘ │
│                                                         │
│ ┌────────────────────────────────────────────────────┐ │
│ │ 🕵️ Logic Detectives                                │ │
│ │ Solve Mysteries                                    │ │
│ │ Solve fun logic puzzles and mysteries!             │ │
│ └────────────────────────────────────────────────────┘ │
│                                                         │
│ [Scroll for more games...]                             │
└─────────────────────────────────────────────────────────┘
```

**Filter Dropdown:**

```
[All Games ▼] clicked:

┌────────────────────────┐
│ Show:                  │
├────────────────────────┤
│ (●) All Games          │
│ ( ) Your Tasks Only    │
│ ( ) Recently Played    │
│ ( ) Recommended        │
│ ─────────────────────  │
│ By Subject:            │
│ [ ] Feelings (EQ)      │
│ [ ] Math (LOGIC)       │
│ [ ] Language           │
│ [ ] Problem Solving    │
│ ─────────────────────  │
│ [Apply] [Clear]        │
└────────────────────────┘
```

### 8.2 Single Activity Player UI

```
ACTIVITY PLAYER:

┌────────────────────────────────────────────────────────┐
│ 📚 The Lost Teddy Bear                    [🔊] [Exit] │
│ [███████░░░░░] Progress: 3 of 4 questions             │
├────────────────────────────────────────────────────────┤
│                                                         │
│ [Large image: Emma sitting sad on bench]              │
│                                                         │
│ 💬 Emma brought her teddy to school but lost it.       │
│    She's sitting alone, crying.                        │
│    [🔊 Listen]                                          │
│                                                         │
│ ❓ What would YOU do to help Emma?                     │
│                                                         │
│ ┌──────────────────────────────────────────────────┐  │
│ │ 🔍 Help her look for the teddy bear              │  │
│ │ [Large button - 48px height]                     │  │
│ └──────────────────────────────────────────────────┘  │
│                                                         │
│ ┌──────────────────────────────────────────────────┐  │
│ │ 👨‍🏫 Tell a teacher                                 │  │
│ └──────────────────────────────────────────────────┘  │
│                                                         │
│ ┌──────────────────────────────────────────────────┐  │
│ │ 🤝 Sit with her and ask if she's okay           │  │
│ └──────────────────────────────────────────────────┘  │
│                                                         │
│ ┌──────────────────────────────────────────────────┐  │
│ │ 🎮 Keep playing and ignore her                   │  │
│ └──────────────────────────────────────────────────┘  │
│                                                         │
│ [💡 Hint] [Skip]                                       │
└────────────────────────────────────────────────────────┘
```

### 8.3 Competition Player UI

```
COMPETITION INTERFACE:

┌────────────────────────────────────────────────────────┐
│ 🏆 Spring Brain Olympics                [🔴 LIVE]     │
│ Round 2 of 3: Tower of Hanoi                          │
├────────────────────────────────────────────────────────┤
│ Your Rank: 🥉 3rd of 24        Time Left: 3:42        │
│ Current Score: 130/300                                 │
│ ─────────────────────────────────────────────────────  │
│ Top 3:                                                 │
│ 🥇 Sophia M.  - 185 pts                                │
│ 🥈 Liam K.    - 165 pts                                │
│ 🥉 YOU (Manoj) - 130 pts                               │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ [Tower of Hanoi Puzzle Display]                        │
│                                                         │
│ Moves: 8/15 | Points This Round: 45/100               │
│                                                         │
│ ❌ Wrong move: -5 points                               │  ← Instant feedback
│ ✓ Correct move: +10 points                             │
│                                                         │
│ NO HINTS | NO REFLECTION | ONE ATTEMPT                 │
│                                                         │
│ [View Leaderboard] [Pause]                             │
└────────────────────────────────────────────────────────┘
```

**After completing round:**

```
┌────────────────────────────────────────────────────────┐
│ ✅ Round 2 Complete!                                   │
├────────────────────────────────────────────────────────┤
│ Your Score: 45/100 points                              │
│ Time: 4:12 (no speed bonus)                            │
│                                                         │
│ Updated Rank: 🥉 3rd of 24                             │
│ Total Score: 175/200 (2 rounds done)                   │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ 📊 PROGRESS:                                           │
│ Round 1: ✅ Complete (85/100)                          │
│ Round 2: ✅ Complete (45/100)                          │
│ Round 3: 🔒 Unlocked! Ready to start                   │
│                                                         │
│ Next: Language Bee (100 points)                        │
│                                                         │
│ [Start Round 3 →] [View Leaderboard] [Take a Break]   │
└────────────────────────────────────────────────────────┘
```

---

## 9. ANALYTICS & LEADERBOARDS

### 9.1 Parent Dashboard (Single Activity)

```
PARENT DASHBOARD:

Sofia Completed: "The Lost Teddy Bear"
Created by: Mrs. Smith | Assigned: Feb 11

┌────────────────────────────────────────────────────────┐
│ 📚 Activity Results                                    │
├────────────────────────────────────────────────────────┤
│ Score: 3/4 ⭐⭐⭐                                        │
│ Time: 7 minutes                                        │
│ Skill Practiced: EQ_EMPATHY                            │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ QUESTION BREAKDOWN:                                    │
│                                                         │
│ Q1: How does Emma feel? ✅ Correct                     │
│ Q2: Why is she sad? ✅ Correct                         │
│ Q3: What clues show her feelings? ✅ Correct           │
│ Q4: What would you do? ❌ Wrong → Reflection triggered │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ 🔍 REFLECTION MOMENT:                                 │
│                                                         │
│ Sofia initially picked "ignore her" when asked how     │
│ to help a sad friend.                                  │
│                                                         │
│ After reflecting, she realized:                        │
│ 💭 "Emma was sad and crying"                           │
│                                                         │
│ New strategy:                                          │
│ 🤝 "Try to help when someone is sad"                   │
│                                                         │
│ ✅ This shows learning! She corrected her thinking.    │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ 💡 HOW TO REINFORCE AT HOME:                          │
│                                                         │
│ Tonight's Conversation:                                │
│ "Sofia, you did the teddy bear activity today!        │
│  Tell me about it. How did Emma feel?"                │
│                                                         │
│ Real-Life Practice:                                    │
│ This week, when you see someone who looks sad:        │
│ 1. Point it out: "Look, they seem sad"                │
│ 2. Ask Sofia: "Why do you think they feel that way?" │
│ 3. Discuss: "What could we do to help?"               │
│                                                         │
│ [📚 View Full Empathy Teaching Guide]                 │
│ [Assign More EQ Practice]                              │
└────────────────────────────────────────────────────────┘
```

### 9.2 Teacher Class Analytics (Single Activity)

```
TEACHER ANALYTICS:

Activity: "The Lost Teddy Bear" (EQ_EMPATHY)
Assigned to: Grade 3A (24 students)
Completion: 22/24 (92%)

┌────────────────────────────────────────────────────────┐
│ CLASS PERFORMANCE                                      │
├────────────────────────────────────────────────────────┤
│ Average Score: 78% (3.1/4 questions)                   │
│ Avg Time: 6.2 minutes                                  │
│ Reflection Triggered: 8 students (36%)                 │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ QUESTION ANALYSIS:                                     │
│                                                         │
│ Q1: How does Emma feel?                                │
│ ✅ 22/22 correct (100%) - Class mastered              │
│                                                         │
│ Q2: Why is she sad?                                    │
│ ✅ 18/22 correct (82%) - Good understanding           │
│                                                         │
│ Q3: What clues show feelings?                          │
│ ✅ 19/22 correct (86%) - Strong                       │
│                                                         │
│ Q4: What would you do to help?                         │
│ ⚠️ 14/22 correct (64%) - More challenging             │
│ Common wrong: "Ignore her" (8 students)                │
│ → Triggered reflection for these students              │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ STUDENTS WHO NEED SUPPORT:                             │
│                                                         │
│ Marcus D. (2/4 - 50%)                                  │
│ • Struggles with emotion recognition                   │
│ • Reflection: Rushed through without reading           │
│ 💡 Recommendation: Assign easier empathy activity     │
│ [Assign Practice] [Contact Parent]                    │
│                                                         │
│ Lily K. (2/4 - 50%)                                    │
│ • Reflection triggered for rushing                     │
│ • Avg time per question: 3 seconds                     │
│ 💡 Recommendation: Encourage slowing down              │
│ [Talk in Class] [Assign Untimed Practice]             │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ NEXT STEPS:                                            │
│ ✅ Most students ready for conflict resolution next   │
│ ⚠️ Re-assign to Marcus & Lily (simpler version)       │
│                                                         │
│ [Assign Follow-Up] [Download Report] [Email Parents]  │
└────────────────────────────────────────────────────────┘
```

### 9.3 Competition Leaderboard

**Live Leaderboard (During Competition):**

```
┌────────────────────────────────────────────────────────┐
│ 🏆 SPRING BRAIN OLYMPICS - LIVE LEADERBOARD           │
│ [🔴 LIVE] Last updated: 2 seconds ago                 │
├────────────────────────────────────────────────────────┤
│ Rank  Name          Total    R1    R2    R3    Status │
│ ──────────────────────────────────────────────────────│
│ 🥇 1  Sophia M.     250/300  85   100   65    ✅ Done │
│ 🥈 2  Liam K.       185/200  75    85    -    ⏳ R3  │
│ 🥉 3  YOU (Manoj)   130/200  85    45    -    ⏳ R3  │
│    4  Emma L.       125/200  65    60    -    ⏳ R3  │
│    5  Noah T.        95/100  95     -    -    ⏳ R2  │
│    ...                                                 │
│   24  Marcus D.      40/100  40     -    -    ⏳ R2  │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ YOUR PROGRESS:                                         │
│ Round 1: ✅ 85/100 (3rd best in class!)               │
│ Round 2: ✅ 45/100 (needs practice)                   │
│ Round 3: 🔒 Starts when you're ready                  │
│                                                         │
│ 💡 TIP: Sophia is 55 points ahead. Can you catch up?  │
│                                                         │
│ [Refresh] [Start Round 3] [Close]                      │
└────────────────────────────────────────────────────────┘
```

**Final Leaderboard:**

```
┌────────────────────────────────────────────────────────┐
│ 🏆 SPRING BRAIN OLYMPICS - FINAL RESULTS              │
│ Competition Ended: Feb 11, 2:30 PM                     │
├────────────────────────────────────────────────────────┤
│ 🎉 WINNERS                                             │
│                                                         │
│ 🥇 1st Place: Sophia M. - 250/300 points              │
│    Best Round: R2 (Tower Hanoi) - 100/100             │
│                                                         │
│ 🥈 2nd Place: Liam K. - 240/300 points                │
│    Best Round: R1 (EQ) - 90/100                       │
│                                                         │
│ 🥉 3rd Place: Emma L. - 230/300 points                │
│    Best Round: R3 (Language) - 95/100                 │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ YOUR RANK: 7th of 24                                   │
│ Total Score: 185/300                                   │
│                                                         │
│ Your Performance:                                      │
│ Round 1 (EQ):       85/100 ✅ Strong!                 │
│ Round 2 (Hanoi):    45/100 ⚠️ Practice this           │
│ Round 3 (Language): 55/100 ⚠️ Could improve           │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ 🎯 WANT TO IMPROVE?                                   │
│                                                         │
│ Based on your results, we recommend practicing:        │
│ • Tower of Hanoi (planning skills)                     │
│ • Language Bee (vocabulary)                            │
│                                                         │
│ [Practice Now (with reflection)] [View Full Rankings]  │
│ [Play Competition Again] [Share Results]               │
└────────────────────────────────────────────────────────┘
```

### 9.4 Teacher Competition Analytics

```
TEACHER VIEW:

Competition: "Spring Brain Olympics"
Created: Feb 8 | Due: Feb 15
Participation: 24/24 students (100%)

┌────────────────────────────────────────────────────────┐
│ 🏆 COMPETITION RESULTS                                 │
├────────────────────────────────────────────────────────┤
│ OVERALL WINNER: 🥇 Sophia M. (250/300 pts)            │
│ Class Average: 175/300 (58%)                           │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ PERFORMANCE BY ROUND:                                  │
│                                                         │
│ Round 1 (EQ - 5 questions):                            │
│ • Class Avg: 78/100                                    │
│ • Completion: 100%                                     │
│ • Top Scorer: Sophia M. (95/100)                       │
│ ✅ Strong performance overall                          │
│                                                         │
│ Round 2 (Tower of Hanoi):                              │
│ • Class Avg: 62/100                                    │
│ • Completion: 92% (2 students gave up)                 │
│ • Top Scorer: Sophia M. (100/100)                      │
│ ⚠️ CLASS STRUGGLED - assign practice                   │
│                                                         │
│ Round 3 (Language Bee):                                │
│ • Class Avg: 75/100                                    │
│ • Completion: 96%                                      │
│ • Top Scorer: Emma L. (95/100)                         │
│ ✅ Good performance                                    │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ TOP 3 STUDENTS:                                        │
│ 1. Sophia M. - 250 pts (83%)                           │
│ 2. Liam K.   - 240 pts (80%)                           │
│ 3. Emma L.   - 230 pts (77%)                           │
│                                                         │
│ STUDENTS WHO NEED SUPPORT:                             │
│ • Marcus D. - Only completed Round 1 (quit after)      │
│ • Lily K.   - 120/300 (40%) - struggled with all      │
│                                                         │
│ 💡 RECOMMENDATIONS:                                    │
│ → Assign Tower of Hanoi practice (class-wide)         │
│ → 1-on-1 with Marcus about perseverance                │
│ → Extra support for Lily                               │
│                                                         │
│ [Assign Practice] [Download Report] [Create New]      │
└────────────────────────────────────────────────────────┘
```

---

## 10. DATABASE SCHEMA

```sql
-- ============================================
-- ACTIVITIES (SINGLE ACTIVITIES)
-- ============================================
CREATE TABLE activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  -- Creator
  created_by_user_id INT NOT NULL,
  creator_type ENUM('teacher', 'parent') NOT NULL,
  
  -- Basic Info
  title VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Skill Mapping
  primary_skill_id VARCHAR(100) NOT NULL,
  primary_skill_pillar VARCHAR(10) NOT NULL,
  
  -- Age & Difficulty
  age_min INT NOT NULL,
  age_max INT NOT NULL,
  difficulty ENUM('easy', 'medium', 'hard') NOT NULL,
  
  -- Question Source
  question_source ENUM('reuse_bank', 'ai_generated', 'manual') NOT NULL,
  question_ids JSON, -- If reusing from bank
  ai_generation_prompt TEXT, -- If AI generated
  
  -- Content
  content JSON, -- Story, images, audio
  
  -- Settings
  reflection_enabled BOOLEAN DEFAULT TRUE,
  hints_enabled BOOLEAN DEFAULT TRUE,
  time_limit_minutes INT,
  
  -- Metadata
  estimated_time_minutes INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  
  INDEX idx_creator (created_by_user_id),
  INDEX idx_skill (primary_skill_id),
  INDEX idx_age (age_min, age_max)
);

-- ============================================
-- COMPETITIONS (MULTI-GAME TOURNAMENTS)
-- ============================================
CREATE TABLE competitions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  -- Creator
  created_by_user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Assignment
  assigned_to_class_id INT,
  assigned_to_profile_ids JSON, -- If specific students
  due_date DATE,
  
  -- Settings
  total_rounds INT NOT NULL,
  total_points INT NOT NULL,
  show_live_leaderboard BOOLEAN DEFAULT TRUE,
  allow_replays BOOLEAN DEFAULT TRUE,
  round_order ENUM('sequential', 'open') DEFAULT 'sequential',
  
  -- Post-Competition
  offer_practice_after BOOLEAN DEFAULT TRUE,
  
  -- Critical Flags
  disable_reflection_gate BOOLEAN DEFAULT TRUE,
  disable_hints BOOLEAN DEFAULT TRUE,
  disable_retries BOOLEAN DEFAULT TRUE,
  enforce_time_limits BOOLEAN DEFAULT TRUE,
  
  -- Status
  status ENUM('draft', 'active', 'completed') DEFAULT 'draft',
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_creator (created_by_user_id),
  INDEX idx_class (assigned_to_class_id),
  INDEX idx_status (status)
);

-- ============================================
-- COMPETITION ROUNDS
-- ============================================
CREATE TABLE competition_rounds (
  id INT AUTO_INCREMENT PRIMARY KEY,
  competition_id INT NOT NULL,
  
  round_number INT NOT NULL,
  round_title VARCHAR(255),
  
  -- Game Type
  game_type ENUM(
    'think_feel', 'logic_detective', 'tower_hanoi', 
    'santa_delivery', 'clock_quest', 'language_bee', 'word_sudoku'
  ) NOT NULL,
  
  -- Configuration (game-specific)
  config JSON NOT NULL, -- {difficulty, questions, time_limit, etc.}
  
  -- Scoring
  max_points INT NOT NULL,
  scoring_rules JSON, -- {correct: +20, wrong: -5, speed_bonus: +10}
  
  FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE,
  INDEX idx_competition (competition_id)
);

-- ============================================
-- ACTIVITY ASSIGNMENTS
-- ============================================
CREATE TABLE activity_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  activity_id INT, -- NULL if competition
  competition_id INT, -- NULL if activity
  
  assigned_by_user_id INT NOT NULL,
  assigned_to_profile_id INT, -- NULL if class-wide
  assigned_to_class_id INT, -- NULL if individual
  
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  due_date DATE,
  priority ENUM('optional', 'recommended', 'required') DEFAULT 'recommended',
  
  notify_students BOOLEAN DEFAULT TRUE,
  notify_parents BOOLEAN DEFAULT TRUE,
  
  FOREIGN KEY (activity_id) REFERENCES activities(id),
  FOREIGN KEY (competition_id) REFERENCES competitions(id),
  INDEX idx_profile (assigned_to_profile_id),
  INDEX idx_class (assigned_to_class_id)
);

-- ============================================
-- ACTIVITY ATTEMPTS (SINGLE ACTIVITIES)
-- ============================================
CREATE TABLE activity_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  activity_id INT NOT NULL,
  profile_id INT NOT NULL,
  assignment_id INT,
  
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  duration_ms INT,
  
  -- Answers
  answers JSON NOT NULL,
  
  -- Scoring
  total_questions INT NOT NULL,
  correct_count INT NOT NULL,
  accuracy_percent DECIMAL(5,2),
  
  -- Reflection
  reflection_triggered BOOLEAN DEFAULT FALSE,
  reflection_response JSON,
  
  -- Skills Practiced
  skills_practiced JSON NOT NULL,
  
  FOREIGN KEY (activity_id) REFERENCES activities(id),
  FOREIGN KEY (profile_id) REFERENCES profiles(id),
  INDEX idx_profile (profile_id),
  INDEX idx_completed (completed_at)
);

-- ============================================
-- COMPETITION ATTEMPTS
-- ============================================
CREATE TABLE competition_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  competition_id INT NOT NULL,
  profile_id INT NOT NULL,
  
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  
  -- Overall Score
  total_score INT,
  final_rank INT,
  
  -- Round Completion
  rounds_completed INT DEFAULT 0,
  
  FOREIGN KEY (competition_id) REFERENCES competitions(id),
  FOREIGN KEY (profile_id) REFERENCES profiles(id),
  INDEX idx_competition (competition_id),
  INDEX idx_profile (profile_id)
);

-- ============================================
-- COMPETITION ROUND ATTEMPTS
-- ============================================
CREATE TABLE competition_round_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  
  competition_attempt_id INT NOT NULL,
  round_id INT NOT NULL,
  profile_id INT NOT NULL,
  
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  
  -- Scoring
  score INT,
  time_taken_ms INT,
  
  -- Performance Details
  answers JSON, -- Game-specific
  
  FOREIGN KEY (competition_attempt_id) REFERENCES competition_attempts(id),
  FOREIGN KEY (round_id) REFERENCES competition_rounds(id),
  INDEX idx_attempt (competition_attempt_id)
);

-- ============================================
-- COMPETITION LEADERBOARD (Pre-computed)
-- ============================================
CREATE TABLE competition_leaderboard (
  competition_id INT NOT NULL,
  profile_id INT NOT NULL,
  
  total_score INT NOT NULL,
  rank INT NOT NULL,
  
  round_scores JSON, -- {round1: 85, round2: 45, round3: 55}
  rounds_completed INT,
  
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  PRIMARY KEY (competition_id, profile_id),
  INDEX idx_rank (competition_id, rank)
);
```

---

## 11. API ENDPOINTS

```typescript
// ============================================
// ACTIVITY CREATION
// ============================================
POST   /api/v1/activities                    // Create single activity
GET    /api/v1/activities/:id                // Get activity
PUT    /api/v1/activities/:id                // Update activity
DELETE /api/v1/activities/:id                // Delete activity

// Question Sources
POST   /api/v1/activities/generate-ai        // AI generate questions
GET    /api/v1/questions/bank                // Get question bank
GET    /api/v1/questions/bank/:skillId       // Filter by skill

// Validation
POST   /api/v1/activities/validate           // Validate before saving

// ============================================
// COMPETITION CREATION
// ============================================
POST   /api/v1/competitions                  // Create competition
GET    /api/v1/competitions/:id              // Get competition
PUT    /api/v1/competitions/:id              // Update competition
DELETE /api/v1/competitions/:id              // Delete competition

// Rounds
POST   /api/v1/competitions/:id/rounds       // Add round
PUT    /api/v1/competitions/:id/rounds/:roundId  // Update round
DELETE /api/v1/competitions/:id/rounds/:roundId  // Delete round

// ============================================
// ASSIGNMENTS
// ============================================
POST   /api/v1/assignments                   // Assign activity or competition
GET    /api/v1/assignments/class/:classId    // Get class assignments
GET    /api/v1/assignments/student/:profileId  // Get student assignments
DELETE /api/v1/assignments/:id               // Delete assignment

// ============================================
// STUDENT PLAY
// ============================================
// Single Activities
POST   /api/v1/activities/:id/start          // Start activity
POST   /api/v1/activities/:id/answer         // Submit answer
POST   /api/v1/activities/:id/complete       // Complete activity
POST   /api/v1/activities/:id/reflection     // Submit reflection

// Competitions
POST   /api/v1/competitions/:id/start        // Start competition
POST   /api/v1/competitions/:id/round/:roundId/start  // Start round
POST   /api/v1/competitions/:id/round/:roundId/answer // Submit answer
POST   /api/v1/competitions/:id/round/:roundId/complete  // Complete round
GET    /api/v1/competitions/:id/leaderboard  // Get live leaderboard

// ============================================
// ANALYTICS
// ============================================
// Teacher
GET    /api/v1/analytics/teacher/activity/:activityId  // Activity analytics
GET    /api/v1/analytics/teacher/competition/:competitionId  // Competition analytics
GET    /api/v1/analytics/teacher/class/:classId  // Class overview

// Parent
GET    /api/v1/analytics/parent/child/:profileId/activities  // Child activities
GET    /api/v1/analytics/parent/child/:profileId/competitions  // Child competitions

// Student
GET    /api/v1/analytics/student/:profileId/progress  // Own progress
```

---

## 12. UI/UX SPECIFICATIONS

### 12.1 Design Principles

**Teacher/Parent Interface:**
- Clean, professional
- Fast creation (<2 min goal)
- Clear validation feedback
- Preview before publish

**Student Interface:**
- Age-appropriate (5 themes)
- Clear task separation (assignments vs games)
- Competition excitement (live updates)
- Encouragement over punishment

### 12.2 Color System

```css
:root {
  /* Activity Types */
  --activity-single: #2196F3;     /* Blue */
  --activity-competition: #FF9800; /* Orange */
  
  /* Status Colors */
  --status-new: #4CAF50;          /* Green */
  --status-due-soon: #FF9800;     /* Orange */
  --status-overdue: #F44336;      /* Red */
  --status-complete: #9E9E9E;     /* Gray */
  
  /* Competition */
  --rank-gold: #FFD700;
  --rank-silver: #C0C0C0;
  --rank-bronze: #CD7F32;
  --leaderboard-live: #F44336;    /* Red (live indicator) */
}
```

### 12.3 Responsive Breakpoints

```css
/* Mobile (primary for students) */
@media (max-width: 767px) {
  .task-card { width: 280px; }
  .choice-button { min-height: 60px; }
}

/* Tablet */
@media (min-width: 768px) and (max-width: 1023px) {
  .activity-creator { max-width: 700px; }
}

/* Desktop (teachers/parents) */
@media (min-width: 1024px) {
  .activity-creator {
    display: grid;
    grid-template-columns: 300px 1fr 300px;
  }
}
```

---

## 13. IMPLEMENTATION ROADMAP

### Phase 1: Single Activity MVP (Weeks 1-4)

**Week 1-2: Backend**
- [ ] Database schema
- [ ] Activity CRUD APIs
- [ ] Question bank integration
- [ ] Validation engine

**Week 3-4: Teacher/Parent UI**
- [ ] Activity creator interface
- [ ] Skill selector
- [ ] Question source selector (3 tiers)
- [ ] Preview & assignment

**Deliverable:** Teachers can create and assign single activities using question bank

---

### Phase 2: AI Generation (Weeks 5-6)

**Week 5:**
- [ ] Claude API integration
- [ ] AI prompt templates
- [ ] Content validation for AI output
- [ ] Error handling & retry

**Week 6:**
- [ ] AI generation UI
- [ ] Regeneration capability
- [ ] Edit AI-generated questions
- [ ] Testing with real teachers

**Deliverable:** AI generates activities in <30s

---

### Phase 3: Student Experience (Weeks 7-9)

**Week 7:**
- [ ] Activity player UI (5 age groups)
- [ ] Question rendering
- [ ] Answer submission
- [ ] Feedback animations (Lottie)

**Week 8:**
- [ ] TTS integration
- [ ] Reflection Gate integration
- [ ] Progress tracking
- [ ] Completion screens

**Week 9:**
- [ ] Task discovery UI (top section)
- [ ] Filter system
- [ ] Mobile optimization
- [ ] Accessibility

**Deliverable:** Students can complete assigned activities

---

### Phase 4: Competition Mode (Weeks 10-12)

**Week 10:**
- [ ] Competition creation UI
- [ ] Round builder (drag-drop)
- [ ] Game type integration (all 7 games)
- [ ] Scoring system

**Week 11:**
- [ ] Competition player UI
- [ ] Live leaderboard
- [ ] Round progression
- [ ] Disable reflection/hints

**Week 12:**
- [ ] Final rankings
- [ ] Post-competition practice offer
- [ ] Competition analytics
- [ ] Email notifications

**Deliverable:** Full competition mode functional

---

### Phase 5: Analytics & Reports (Weeks 13-14)

**Week 13:**
- [ ] Teacher analytics dashboard
- [ ] Class performance view
- [ ] Individual student deep-dive
- [ ] Competition results

**Week 14:**
- [ ] Parent dashboard integration
- [ ] Unified progress view
- [ ] Reflection transparency
- [ ] Download/export reports

**Deliverable:** Complete analytics for all stakeholders

---

### Phase 6: Polish & Launch (Weeks 15-16)

**Week 15:**
- [ ] UI/UX polish
- [ ] Performance optimization
- [ ] Bug fixes
- [ ] User testing (50 teachers)

**Week 16:**
- [ ] Beta launch (500 teachers)
- [ ] Collect feedback
- [ ] Monitor metrics
- [ ] Full launch prep

**Deliverable:** Production-ready platform

---

## 14. SUCCESS METRICS

### 14.1 Adoption (Month 1)

**Teachers:**
- 60% create ≥1 activity
- 80% use AI generation (vs manual)
- <2 min average creation time
- 70% publish (vs save as draft)

**Parents:**
- 30% create ≥1 home activity
- 90% use question bank (vs AI)
- <1 min average creation time

**Students:**
- 70% complete assigned activities
- 85% complete competitions

### 14.2 Engagement (Month 3)

**Activity Usage:**
- 50% of teachers create weekly
- Avg 3 activities/teacher/month
- 15% create competitions

**Student Completion:**
- 75% completion rate (activities)
- 90% completion rate (competitions)
- 65% replay rate

**Quality:**
- 4.5+ teacher rating
- 90% pass validation first try
- <5% safety flags

### 14.3 Learning Impact (Month 6)

**Skill Mastery:**
- Activities contribute 30% of progress
- 20% faster mastery with activities + games
- 60% meaningful reflection engagement

**Competition Impact:**
- 2x practice rate after competitions
- 40% improvement in competition skills

**Parent Engagement:**
- 50% view activity results weekly
- 40% read teaching guides
- 30% create custom home activities

---

## 15. OPEN QUESTIONS & FUTURE ENHANCEMENTS

### 15.1 V2 Features (3-6 months)

**Parent Competition Mode:**
- Family tournaments
- Siblings compete
- Parent participation

**Activity Marketplace:**
- Teachers share activities
- Rating and review system
- Featured activities

**Advanced AI:**
- Personalized question difficulty
- Adaptive learning paths
- Predictive recommendations

### 15.2 V3 Features (6-12 months)

**Student Creation:**
- Ages 11+ can create activities
- Peer learning
- Heavy moderation

**Multi-Language:**
- Spanish, French, German
- Auto-translate activities

**AR/Voice:**
- AR-based activities
- Voice answer input

---

## 16. CRITICAL REMINDERS

### ✅ MUST DO:

1. **Default to Question Bank** — 80% should use Tier 1
2. **Competition = No Reflection** — Enforce strictly
3. **Validate Everything** — Age, safety, pedagogy
4. **Tasks Visible Top** — Can't miss assignments
5. **Live Leaderboard** — Real-time updates

### ❌ DON'T DO:

1. Show all 150 questions in dropdown
2. Let competitions trigger reflection
3. Make teachers search/filter manually
4. Hide assigned tasks below fold
5. Allow creation without validation

---

**DOCUMENT COMPLETE — READY FOR IMPLEMENTATION! 🚀**

**Version:** 2.0  
**Last Updated:** February 11, 2026  
**Status:** ✅ FINAL — APPROVED FOR DEVELOPMENT

---

**END OF DOCUMENT**
