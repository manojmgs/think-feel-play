# 📊 QUESTION HISTORY & TARGETED PRACTICE SYSTEM
## Complete Specification for Weak Area Detection & Practice Modes

**Version:** 1.0  
**Created:** February 8, 2026  
**Status:** FINAL — Ready for Implementation  
**Part of:** Skill-Tac-Toe Learning System

---

## 📋 EXECUTIVE SUMMARY

### The Problem
Parents ask: "My kid scored 65% in Math—but what does that mean? Which topics are weak?"

### The Solution
**Question-level tracking** that shows parents EXACTLY which questions failed and why, plus a **3-tier practice system** to target weak areas.

### Key Features
1. **Complete Question History** (save everything, display selectively)
2. **Sub-Skill Performance Breakdown** (Strong 🟢 / In Progress 🟡 / Struggling 🔴)
3. **Failed Question Analysis** (which questions, how many times, patterns)
4. **3-Tier Practice System:**
   - Auto-recommend (system suggests)
   - Parent-forced (required before other games)
   - Kid-initiated ("Practice Mode" button)

---

## 1. QUESTION HISTORY STORAGE

### Save Everything, Display Selectively

**Database Policy:**
```
✅ Save: ALL question attempts (forever)
📊 Display: Last 30 days (expandable to all-time)
```

**Why save everything:**
- Machine learning (improve difficulty over time)
- Dispute resolution
- IEP reports (schools need 6-month history)
- Pattern detection ("always fails budgeting on Mondays")

**What we track per question:**
```typescript
{
  question_id: "fin_042",
  is_correct: false,
  attempt_number: 3, // Third try on this question
  time_to_answer_ms: 4200,
  attempted_at: "2026-02-08T16:00:00Z",
  was_in_practice_mode: false,
  was_reflection_triggered: true
}
```

---

## 2. PARENT VIEW: SUB-SKILL BREAKDOWN

### Dashboard Location
**Parent Dashboard → Tap Pillar Card → Detail View**

### What Parents See

```
💰 Financial Literacy — Sofia (Age 7)
══════════════════════════════════════

Overall: 62% mastery

🟢 STRONG (80%+)
✓ Counting Money (88%) — 12 questions, 11 correct
✓ Needs vs Wants (85%) — 8 questions, 7 correct

🟡 IN PROGRESS (40-79%)
⏳ Budgeting (67%) — 15 questions, 10 correct
   Trend: ↑ +10% from last week

🔴 STRUGGLING (<40%)
⚠️ Trade-offs (33%) — 6 questions, 2 correct
   Trend: ↓ -5% (getting worse!)
   
   Common Mistakes:
   • Doesn't consider consequences (4 times)
   • Picks immediate gratification (3 times)
   
   [🎯 Force Practice] [📚 Teaching Guide]
```

---

## 3. QUESTION-LEVEL HISTORY

### Parent Clicks "View Questions" → Sees Failed Questions

```
💰 Trade-offs — Question History
══════════════════════════════════════

Question #1 — Failed 3/3 attempts

┌─────────────────────────────────────┐
│ You have €10. You want:             │
│ • €7 toy (play now)                 │
│ • Save for €15 game (wait 2 weeks)  │
│ Which should you choose?            │
└─────────────────────────────────────┘

Attempts:
• Feb 6: ❌ "Buy toy now"
• Feb 7: ❌ "Buy toy now"
• Feb 8: ❌ "Buy toy now"
✓ Correct: "Save for game"

🤖 AI Analysis:
Sofia picks immediate gratification over 
delayed rewards. Normal for age 7 (impulse 
control still forming).

💡 How to Help:
Practice at home: "If you wait until 
Saturday, we can get bigger ice cream..."

[📚 Full Teaching Guide] [🎯 Practice This]
```

---

## 4. KID VIEW: LIMITED HISTORY

### Age 3-7: NO history
- Show badges, streaks only
- Avoid performance anxiety

### Age 8-10: Last 5 games
```
Your Recent Games
─────────────────
Today:    Math-Tac-Toe  Won! 🏆
Today:    EQ-Tac-Toe    Lost
Yesterday: Math-Tac-Toe  Won! 🏆

Win Streak: 2 games! 🔥
```

### Age 11+: Last 10 games + trends
```
Recent Games (Last 10)
──────────────────────────────
Mode          Result  Accuracy
Math-Tac-Toe  Win     80%
EQ-Tac-Toe    Loss    60%

Your Trends:
📈 Planning time +15%
📊 Win rate: 70%
```

---

## 5. WEAK AREA DETECTION

### Algorithm

```typescript
function classifySkill(mastery: number): Status {
  if (mastery === 0) return 'not-started';
  if (mastery < 40) return 'struggling'; // 🔴 RED ALERT
  if (mastery < 80) return 'in-progress';
  return 'mastered';
}
```

### Priority Order for Recommendations

```
1. Struggling skills (<40%) → URGENT
2. In-progress skills (40-79%) → RECOMMENDED
3. Mastered skills (80%+) → Spaced repetition
4. New content → Keep it fresh
```

---

## 6. 3-TIER PRACTICE SYSTEM

### Tier 1: Auto-Recommend (Passive)

**Kid sees:**
```
🌟 RECOMMENDED FOR YOU:

┌────────────────────────────┐
│ 💰 Money-Tac-Toe           │
│ "Let's practice Trade-offs!"│
│ You're at 33% - let's get  │
│ you to 50%!                │
│ [Play Now →]               │
└────────────────────────────┘

OR PICK ANY:
[All games shown below]
```

**Logic:**
- System detects struggling skill (33%)
- Recommends it as top choice
- Kid can override and pick different game

---

### Tier 2: Parent-Forced (Active, Required)

**Parent Dashboard:**
```
⚠️ Trade-offs — Struggling (33%)

🎯 FORCE PRACTICE MODE

Require Sofia to complete:
( ) 1 game
(●) 3 games (recommended)
( ) Until 50% mastery

[✓ Require Practice]
```

**Kid sees:**
```
🎯 Practice Challenge from Mom

Complete 3 games to unlock other modes.

Progress: [██░░░] 1 of 3 done

Why? You're at 33% and we know you 
can do better! Let's get you to 50%! 💪

[Start Money-Tac-Toe] ← Only option

(Other games locked until you finish)
```

**After completion:**
```
🎉 Practice Challenge Complete!

Trade-offs: 33% → 45% (↑ 12%)

All games unlocked! 🎮
Mom will see how hard you worked! 💙
```

---

### Tier 3: Kid-Initiated Practice Mode (Voluntary)

**Main Menu Button:**
```
┌────────────────────────────┐
│ 🎯 PRACTICE MODE           │
│ "Get better at what's hard!"│
│ [Start Practice Mode →]    │
└────────────────────────────┘
```

**Flow:**

**Step 1: Choose Focus**
```
🎯 Practice Mode

Choose what to work on:

┌────────────────────────────┐
│ 💰 Trade-offs (33%)        │
│ You've struggled with 4    │
│ questions. Let's fix that! │
│ [Practice This →]          │
└────────────────────────────┘
```

**Step 2: Practice Session**
```
🎯 Practice — Trade-offs

Current: 33% → Goal: 50%
Progress: [████████░░] 40%

Questions: 5 answered, 3 correct

[Continue →] [Take a Break]
```

**Step 3: Completion**
```
🎉 Practice Complete!

Trade-offs: 33% → 47% (↑ 14%)

🏆 Badges Earned:
• Practice Champion
• Fast Learner (+14% in one session!)

[Practice More] [Back to Games]
```

---

## 7. DATABASE SCHEMA

### Question Attempts (Full History)

```sql
CREATE TABLE question_attempts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  session_id VARCHAR(50) NOT NULL,
  question_id VARCHAR(50) NOT NULL,
  
  -- Question snapshot (denormalized)
  pillar VARCHAR(10) NOT NULL,
  sub_skill_id VARCHAR(100) NOT NULL,
  difficulty ENUM('easy', 'medium', 'hard', 'expert'),
  question_text TEXT,
  
  -- Attempt details
  attempt_number INT DEFAULT 1,
  selected_choice_id VARCHAR(50),
  is_correct BOOLEAN NOT NULL,
  time_to_answer_ms INT,
  attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Context
  was_reflection_triggered BOOLEAN DEFAULT FALSE,
  was_in_practice_mode BOOLEAN DEFAULT FALSE,
  was_parent_forced BOOLEAN DEFAULT FALSE,
  
  INDEX idx_profile_skill (profile_id, sub_skill_id),
  INDEX idx_correct (profile_id, is_correct)
);
```

### Skill Performance Summary (Aggregated)

```sql
CREATE TABLE skill_performance_summary (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  sub_skill_id VARCHAR(100) NOT NULL,
  
  -- Aggregates
  total_attempts INT DEFAULT 0,
  correct_count INT DEFAULT 0,
  accuracy_percent DECIMAL(5,2),
  
  -- Question tracking
  failed_question_ids JSON, -- ["q1", "q2"]
  mastered_question_ids JSON,
  
  -- Status
  mastery_level DECIMAL(5,2), -- 0-100
  status ENUM('not-started', 'struggling', 'in-progress', 'mastered'),
  
  -- Temporal
  last_practiced_at TIMESTAMP,
  first_practiced_at TIMESTAMP,
  
  -- Trend
  mastery_trend VARCHAR(20), -- 'improving', 'declining'
  mastery_change_last_week DECIMAL(5,2),
  
  UNIQUE KEY (profile_id, sub_skill_id)
);
```

### Parent Practice Requirements

```sql
CREATE TABLE parent_practice_requirements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  sub_skill_id VARCHAR(100) NOT NULL,
  
  games_required INT NOT NULL,
  games_completed INT DEFAULT 0,
  mastery_target INT, -- e.g., 50
  
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  
  mastery_at_start DECIMAL(5,2),
  mastery_at_end DECIMAL(5,2)
);
```

---

## 8. API ENDPOINTS

### Get Weak Areas
```
GET /api/v1/profiles/:id/weak-areas

Response:
{
  "struggling": [{
    "subSkillId": "FIN_TRADE_OFFS",
    "mastery": 33,
    "totalAttempts": 6,
    "correctAttempts": 2,
    "failedQuestions": [...],
    "commonPatterns": [...]
  }],
  "inProgress": [...],
  "mastered": [...]
}
```

### Get Question History
```
GET /api/v1/profiles/:id/questions/history?subSkillId=FIN_TRADE_OFFS&days=30

Response:
{
  "total": 6,
  "correct": 2,
  "wrong": 4,
  "attempts": [{
    "questionId": "fin_042",
    "questionText": "€7 toy now OR €15 game later?",
    "attemptNumber": 3,
    "isCorrect": false,
    "attemptedAt": "2026-02-08T16:00:00Z"
  }]
}
```

### Force Practice (Parent)
```
POST /api/v1/profiles/:id/practice-requirements

Body:
{
  "subSkillId": "FIN_TRADE_OFFS",
  "gamesRequired": 3
}

Response:
{
  "requirementId": 789,
  "message": "Practice requirement created"
}
```

### Get Practice Questions
```
GET /api/v1/profiles/:id/practice-questions?subSkillId=FIN_TRADE_OFFS

Response:
{
  "questions": [...], // Mix of failed + new
  "focusSkill": {
    "currentMastery": 33,
    "targetMastery": 50
  }
}
```

---

## 9. IMPLEMENTATION CHECKLIST

### Phase 1: Backend (Week 1-2)
- [ ] Create tables
- [ ] Build aggregation job (nightly)
- [ ] Implement weak area detection
- [ ] Create all API endpoints

### Phase 2: Parent Dashboard (Week 3-4)
- [ ] Sub-skill breakdown view
- [ ] Question history view
- [ ] Force practice controls

### Phase 3: Kid Interface (Week 5-6)
- [ ] Recent games view
- [ ] Practice Mode button
- [ ] Practice Mode flow
- [ ] Forced practice UI

### Phase 4: Testing (Week 7)
- [ ] Test with 10 families
- [ ] Performance testing
- [ ] A/B test messaging

---

## 10. SUCCESS METRICS

**Month 1:**
- 50% of parents view question history
- 30% use force practice
- 20% of kids use practice mode voluntarily

**Month 3:**
- 70% view history weekly
- 50% report knowing "exactly what to work on"
- 40% faster mastery with targeted practice

---

**DOCUMENT COMPLETE. Ready to implement! 🚀**

**References:**
- SKILL_TAC_TOE_PRD_EXECUTIVE_SUMMARY.md (Main PRD)
- PARENT_DASHBOARD_DESIGN_V3.md (UI specs)
- SKILL_ANALYSIS_AND_RULE_ENGINE_V2.md (Mastery calculations)
