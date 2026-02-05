# 🎨 PARENT DASHBOARD DESIGN V3.0
## Think-Feel-Play — Complete UX/UI Specification with AI Integration

**Version:** 3.0  
**Created:** February 5, 2026  
**Status:** Production Design Specification  
**For:** Design Team, Frontend Developers, Product Owners

---

> **Context:** This design incorporates insights from PARENT_DASHBOARD_ULTIMATE_FEATURE_SPEC.md (mother of 3's perspective) + per-child settings (hide/lock/difficulty) + AI recommendations + game education system.

---

## 📋 TABLE OF CONTENTS

1. [Design Philosophy](#1-design-philosophy)
2. [Information Architecture](#2-information-architecture)
3. [AI Integration Points](#3-ai-integration-points)
4. [Per-Child Settings System](#4-per-child-settings-system)
5. [Game & Skill Education](#5-game--skill-education)
6. [Screen-by-Screen Design](#6-screen-by-screen-design)
7. [Component Library](#7-component-library)
8. [Mobile Responsiveness](#8-mobile-responsiveness)
9. [Implementation Priority](#9-implementation-priority)

---

# 1. DESIGN PHILOSOPHY

## Core Principles

### 1. **Glanceable** (5-Second Rule)
Parent should understand status in 5 seconds:
- ✅ Green = good
- 🟡 Yellow = attention needed
- 🔴 Red = intervention required

### 2. **Actionable** (One-Click Actions)
Every insight → immediate action:
- "Sofia struggling" → [Adjust Difficulty] [Send Encouragement]
- "Liam inactive 3 days" → [Send Reminder] [Check In]

### 3. **Multi-Child First**
Default view = all kids. Single-child view = one tap away.

### 4. **AI-Augmented, Not AI-Driven**
AI suggests, parent decides. Never auto-execute actions.

### 5. **Educational** (Teach Parents Too)
Don't just show data—explain what it means and why it matters.

---

# 2. INFORMATION ARCHITECTURE

## Dashboard Layout (3-Layer Hierarchy)

```
┌─────────────────────────────────────────────────────────────┐
│ TOP BAR (Always Visible — Sticky)                          │
│ [☰] Martinez Family [▼] [🔔3] [⚙️] [👤Sarah]              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ LAYER 1: TODAY (0-20% scroll)                              │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│ │🤖 AI Daily  │ │Last Sessions│ │Conversation │           │
│ │Insight      │ │Summary      │ │Starter      │           │
│ └─────────────┘ └─────────────┘ └─────────────┘           │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ LAYER 2: THIS WEEK (20-70% scroll)                         │
│                                                             │
│ [Quick Switch: All Kids | Emma | Sofia | Liam]            │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ EMMA (6) — Overall: 72% ↑12%  🎉 2 new skills        │  │
│ │ [💜 EQ] [🧩 LOGIC] [💰 FIN 🔒] [🏠 LIFE 🔒] ...      │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ SOFIA (12) — Overall: 89% ↑5%  🔥 10-day streak      │  │
│ │ [💜 EQ] [🧩 LOGIC] [💰 FIN] [🏠 LIFE] [💻 TECH] ...  │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ LIAM (15) — Overall: 45% → Flat  ⚠️ Check in         │  │
│ │ [💜 EQ] [🧩 LOGIC] [💰 FIN] [🏠 LIFE] [💻 TECH] ...  │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ LAYER 3: LONG-TERM (70-100% scroll)                        │
│                                                             │
│ 📊 Growth Charts | 🏆 Milestones | 📅 Timeline            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

# 3. AI INTEGRATION POINTS

## Where AI Adds Value (7 Key Areas)

### 🤖 AI Point 1: Daily Insight (Top Priority)

**What It Does:**
Analyzes all 3 kids' progress overnight → generates ONE actionable insight for parent.

**Example Outputs:**

```
┌─────────────────────────────────────────────────────────┐
│ 🤖 AI Daily Insight — Wednesday, Feb 5                  │
├─────────────────────────────────────────────────────────┤
│ Priority: 🔴 HIGH                                       │
│                                                         │
│ Liam hasn't played in 3 days (unusual for him).        │
│ Possible reasons:                                       │
│ • Lost interest (he's on a plateau)                    │
│ • Too busy with school                                 │
│ • Difficulty too low (he's bored)                      │
│                                                         │
│ 💡 AI Recommendation:                                   │
│ Unlock "Expert" difficulty for Liam and send him       │
│ a challenge: "Think you can beat the hardest level?"   │
│                                                         │
│ [Send Challenge] [Adjust Settings] [Talk to Liam]      │
│ [Dismiss] [Remind Me Tomorrow]                          │
└─────────────────────────────────────────────────────────┘
```

**AI Logic:**
1. Detect anomaly (3 days inactive vs. usual daily play)
2. Analyze context (recent sessions all "easy" difficulty, 95% success rate)
3. Hypothesize cause (too easy = boredom)
4. Suggest intervention (increase difficulty + gamify challenge)

---

### 🤖 AI Point 2: Skill Recommendation Engine

**What It Does:**
Suggests next skill for each child based on mastery + readiness + cross-pillar transfer.

**Example Output:**

```
┌─────────────────────────────────────────────────────────┐
│ 🎯 Next Skills Recommended for Sofia                    │
├─────────────────────────────────────────────────────────┤
│ 1. FIN_BASIC_INVESTMENT (Confidence: 92%)               │
│    Why: Sofia mastered budgeting & trade-offs.         │
│         Her strong LOGIC_SYSTEMS thinking transfers     │
│         well to investment concepts.                    │
│    Next step: [Unlock This Skill]                      │
│                                                         │
│ 2. CIVIC_LEADERSHIP (Confidence: 78%)                  │
│    Why: Sofia's empathy + teamwork scores are high.    │
│         Leadership builds on these foundations.         │
│    Next step: [Unlock This Skill]                      │
│                                                         │
│ 3. TECH_AI_LITERACY (Confidence: 65%)                  │
│    Why: Sofia is curious about AI (parent note).       │
│         Age-appropriate for 12+.                        │
│    Next step: [Unlock This Skill]                      │
└─────────────────────────────────────────────────────────┘
```

**AI Logic:**
1. Check mastered skills (FIN_BUDGETING, FIN_TRADE_OFFS ✓)
2. Detect cross-pillar transfer (LOGIC_SYSTEMS → FIN_BASIC_INVESTMENT)
3. Rank by confidence (skill tree + prerequisite completion)
4. Surface top 3 recommendations

---

### 🤖 AI Point 3: Conversation Starter Generator

**What It Does:**
Generates personalized, context-aware conversation prompts daily.

**Example Output:**

```
┌─────────────────────────────────────────────────────────┐
│ 💬 Today's Conversation Starter for Emma                │
├─────────────────────────────────────────────────────────┤
│ Emma just practiced empathy in "Think & Feel" today.   │
│                                                         │
│ 🎯 Ask her (in your own words):                        │
│ "I noticed you played a game about feelings today.     │
│  Can you tell me about a time when a friend felt       │
│  sad? What did you do to help them feel better?"       │
│                                                         │
│ 🧠 Why This Matters:                                    │
│ This bridges game learning → real-life empathy.        │
│ Open-ended questions develop emotional intelligence    │
│ faster than yes/no questions.                          │
│                                                         │
│ 📊 Research: Kids who discuss emotions with parents    │
│     develop 2.3x stronger empathy skills (Dunn, 2004). │
│                                                         │
│ [✓ I Asked This] [Save for Later] [Generate Another]   │
└─────────────────────────────────────────────────────────┘
```

**AI Logic:**
1. Detect skill practiced today (EQ_EMPATHY)
2. Generate age-appropriate prompt (6-year-old language)
3. Add pedagogical explanation (why it matters)
4. Include research citation (build parent confidence)

---

### 🤖 AI Point 4: Difficulty Auto-Adjuster

**What It Does:**
Monitors child's ZPD (60-80% success rate) and suggests difficulty changes.

**Example Output:**

```
┌─────────────────────────────────────────────────────────┐
│ ⚙️ Difficulty Adjustment Needed — Sofia                 │
├─────────────────────────────────────────────────────────┤
│ Current: Medium                                         │
│ Success Rate (last 10 questions): 94%                  │
│                                                         │
│ 🤖 AI Analysis:                                         │
│ Sofia is mastering "Medium" too easily. She's ready    │
│ for harder challenges to stay in optimal learning zone.│
│                                                         │
│ 💡 Recommendation: Increase to "Hard"                  │
│                                                         │
│ What this means:                                        │
│ • More complex scenarios                                │
│ • Multiple-step reasoning required                      │
│ • Still age-appropriate (12+)                          │
│                                                         │
│ Target success rate: 60-80% (optimal growth zone)      │
│                                                         │
│ [Auto-Adjust to Hard] [Keep Medium] [Remind Me Later]  │
└─────────────────────────────────────────────────────────┘
```

**AI Logic:**
1. Track success rate (94% over last 10 questions)
2. Compare to ZPD target (60-80%)
3. Detect ceiling effect (too easy)
4. Suggest next difficulty level
5. Explain rationale (stay in growth zone)

---

### 🤖 AI Point 5: Real-World Activity Matcher

**What It Does:**
Suggests real-world activities based on recent skills + family context.

**Example Output:**

```
┌─────────────────────────────────────────────────────────┐
│ 🌍 Real-World Activity Suggestion                       │
├─────────────────────────────────────────────────────────┤
│ 🤖 AI noticed:                                          │
│ • Sofia mastered FIN_BUDGETING this week               │
│ • Weekend coming up                                     │
│ • You mentioned "family trips" in settings             │
│                                                         │
│ 💡 Try This: Weekend Budget Challenge                  │
│                                                         │
│ Give Sofia €50 for Saturday family outing.             │
│ Let her plan:                                           │
│ • Lunch budget (€15-20)                                │
│ • Activity budget (€20-25)                             │
│ • Emergency fund (€5-10)                               │
│                                                         │
│ On Saturday, let her manage the money and make         │
│ real-time decisions. Reflect together on Sunday:       │
│ "What would you do differently next time?"             │
│                                                         │
│ 🎯 Skills Reinforced:                                   │
│ Budgeting, Trade-offs, Real-world math, Decision-making│
│                                                         │
│ [We'll Try This!] [Not Right Now] [Suggest Another]    │
└─────────────────────────────────────────────────────────┘
```

**AI Logic:**
1. Detect recent skill mastery (FIN_BUDGETING)
2. Check calendar context (weekend)
3. Read parent preferences (family trips enabled)
4. Generate contextual activity
5. Specify amounts, steps, reflection prompts

---

### 🤖 AI Point 6: Sibling Learning Synergy Detector

**What It Does:**
Identifies when siblings can learn together (collaborative, not competitive).

**Example Output:**

```
┌─────────────────────────────────────────────────────────┐
│ 👫 Sibling Synergy Opportunity                          │
├─────────────────────────────────────────────────────────┤
│ 🤖 AI noticed:                                          │
│ • Emma (6) is working on EQ_CONFLICT_RESOLUTION        │
│ • Sofia (12) is working on CIVIC_FAIRNESS              │
│ • Both skills involve resolving disagreements          │
│                                                         │
│ 💡 Try This Together:                                   │
│ "The Sharing Challenge"                                 │
│                                                         │
│ Give them ONE toy/snack to share for the afternoon.    │
│ Rules:                                                  │
│ 1. They must agree on how to share fairly              │
│ 2. No parent intervention (unless unsafe)              │
│ 3. Reflect together: "How did you decide?"             │
│                                                         │
│ What Emma learns: Negotiating with older sibling       │
│ What Sofia learns: Being fair to younger sibling       │
│                                                         │
│ 🎯 Skills Reinforced:                                   │
│ Empathy, Fairness, Communication, Problem-solving      │
│                                                         │
│ [Try This Activity] [Not Interested] [Save for Later]  │
└─────────────────────────────────────────────────────────┘
```

**AI Logic:**
1. Detect overlapping skill domains (EQ + CIVIC both involve conflict/fairness)
2. Design age-appropriate collaborative activity
3. Specify roles (Emma negotiates, Sofia models fairness)
4. Highlight learning for each child

---

### 🤖 AI Point 7: Intervention Alert System

**What It Does:**
Detects patterns requiring parent intervention (struggling, plateauing, disengaging).

**Example Output:**

```
┌─────────────────────────────────────────────────────────┐
│ ⚠️ Intervention Suggested — Emma                        │
├─────────────────────────────────────────────────────────┤
│ 🤖 Pattern Detected: Consistent Struggle                │
│                                                         │
│ Emma has attempted EQ_SELF_REGULATION 8 times          │
│ over 2 weeks with <40% success rate.                   │
│                                                         │
│ This is unusual because:                                │
│ • She mastered previous skills easily (80%+ success)   │
│ • Planning time is normal (4.2s avg)                   │
│ • She's engaged (completes sessions)                   │
│                                                         │
│ 💡 Possible Causes:                                     │
│ 1. Self-regulation is developmentally challenging      │
│    for 6-year-olds (normal, no concern)                │
│ 2. Difficulty might be too high for this specific skill│
│ 3. Real-world stressors affecting emotional regulation │
│    (check if anything changed at school/home)          │
│                                                         │
│ 🎯 AI Recommendation:                                   │
│ • Temporarily lock this skill (come back in 2 months)  │
│ • Focus on mastering other EQ skills first             │
│ • Check in with Emma: "Is anything bothering you?"     │
│                                                         │
│ [Pause This Skill] [Keep Practicing] [Talk to Support] │
└─────────────────────────────────────────────────────────┘
```

**AI Logic:**
1. Detect persistent struggle (8 attempts, <40% success)
2. Compare to baseline (previous skills 80%+)
3. Rule out engagement issues (completes sessions)
4. Hypothesize causes (developmental vs. difficulty vs. external)
5. Recommend intervention (pause + check in)

---

## AI Transparency & Control

### Parent Always in Control

```
┌─────────────────────────────────────────────────────────┐
│ 🤖 AI Settings                                          │
├─────────────────────────────────────────────────────────┤
│ AI Insights:                                            │
│ ☑ Daily Insight (one per day)                          │
│ ☑ Skill Recommendations (weekly)                       │
│ ☑ Conversation Starters (daily)                        │
│ ☑ Difficulty Suggestions (as needed)                   │
│ ☑ Real-World Activity Matcher (weekly)                 │
│ ☑ Sibling Synergy Detector (as opportunities arise)    │
│ ☑ Intervention Alerts (urgent only)                    │
│                                                         │
│ Auto-Execute (AI acts without asking):                 │
│ ☐ Auto-adjust difficulty (not recommended)             │
│ ☐ Auto-unlock skills (not recommended)                 │
│ ☐ Auto-send reminders to kids (not recommended)        │
│                                                         │
│ 💡 We recommend: AI suggests, you decide.              │
│                                                         │
│ [Save Changes] [Reset to Defaults]                     │
└─────────────────────────────────────────────────────────┘
```

---

# 4. PER-CHILD SETTINGS SYSTEM

## Settings Panel (Per Child)

```
┌─────────────────────────────────────────────────────────┐
│ ⚙️ Settings for Sofia (12)                              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ PILLARS & SKILLS                                        │
│ ├─ 💜 Emotional Intelligence (EQ)                       │
│ │   Status: Unlocked ✓                                 │
│ │   Difficulty: Auto-adjust (Easy → Expert)            │
│ │   [Manage Skills ▼]                                  │
│ │                                                       │
│ ├─ 🧩 Logical Reasoning (LOGIC)                        │
│ │   Status: Unlocked ✓                                 │
│ │   Difficulty: Auto-adjust (Easy → Expert)            │
│ │   [Manage Skills ▼]                                  │
│ │                                                       │
│ ├─ 💰 Financial Literacy (FIN) — Premium               │
│ │   Status: Unlocked ✓                                 │
│ │   Difficulty: Locked to Medium-Hard                  │
│ │   [Manage Skills ▼]                                  │
│ │                                                       │
│ ├─ 🏠 Life Mastery (LIFE) — Premium                    │
│ │   Status: Unlocked ✓                                 │
│ │   Difficulty: Auto-adjust (Medium → Expert)          │
│ │   [Manage Skills ▼]                                  │
│ │                                                       │
│ ├─ 💻 Digital & Tech Thinking (TECH) — Premium         │
│ │   Status: Unlocked ✓                                 │
│ │   Difficulty: Auto-adjust (Medium → Expert)          │
│ │   [Manage Skills ▼]                                  │
│ │                                                       │
│ └─ 🤝 Social & Civic Responsibility (CIVIC) — Premium  │
│     Status: Partially Hidden (2 skills hidden)         │
│     Difficulty: Auto-adjust (Easy → Hard)              │
│     [Manage Skills ▼]                                  │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ TIME LIMITS                                             │
│ ├─ Daily Max: 30 minutes                               │
│ ├─ Session Max: 25 minutes (age-appropriate)           │
│ ├─ Time Window: 4pm - 8pm (after homework)            │
│ └─ Enforce Limits: ☑ Yes                               │
│                                                         │
│ [Edit Time Limits]                                      │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ PRIVACY & AI                                            │
│ ├─ AI Recommendations: ☑ Enabled                       │
│ ├─ Self-Comparison Charts: ☑ Enabled                   │
│ ├─ Share Progress with Teacher: ☐ Disabled             │
│ └─ Anonymized Research Data: ☑ Opt-in                  │
│                                                         │
│ [Edit Privacy Settings]                                 │
└─────────────────────────────────────────────────────────┘
```

---

## Skill-Level Settings (Drill-Down)

**When parent clicks [Manage Skills ▼] on CIVIC:**

```
┌─────────────────────────────────────────────────────────┐
│ 🤝 Social & Civic Responsibility — Skills for Sofia     │
├─────────────────────────────────────────────────────────┤
│ ✓ CIVIC_FAIRNESS                                        │
│   Status: Unlocked | Difficulty: Auto-adjust            │
│   [Lock] [Hide] [Settings]                             │
│                                                         │
│ ✓ CIVIC_HELPING_OTHERS                                 │
│   Status: Unlocked | Difficulty: Auto-adjust            │
│   [Lock] [Hide] [Settings]                             │
│                                                         │
│ ✓ CIVIC_TEAMWORK                                       │
│   Status: Unlocked | Difficulty: Auto-adjust            │
│   [Lock] [Hide] [Settings]                             │
│                                                         │
│ ✓ CIVIC_ENVIRONMENT                                    │
│   Status: Unlocked | Difficulty: Auto-adjust            │
│   [Lock] [Hide] [Settings]                             │
│                                                         │
│ ✓ CIVIC_CULTURAL_RESPECT                               │
│   Status: Unlocked | Difficulty: Auto-adjust            │
│   [Lock] [Hide] [Settings]                             │
│                                                         │
│ ✓ CIVIC_LEADERSHIP                                     │
│   Status: Unlocked | Difficulty: Auto-adjust            │
│   [Lock] [Hide] [Settings]                             │
│                                                         │
│ 🔒 CIVIC_VOTING (Locked by Parent)                     │
│   Reason: "Too political for now"                      │
│   [Unlock] [Edit Reason]                               │
│                                                         │
│ 👻 CIVIC_GLOBAL_AWARENESS (Hidden by Parent)           │
│   Reason: "Want to teach this myself"                  │
│   [Show] [Edit Reason]                                 │
└─────────────────────────────────────────────────────────┘
```

---

## Lock vs Hide (What Kid Sees)

### Locked Skill (Kid's View)

```
┌─────────────────────────────────────────────────────────┐
│ Sofia's Game Menu                                       │
├─────────────────────────────────────────────────────────┤
│ 🤝 Social & Civic Responsibility                        │
│                                                         │
│ ✓ Fairness                                              │
│ ✓ Helping Others                                        │
│ ✓ Teamwork                                              │
│ ✓ Environment                                           │
│ ✓ Cultural Respect                                      │
│ ✓ Leadership                                            │
│                                                         │
│ 🔒 Voting & Decision-Making                            │
│    "Ask your parent to unlock"                         │
│    [Ask to Unlock]                                      │
│                                                         │
│ 👻 (Hidden skill not shown at all)                     │
└─────────────────────────────────────────────────────────┘
```

**When Sofia taps [Ask to Unlock]:**
- Notification sent to parent's phone
- Parent can approve/deny with one tap
- Parent can add note: "We'll unlock this next year when you're 13"

---

### Hidden Skill (Kid's View)

```
┌─────────────────────────────────────────────────────────┐
│ Sofia's Game Menu                                       │
├─────────────────────────────────────────────────────────┤
│ 🤝 Social & Civic Responsibility                        │
│                                                         │
│ ✓ Fairness                                              │
│ ✓ Helping Others                                        │
│ ✓ Teamwork                                              │
│ ✓ Environment                                           │
│ ✓ Cultural Respect                                      │
│ ✓ Leadership                                            │
│ 🔒 Voting & Decision-Making                            │
│                                                         │
│ (No mention of Global Awareness — hidden)              │
└─────────────────────────────────────────────────────────┘
```

**Kid doesn't know the skill exists.**

---

## Difficulty Lock Settings

**Per Skill, Parent Can:**

```
┌─────────────────────────────────────────────────────────┐
│ Difficulty Settings for FIN_BUDGETING (Sofia)           │
├─────────────────────────────────────────────────────────┤
│ Current: Medium (auto-adjusting)                       │
│                                                         │
│ Options:                                                │
│ ○ Lock at Easy (prevent harder)                        │
│ ○ Lock at Medium (current, prevent harder)             │
│ ● Auto-adjust: Medium ↔ Hard (optimal)                 │
│ ○ Auto-adjust: Easy ↔ Expert (full range)              │
│ ○ Lock at Hard (force challenge)                       │
│ ○ Lock at Expert (maximum difficulty)                  │
│                                                         │
│ 💡 Recommendation (AI):                                 │
│ "Sofia is ready for Hard challenges. Auto-adjust       │
│  between Medium and Hard for optimal growth."          │
│                                                         │
│ [Save Changes] [Reset to Default]                      │
└─────────────────────────────────────────────────────────┘
```

---

# 5. GAME & SKILL EDUCATION

## Parent Education System (Critical!)

**Problem:** Parents don't know what skills are, how games work, or how to help.

**Solution:** Built-in education for every pillar, skill, and game mode.

---

## Education Entry Points

### Entry Point 1: Pillar Overview Card

**When parent taps pillar name:**

```
┌─────────────────────────────────────────────────────────┐
│ 💰 Financial Literacy (FIN) — What Is This?             │
├─────────────────────────────────────────────────────────┤
│ 🎯 What Sofia Will Learn:                               │
│ Financial literacy means understanding money, making    │
│ smart spending decisions, and planning for the future.  │
│                                                         │
│ Skills in this pillar (8 total):                       │
│ • Counting Money (ages 3-7)                            │
│ • Saving vs Spending (ages 5-14)                       │
│ • Budgeting (ages 8-17) ← Sofia is here                │
│ • Trade-Offs (ages 8-17)                               │
│ • Value of Money (ages 8-14)                           │
│ • Basic Investment (ages 11-17)                        │
│                                                         │
│ 🏫 Why This Matters:                                    │
│ Schools rarely teach financial literacy, yet it's      │
│ critical for adult success. Kids who learn budgeting   │
│ early are 3x more likely to save money as adults       │
│ (Cambridge study, 2018).                                │
│                                                         │
│ 🎮 How Sofia Plays:                                     │
│ In "Money Matters" game mode, Sofia faces scenarios    │
│ where she must budget limited money across competing   │
│ needs/wants. She sees consequences of her choices      │
│ (ran out of money, couldn't buy toy, etc.).            │
│                                                         │
│ 🏠 How You Can Help at Home:                            │
│ • Give her a weekly allowance to manage                │
│ • Let her plan spending for family outings             │
│ • Discuss trade-offs: "If we buy this, we can't buy..." │
│                                                         │
│ [View All FIN Skills] [Close]                          │
└─────────────────────────────────────────────────────────┘
```

---

### Entry Point 2: Skill Detail Page

**When parent taps specific skill (e.g., FIN_BUDGETING):**

```
┌─────────────────────────────────────────────────────────┐
│ 💰 Budgeting — Skill Details                            │
├─────────────────────────────────────────────────────────┤
│ 📖 What This Skill Teaches:                             │
│ Budgeting means planning how to use limited money      │
│ across multiple needs and wants. Kids learn to:        │
│ • Allocate money to categories (food, fun, savings)    │
│ • Make trade-offs (choosing this means not that)       │
│ • Plan ahead (saving for bigger future rewards)        │
│                                                         │
│ 🎯 Age Appropriateness: 8-17 years                     │
│ Sofia (12) is at the perfect age for this skill.       │
│                                                         │
│ 🎮 How It Works in the Game:                            │
│ Sofia receives a scenario like:                        │
│ "You have €20 for the week. You want to buy:          │
│  • Lunch snacks (€8)                                   │
│  • New game (€15)                                      │
│  • Movie ticket (€7)                                   │
│  What do you choose?"                                  │
│                                                         │
│ She must decide what to prioritize. The game shows    │
│ consequences of her choice:                            │
│ • Bought game → no movie, hungry at school            │
│ • Bought snacks + movie → saved €5 for next week      │
│                                                         │
│ 📊 Difficulty Levels:                                   │
│ • Easy: €10, 3 simple choices                          │
│ • Medium: €20, 5 choices, some overlap                 │
│ • Hard: €50, 10 choices, multi-week planning           │
│ • Expert: €100, variable income, emergencies           │
│                                                         │
│ 🏠 Real-World Activities You Can Try:                   │
│ 1. Weekly Budget Challenge (Premium)                   │
│    Give Sofia €10-20, let her plan the week           │
│                                                         │
│ 2. Family Budget Meeting (Premium)                     │
│    Show her simplified family budget, discuss trade-offs│
│                                                         │
│ 3. Save for a Goal (Premium)                           │
│    Help her set a savings goal (€50 toy), track progress│
│                                                         │
│ 💡 How to Excel (Tips for Sofia):                       │
│ • Start by listing everything you want                 │
│ • Label each as "need" or "want"                       │
│ • Cover needs first, then wants                        │
│ • Always save at least 10% (if possible)               │
│ • Review at week-end: "What worked? What didn't?"     │
│                                                         │
│ 📚 Learn More:                                          │
│ [Video: Teaching Kids About Money (5 min)]            │
│ [Article: Age-Appropriate Budgeting Activities]       │
│ [Download: Budget Worksheet for Kids]                 │
│                                                         │
│ [Close] [Share with Teacher]                           │
└─────────────────────────────────────────────────────────┘
```

---

### Entry Point 3: Game Mode Guide

**When parent taps "How do games work?":**

```
┌─────────────────────────────────────────────────────────┐
│ 🎮 Game Modes — How Kids Play & Learn                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 💜 THINK & FEEL (Emotional Intelligence + Empathy)     │
│ Ages: 3-17 | Duration: 15-20 min                       │
│                                                         │
│ How it works:                                           │
│ Kids see scenarios with characters facing emotional    │
│ situations. They choose how the character should act.  │
│ Game shows consequences (character feels better/worse).│
│                                                         │
│ Example scenario:                                       │
│ "Emma sees her friend crying. What should she do?"    │
│ A) Ignore her (consequence: friend feels lonely)       │
│ B) Ask what's wrong (consequence: friend feels heard)  │
│ C) Tell teacher (consequence: friend gets help)        │
│                                                         │
│ Skills practiced:                                       │
│ Empathy, Emotion Awareness, Conflict Resolution        │
│                                                         │
│ [View Example Questions] [Play Sample]                 │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 🧩 LOGIC DETECTIVES (Logical Reasoning)                │
│ Ages: 3-17 | Duration: 15-25 min                       │
│                                                         │
│ How it works:                                           │
│ Kids solve puzzles requiring pattern recognition,      │
│ cause-effect reasoning, and problem-solving.           │
│                                                         │
│ Example scenario:                                       │
│ "Pattern: 🔴🔵🔴🔵🔴__  What comes next?"              │
│ A) 🔴  B) 🔵  C) 🟡                                     │
│                                                         │
│ Skills practiced:                                       │
│ Patterns, Sequences, Deductive Reasoning, Systems      │
│                                                         │
│ [View Example Questions] [Play Sample]                 │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 💰 MONEY MATTERS (Financial Literacy) — Premium        │
│ Ages: 3-17 | Duration: 20-30 min                       │
│                                                         │
│ How it works:                                           │
│ Kids manage virtual money, make spending decisions,    │
│ and see financial consequences of their choices.       │
│                                                         │
│ Example scenario:                                       │
│ "You have €10. Ice cream costs €3, book costs €8.     │
│  What do you buy?"                                      │
│                                                         │
│ Skills practiced:                                       │
│ Budgeting, Saving vs Spending, Trade-Offs, Value      │
│                                                         │
│ [View Example Questions] [Play Sample]                 │
│                                                         │
│ ... (other game modes)                                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Educational Resources Library

**Accessible from dashboard sidebar:**

```
┌─────────────────────────────────────────────────────────┐
│ 📚 Parent Resources                                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 🎬 Video Library                                        │
│ ├─ How Our Platform Works (5 min)                      │
│ ├─ Understanding the 6 Pillars (8 min)                 │
│ ├─ How to Read Progress Cards (3 min)                  │
│ ├─ Real-World Activities Guide (7 min)                 │
│ └─ IEP Export Tutorial (4 min)                         │
│                                                         │
│ 📖 Articles & Guides                                    │
│ ├─ Age-Appropriate Expectations (by age band)          │
│ ├─ How to Talk to Your Kids About Progress            │
│ ├─ Financial Literacy at Home (activities)            │
│ ├─ Screen Time Best Practices                          │
│ └─ Supporting Kids with Learning Differences          │
│                                                         │
│ 📊 Research & Studies                                   │
│ ├─ Why Metacognition Matters (Flavell, 1979)          │
│ ├─ Growth Mindset for Kids (Dweck, 2006)              │
│ ├─ Financial Literacy Impact (Cambridge, 2018)        │
│ └─ Executive Function Development (Diamond, 2013)     │
│                                                         │
│ 📥 Downloadable Worksheets                             │
│ ├─ Budget Planning Worksheet (ages 8-12)              │
│ ├─ Emotion Chart (ages 3-7)                           │
│ ├─ Goal Setting Template (ages 10-17)                 │
│ └─ Conversation Starter Cards (printable)             │
│                                                         │
│ 💬 Live Support                                         │
│ ├─ Email Support (24-hour response)                    │
│ ├─ Parent Community Forum                              │
│ └─ Schedule 1-on-1 Call (Premium only)                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

# 6. SCREEN-BY-SCREEN DESIGN

## Screen 1: Dashboard Home (Layer 1 — Today)

```
┌─────────────────────────────────────────────────────────┐
│ [☰] Martinez Family [▼] [🔔3] [⚙️] [👤Sarah]          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 🤖 AI DAILY INSIGHT — Priority: 🔴 HIGH                │
│ ┌───────────────────────────────────────────────────┐  │
│ │ Liam hasn't played in 3 days (unusual for him).   │  │
│ │ Possible cause: Difficulty too low (he's bored).  │  │
│ │                                                    │  │
│ │ 💡 AI Recommendation:                              │  │
│ │ Unlock "Expert" difficulty and challenge him:     │  │
│ │ "Think you can beat the hardest level?"           │  │
│ │                                                    │  │
│ │ [Send Challenge] [Adjust Settings] [Dismiss]      │  │
│ └───────────────────────────────────────────────────┘  │
│                                                         │
│ LAST SESSIONS (Today)                                   │
│ ┌───────────────────────────────────────────────────┐  │
│ │ Emma (6) — 18 minutes ago                         │  │
│ │ 🧠 Practiced: Empathy & Emotional Awareness        │  │
│ │ ✅ Completed: 8 questions (6 correct, 2 retried)  │  │
│ │ 🌟 New Skill: Conflict Resolution unlocked!       │  │
│ │ [View Details]                                     │  │
│ └───────────────────────────────────────────────────┘  │
│                                                         │
│ ┌───────────────────────────────────────────────────┐  │
│ │ Sofia (12) — 3 hours ago                          │  │
│ │ 🧠 Practiced: Budgeting (FIN)                      │  │
│ │ ✅ Completed: 12 questions (10 correct first try) │  │
│ │ 🔥 10-day streak maintained!                       │  │
│ │ [View Details]                                     │  │
│ └───────────────────────────────────────────────────┘  │
│                                                         │
│ 💬 CONVERSATION STARTER FOR EMMA                        │
│ ┌───────────────────────────────────────────────────┐  │
│ │ Ask her: "How did you help the characters         │  │
│ │           solve their problem today?"              │  │
│ │                                                    │  │
│ │ 🧠 Why: Bridges game → real-life empathy          │  │
│ │ [✓ I Asked This] [Save for Later] [Generate New]  │  │
│ └───────────────────────────────────────────────────┘  │
│                                                         │
│ [Scroll Down for Weekly Progress ▼]                    │
└─────────────────────────────────────────────────────────┘
```

---

## Screen 2: Weekly Progress (Layer 2 — This Week)

```
┌─────────────────────────────────────────────────────────┐
│ THIS WEEK'S PROGRESS                                    │
│                                                         │
│ [All Kids] [Emma] [Sofia] [Liam]  ← Quick switch tabs │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ EMMA (6 years old)                                      │
│ Overall: 72% ↑12%  🎉 2 new skills this week           │
│                                                         │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│ │💜 EQ     │ │🧩 LOGIC  │ │💰 FIN 🔒│ │🏠 LIFE 🔒│   │
│ │75% ↑8%  │ │68% ↑15% │ │ Locked  │ │ Locked  │   │
│ │[View]   │ │[View]   │ │[Upgrade]│ │[Upgrade]│   │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│                                                         │
│ ┌──────────┐ ┌──────────┐                              │
│ │💻 TECH🔒│ │🤝 CIVIC🔒│                              │
│ │ Locked  │ │ Locked  │                              │
│ │[Upgrade]│ │[Upgrade]│                              │
│ └──────────┘ └──────────┘                              │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ SOFIA (12 years old) — Premium User                    │
│ Overall: 89% ↑5%  🔥 10-day streak!                    │
│                                                         │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│ │💜 EQ     │ │🧩 LOGIC  │ │💰 FIN    │ │🏠 LIFE   │   │
│ │92% ↑3%  │ │85% ↑7%  │ │91% ↑12% │ │88% ↑4%  │   │
│ │[View]   │ │[View]   │ │[View]   │ │[View]   │   │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│                                                         │
│ ┌──────────┐ ┌──────────┐                              │
│ │💻 TECH   │ │🤝 CIVIC  │                              │
│ │90% ↑8%  │ │84% ↑2%  │                              │
│ │[View]   │ │[View]   │                              │
│ └──────────┘ └──────────┘                              │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ LIAM (15 years old) — Premium User                     │
│ Overall: 45% → Flat  ⚠️ Check in with Liam             │
│                                                         │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│ │💜 EQ     │ │🧩 LOGIC  │ │💰 FIN    │ │🏠 LIFE   │   │
│ │48% ↓2%  │ │52% →    │ │40% →    │ │38% ↓5%  │   │
│ │[View]   │ │[View]   │ │[View]   │ │[View]   │   │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│                                                         │
│ ⚠️ AI ALERT: Liam inactive 3 days. Difficulty too low? │
│ [Send Challenge] [Adjust Difficulty] [Check In]        │
│                                                         │
│ [Scroll Down for Growth Charts ▼]                      │
└─────────────────────────────────────────────────────────┘
```

---

## Screen 3: Pillar Detail View (Drill-Down)

**When parent taps [View] on Sofia's FIN card:**

```
┌─────────────────────────────────────────────────────────┐
│ [←] Sofia — 💰 Financial Literacy                       │
├─────────────────────────────────────────────────────────┤
│ Overall Mastery: 91% ↑12% this week                    │
│ [Progress Chart This Month ▼]                          │
│                                                         │
│ SKILLS (8 total)                                        │
│                                                         │
│ ✅ Counting Money (Mastered 6 months ago)              │
│    Age: 3-7 | Not practiced recently                   │
│                                                         │
│ ✅ Saving vs Spending (Mastered 3 months ago)          │
│    Age: 5-14 | Last practiced: 2 weeks ago             │
│                                                         │
│ ✅ Budgeting (Mastered yesterday! 🎉)                  │
│    Age: 8-17 | Sessions: 12 | Success: 85%            │
│    [View Details] [Try at Home]                        │
│                                                         │
│ ⏳ Trade-Offs (In Progress — 78%)                      │
│    Age: 8-17 | Sessions: 8 | Success: 78%             │
│    Next: Play 2-3 more sessions to master             │
│    [View Details]                                      │
│                                                         │
│ ⏳ Value of Money (In Progress — 65%)                  │
│    Age: 8-14 | Sessions: 5 | Success: 65%             │
│    Difficulty: Medium (auto-adjusting)                 │
│    [View Details]                                      │
│                                                         │
│ ⚪ Basic Investment (Not Started)                      │
│    Age: 11-17 | Recommended next!                      │
│    🤖 AI: "Sofia's ready for this. Strong budgeting   │
│            + systems thinking = investment concepts."  │
│    [Unlock This Skill]                                 │
│                                                         │
│ 🔒 (2 more skills locked by age)                       │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ 🌍 REAL-WORLD ACTIVITIES COMPLETED (3 this month)      │
│                                                         │
│ ✅ Weekly Budget Challenge (Feb 1)                     │
│    Engagement: High | Parent note: "She loved it!"    │
│                                                         │
│ ✅ Family Budget Meeting (Jan 28)                      │
│    Engagement: Medium | Parent note: "Asked great Qs" │
│                                                         │
│ ✅ Save for a Goal (Jan 15-Feb 4)                      │
│    Goal: €50 for toy | Saved: €52! 🎉                 │
│                                                         │
│ [Suggest New Activity]                                  │
│                                                         │
│ ─────────────────────────────────────────────────────  │
│ 📊 PLANNING TIME TREND (Thinking Depth)                │
│                                                         │
│  Week 1: 6.2s ████                                      │
│  Week 2: 8.1s ██████                                    │
│  Week 3: 9.5s ███████ ← Growing! 🎉                    │
│  Week 4: __                                             │
│                                                         │
│ 💡 Longer planning time = deeper thinking about       │
│    financial trade-offs. This is excellent growth!     │
│                                                         │
│ [View Full Analytics] [Export Report]                  │
└─────────────────────────────────────────────────────────┘
```

---

## Screen 4: Settings Panel

**When parent taps [⚙️] → Select Child → Pillars & Skills:**

```
┌─────────────────────────────────────────────────────────┐
│ [←] Settings for Sofia (12)                             │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 💰 FINANCIAL LITERACY (FIN)                            │
│ Status: Unlocked ✓ (Premium)                           │
│                                                         │
│ [Manage Skills ▼] ← Tap to expand                      │
│                                                         │
│ DIFFICULTY SETTINGS:                                    │
│ ○ Lock at Easy (prevent harder)                        │
│ ● Auto-adjust: Medium ↔ Hard (optimal)                 │
│ ○ Lock at Expert (force max challenge)                 │
│                                                         │
│ 💡 AI Recommendation: Keep auto-adjust. Sofia is in   │
│    optimal growth zone (68% success rate).             │
│                                                         │
│ [Save Changes]                                          │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ 🤝 SOCIAL & CIVIC RESPONSIBILITY (CIVIC)               │
│ Status: Partially Hidden (2 skills hidden)             │
│                                                         │
│ [Manage Skills ▼] ← Tap to expand                      │
│                                                         │
│ DIFFICULTY SETTINGS:                                    │
│ ● Auto-adjust: Easy ↔ Hard                             │
│                                                         │
│ [Save Changes]                                          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**When parent taps [Manage Skills ▼] on CIVIC:**

```
┌─────────────────────────────────────────────────────────┐
│ 🤝 CIVIC Skills for Sofia                               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ ✅ CIVIC_FAIRNESS                                       │
│ Status: Unlocked | Mastery: 85%                        │
│ [🔒 Lock] [👻 Hide] [⚙️ Settings]                      │
│                                                         │
│ ✅ CIVIC_HELPING_OTHERS                                │
│ Status: Unlocked | Mastery: 78%                        │
│ [🔒 Lock] [👻 Hide] [⚙️ Settings]                      │
│                                                         │
│ ... (other unlocked skills)                             │
│                                                         │
│ 🔒 CIVIC_VOTING (Locked by You)                        │
│ Reason: "Too political for now"                        │
│ What Sofia sees: "🔒 Ask parent to unlock"            │
│ [🔓 Unlock] [✏️ Edit Reason]                           │
│                                                         │
│ 👻 CIVIC_GLOBAL_AWARENESS (Hidden by You)              │
│ Reason: "Want to teach this myself"                    │
│ What Sofia sees: (Nothing — completely hidden)         │
│ [👁️ Show] [✏️ Edit Reason]                             │
│                                                         │
│ [Done]                                                  │
└─────────────────────────────────────────────────────────┘
```

---

# 7. COMPONENT LIBRARY

## Reusable Components

### 1. Pillar Progress Card

```typescript
<PillarCard
  pillar="FIN"
  childName="Sofia"
  overallMastery={91}
  trend="up"  // or "down" or "flat"
  change={12}  // percentage points
  status="unlocked"  // or "locked" or "premium-locked"
  onClick={() => navigateToPillarDetail()}
/>
```

**Visual:**
```
┌──────────────┐
│💰 FIN        │
│91% ↑12%     │
│[View]       │
└──────────────┘
```

---

### 2. AI Insight Card

```typescript
<AIInsightCard
  priority="high"  // or "medium" or "low"
  title="Liam inactive 3 days"
  message="Possible cause: Difficulty too low (he's bored)."
  recommendation="Unlock Expert difficulty and challenge him."
  actions={[
    { label: "Send Challenge", onClick: sendChallenge },
    { label: "Adjust Settings", onClick: openSettings },
    { label: "Dismiss", onClick: dismiss }
  ]}
/>
```

---

### 3. Conversation Starter Card

```typescript
<ConversationStarterCard
  childName="Emma"
  skill="EQ_EMPATHY"
  prompt="Ask her: 'How did you help the characters solve their problem?'"
  explanation="This bridges game → real-life empathy."
  onAsked={() => markAsAsked()}
  onSave={() => saveForLater()}
  onGenerate={() => generateNewStarter()}
/>
```

---

### 4. Skill Row Component

```typescript
<SkillRow
  skillId="FIN_BUDGETING"
  status="mastered"  // or "in-progress" or "not-started" or "locked" or "hidden"
  mastery={91}
  lastPracticed="Yesterday"
  onClick={() => viewSkillDetail()}
/>
```

**Visual:**
```
✅ Budgeting (Mastered yesterday! 🎉)
   91% | Last practiced: Yesterday
   [View Details] [Try at Home]
```

---

# 8. MOBILE RESPONSIVENESS

## Mobile Layout (Priority)

**Stack vertically, same content:**

```
┌─────────────────────┐
│ [☰] Sofia [▼] [🔔] │ ← Compact header
├─────────────────────┤
│                     │
│ 🤖 AI Insight       │ ← Full width
│ (collapsed)         │
│ [Expand ▼]          │
│                     │
├─────────────────────┤
│                     │
│ Last Session        │ ← Stack vertically
│ Emma (18 min ago)   │
│ [View Details]      │
│                     │
├─────────────────────┤
│                     │
│ Conversation        │
│ Starter             │
│ [View]              │
│                     │
├─────────────────────┤
│                     │
│ THIS WEEK           │
│                     │
│ [Emma] [Sofia] [Liam] ← Tabs (swipe)
│                     │
│ Emma (6)            │
│ 72% ↑12%            │
│                     │
│ [💜 EQ] [🧩 LOGIC]  │ ← 2-column grid
│ [💰🔒] [🏠🔒]       │
│ [💻🔒] [🤝🔒]       │
│                     │
│ [Scroll ▼]          │
└─────────────────────┘
```

---

# 9. IMPLEMENTATION PRIORITY

## Phase 1: MVP (Launch)

### Must-Have Features

1. ✅ Multi-child dashboard (all 3 kids visible)
2. ✅ 6-pillar progress cards (per child)
3. ✅ Last session summary
4. ✅ Per-child settings (lock/hide/difficulty)
5. ✅ Time limits enforcement
6. ✅ Basic AI insight (daily, rule-based)
7. ✅ Conversation starters (pre-written, skill-matched)
8. ✅ Game mode education (What is FIN? How does it work?)

---

## Phase 2: AI Enhancements (Month 2)

### Nice-to-Have Features

1. ⏳ AI skill recommendations (confidence scoring)
2. ⏳ AI difficulty auto-adjuster (ZPD monitoring)
3. ⏳ Real-world activity matcher (context-aware)
4. ⏳ Sibling synergy detector
5. ⏳ Intervention alert system
6. ⏳ Weekly digest email (auto-generated)

---

## Phase 3: Premium Features (Month 3)

### Premium-Only Features

1. ⏳ Cross-pillar insights
2. ⏳ IEP-ready exports (PDF, professional)
3. ⏳ Real-world activity tracking (completion + engagement)
4. ⏳ Planning time analytics (thinking depth charts)
5. ⏳ Priority support (24-hour email response)
6. ⏳ Teacher collaboration link (view-only sharing)

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| **3.0** | **Feb 5, 2026** | **Design Team + Product** | **Complete UX/UI specification with: 7 AI integration points (daily insight, skill recommender, conversation generator, difficulty adjuster, activity matcher, sibling synergy, intervention alerts), per-child settings system (hide/lock/difficulty per skill), game & skill education (pillar overviews, skill details, game mode guides, resource library), 4 screen designs (dashboard home, weekly progress, pillar detail, settings), component library, mobile responsiveness, 3-phase implementation priority** |

---

**🎨 Now go build the parent dashboard that makes purchasing instant and obvious. Parents are waiting. 💙**
