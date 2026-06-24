# 🔍 REFLECTION GATE TRIGGERING MATRIX
## When, How, and Why — Across Ages, Skills & Game Types

**Version:** 1.0  
**Created:** February 5, 2026  
**Status:** Active Technical Specification  
**Part of:** Think-Feel-Play Reflection System

---

## 📋 QUICK ANSWERS

### Q1: When to trigger during game vs after?
**DURING game** (pause mid-session) for EQ/narrative games  
**AFTER completion** for logic puzzles (Tower of Hanoi, Sudoku)

### Q2: How many mistakes before triggering?
**2-3 consecutive** less-helpful choices (EQ games)  
**3-4 failed attempts** on same puzzle (Logic games)

### Q3: Different for different ages?
**YES** - Ages 3-7: After session only | Ages 8+: During + After

### Q4: How to show in parent dashboard?
**Reflection Engagement Score** + **Meaningful Engagement %** in weekly summary

---

## 📋 TABLE OF CONTENTS

1. [Triggering Matrix by Game Type](#1-triggering-matrix-by-game-type)
2. [Age-Specific Triggering Rules](#2-age-specific-triggering-rules)
3. [Skill-Specific Triggers](#3-skill-specific-triggers)
4. [Parent Dashboard Integration](#4-parent-dashboard-integration)
5. [Implementation Examples](#5-implementation-examples)

---

# 1. TRIGGERING MATRIX BY GAME TYPE

## Game Type 1: EQ Games (Think & Feel, Emotional Scenarios)

### When to Trigger: **DURING GAME** (Mid-Session Pause)

**Trigger Logic:**
```typescript
if (consecutiveLessHelpfulChoices >= 2 && 
    consecutiveLessHelpfulChoices <= 3 &&
    totalQuestions >= 3) {
  showReflectionGate('mid-session');
}
```

**Why DURING:**
- ✅ Immediate reflection while scenario is fresh
- ✅ Prevents pattern from continuing
- ✅ Child can apply learning in next question

**Example Flow:**
```
Q1: Emma shares toy → ✅ Continue
Q2: Emma helps friend → ✅ Continue
Q3: Emma grabs toy without asking → ⚠️ Track (1)
Q4: Emma ignores friend's sadness → ⚠️ Track (2)
--- REFLECTION GATE TRIGGERED ---
"What did you notice?"
[Character seemed upset] ← Emma picks this
"What could you try differently?"
[Think about how others feel]
--- GATE COMPLETE, CONTINUE ---
Q5: Emma asks before taking toy → ✅ Applied learning!
```

---

## Game Type 2: Logic Puzzles (Tower of Hanoi, Sudoku, Pattern Games)

### When to Trigger: **AFTER COMPLETION** (End of Puzzle)

**Trigger Logic:**
```typescript
if (failedAttempts >= 3 && puzzle.completed === false) {
  // Don't interrupt puzzle — wait for completion or give-up
  queueReflectionForAfter = true;
}

if (puzzle.completed || userGaveUp) {
  if (queueReflectionForAfter) {
    showReflectionGate('post-puzzle');
  }
}
```

**Why AFTER:**
- ✅ Logic puzzles need uninterrupted focus
- ✅ Reflection on strategy after seeing full result
- ✅ Prevents frustration from mid-puzzle interruption

**Example Flow:**
```
Tower of Hanoi (5 disks):
Move 1: Wrong → ⚠️ Track (1)
Move 2: Wrong → ⚠️ Track (2)
Move 3: Wrong → ⚠️ Track (3)
Move 4-20: Keep trying...
Move 21: Puzzle solved! ✓

--- REFLECTION GATE TRIGGERED (POST-PUZZLE) ---
"What did you notice about your strategy?"
[I didn't plan ahead]
"What could help next time?"
[Think through all steps before moving]
--- GATE COMPLETE ---
Next Puzzle: Ready with new strategy
```

---

## Game Type 3: Real-World Scenarios (FIN/LIFE/TECH/CIVIC)

### When to Trigger: **AFTER SCENARIO** (After Consequence Shown)

**Trigger Logic:**
```typescript
if (choice.wasSuboptimal && 
    consequenceShown === true &&
    consecutiveSuboptimal >= 2) {
  showReflectionGate('post-consequence');
}
```

**Why AFTER consequence:**
- ✅ Child sees outcome of their choice first
- ✅ Reflection connects choice → consequence
- ✅ Natural pause point in narrative

**Example Flow:**
```
FIN_BUDGETING Scenario:
Sofia has €10 for the week.
Day 1: Spends €7 on candy → See consequence: "Only €3 left!"
Day 2: Wants to buy €5 toy → Can't afford it

--- REFLECTION GATE TRIGGERED ---
"What did you notice?"
[💰 I didn't think about the cost]
"What could you try differently?"
[💵 Count the cost first]
--- GATE COMPLETE ---
Replay scenario or continue with new insight
```

---

# 2. AGE-SPECIFIC TRIGGERING RULES

## Ages 3-5: Tiny Explorers

### Reflection Capability: **Limited** (pre-operational thinking)

**Triggering Rules:**
```typescript
// NEVER trigger mid-session (too disruptive)
// ONLY trigger at end of session (gentle)
// ONLY if struggled 4+ times (high bar)

if (sessionComplete && 
    totalLessHelpful >= 4 &&
    totalQuestions >= 5) {
  showSimpleReflection();
}
```

**Reflection Format:**
```
Simple, emoji-only:
"What happened?"
[😊 Happy] [😢 Sad] [😕 Confused]

No "What could you try differently?" (too abstract)
```

**Why:**
- ❌ Ages 3-5 can't do sophisticated metacognition
- ❌ Interrupting flow causes frustration
- ✅ Simple post-session check-in only

---

## Ages 5-7: Early Explorers

### Reflection Capability: **Emerging** (cause-effect thinking)

**Triggering Rules:**
```typescript
// Trigger AFTER session for EQ games
// NEVER mid-session (still disruptive)

if (sessionComplete && 
    consecutiveLessHelpful >= 3) {
  showSimpleReflection({
    noticeOptions: 2, // Max 2 options
    skipStrategy: true // Don't ask "what could you try"
  });
}
```

**Reflection Format:**
```
Post-session only:
"What did you see?"
1. 😢 "Character was sad"
2. ⚡ "I picked too fast"

[That's it! Play again tomorrow →]
```

**Why:**
- ✅ Ages 5-7 can identify what happened
- ❌ Can't plan alternative strategies yet
- ✅ Keep it short (1 question max)

---

## Ages 8-10: Young Thinkers ✅ FULL SYSTEM

### Reflection Capability: **Strategic** (planning emerges)

**Triggering Rules:**
```typescript
// FULL reflection gate implementation
// Mid-session for EQ, post-completion for Logic

if (gameType === 'EQ' && consecutiveLessHelpful >= 2) {
  showReflectionGate('mid-session');
} else if (gameType === 'LOGIC' && failedAttempts >= 3) {
  showReflectionGate('post-puzzle');
}
```

**Reflection Format:**
```
Full 2-step:
Step 1: "What did you notice?" (5 options)
Step 2: "What could you try differently?" (4 options)
```

**Why:**
- ✅ Ages 8-10 can do strategic planning
- ✅ Can handle 2-step reflection
- ✅ Benefit most from metacognition

---

## Ages 11-13: Preteens

### Reflection Capability: **Abstract** (can reason about thinking)

**Triggering Rules:**
```typescript
// Same as 8-10, but add optional reasoning step

if (consecutiveLessHelpful >= 2) {
  showReflectionGate('mid-session', {
    includeReasoningStep: true // NEW
  });
}
```

**Reflection Format:**
```
3-step (optional 3rd):
Step 1: "What did you notice?" (5 options)
Step 2: "What could you try differently?" (4 options)
Step 3: "Why might this work better?" (optional, 3 options or free text)
```

**Why:**
- ✅ Ages 11-13 can reason about causality
- ✅ Can explain "why" a strategy might work
- ✅ Optional 3rd step (not mandatory)

---

## Ages 14-17: Teens

### Reflection Capability: **Sophisticated** (metacognitive experts)

**Triggering Rules:**
```typescript
// Add pattern detection trigger (new)

if (consecutiveLessHelpful >= 2 || 
    patternDetected === true) { // New trigger!
  showAdvancedReflection();
}
```

**Reflection Format:**
```
Open-ended + goal setting:
Step 1: "What patterns do you notice?" (free text)
Step 2: "What goal do you want to set?" (free text or presets)
```

**Why:**
- ✅ Ages 14-17 can self-analyze patterns
- ✅ Can set own goals
- ✅ Prefer adult-like interface (no emoji)

---

# 3. SKILL-SPECIFIC TRIGGERS

## EQ Skills (Empathy, Conflict Resolution, Self-Regulation)

**Trigger On:** Consecutive less-helpful choices  
**Threshold:** 2-3 consecutive  
**Timing:** Mid-session (during game)

```typescript
const EQ_TRIGGERS = {
  EQ_EMPATHY: {
    trigger: 'consecutive_less_helpful',
    threshold: 2,
    timing: 'mid-session',
    resetAfter: 'reflection_complete'
  },
  EQ_CONFLICT_RESOLUTION: {
    trigger: 'consecutive_escalation', // Escalates conflict 2+ times
    threshold: 2,
    timing: 'mid-session'
  },
  EQ_SELF_REGULATION: {
    trigger: 'impulsive_choices', // Choice time < 2 seconds, 3+ times
    threshold: 3,
    timing: 'mid-session'
  }
};
```

---

## LOGIC Skills (Patterns, Problem-Solving, Deduction)

**Trigger On:** Failed puzzle attempts OR giving up  
**Threshold:** 3-4 failed attempts  
**Timing:** Post-puzzle (after completion/give-up)

```typescript
const LOGIC_TRIGGERS = {
  LOGIC_PATTERNS: {
    trigger: 'failed_attempts',
    threshold: 3,
    timing: 'post-puzzle',
    additionalTrigger: 'gave_up_early' // Gave up before 5 attempts
  },
  LOGIC_PROBLEM_SOLVING: {
    trigger: 'stuck_too_long', // Same wrong move 3+ times
    threshold: 3,
    timing: 'post-puzzle'
  },
  LOGIC_DEDUCTIVE: {
    trigger: 'random_guessing', // No planning time, random clicks
    threshold: 4,
    timing: 'post-puzzle'
  }
};
```

**Example: Tower of Hanoi**
```
Move 1-3: Wrong moves → Track
Move 4-10: Still struggling → Track
Move 11: Give up button clicked

→ TRIGGER reflection (post-puzzle)
"What made this puzzle hard?"
"What strategy could help?"
```

---

## FIN Skills (Budgeting, Saving, Trade-offs)

**Trigger On:** Poor financial choices with visible consequence  
**Threshold:** 2 consecutive poor choices  
**Timing:** After consequence shown

```typescript
const FIN_TRIGGERS = {
  FIN_BUDGETING: {
    trigger: 'overspent_budget',
    threshold: 2, // Overspent 2 times
    timing: 'post-consequence',
    showConsequenceFirst: true // Must see "You're out of money!" first
  },
  FIN_SAVING_VS_SPENDING: {
    trigger: 'impulse_purchases',
    threshold: 3, // Bought 3 things without considering
    timing: 'post-consequence'
  }
};
```

---

## LIFE Skills (Planning, Safety, Time Management)

**Trigger On:** Unsafe choice OR poor planning  
**Threshold:** 1 for safety (zero tolerance), 2 for planning  
**Timing:** Immediate for safety, post-scenario for planning

```typescript
const LIFE_TRIGGERS = {
  LIFE_SAFETY_AWARENESS: {
    trigger: 'unsafe_choice',
    threshold: 1, // Zero tolerance for safety!
    timing: 'immediate',
    mandatoryReflection: true // Can't skip
  },
  LIFE_DAILY_PLANNING: {
    trigger: 'forgot_to_plan',
    threshold: 2,
    timing: 'post-scenario'
  },
  LIFE_TIME_MANAGEMENT: {
    trigger: 'poor_prioritization',
    threshold: 2,
    timing: 'post-scenario'
  }
};
```

**Safety Example:**
```
LIFE_SAFETY scenario:
"A stranger offers you candy to get in their car."
Child picks: "Go with them to get candy"

→ IMMEDIATE REFLECTION (can't skip!)
"⚠️ This is very dangerous. Let's talk about why."
[Mandatory reflection on stranger danger]
```

---

## TECH Skills (Online Safety, Privacy, Fake News)

**Trigger On:** Risky online behavior  
**Threshold:** 1 for safety/privacy, 2 for misinformation  
**Timing:** Immediate for safety, post-scenario for others

```typescript
const TECH_TRIGGERS = {
  TECH_ONLINE_SAFETY: {
    trigger: 'shared_personal_info', // Shared address, password, etc.
    threshold: 1,
    timing: 'immediate',
    mandatoryReflection: true
  },
  TECH_PRIVACY_BASICS: {
    trigger: 'oversharing',
    threshold: 1,
    timing: 'immediate'
  },
  TECH_FAKE_NEWS: {
    trigger: 'believed_misinformation',
    threshold: 2,
    timing: 'post-scenario'
  }
};
```

---

## CIVIC Skills (Fairness, Teamwork, Environment)

**Trigger On:** Unfair choice OR selfish behavior  
**Threshold:** 2 consecutive  
**Timing:** Post-scenario (after seeing consequence)

```typescript
const CIVIC_TRIGGERS = {
  CIVIC_FAIRNESS: {
    trigger: 'unfair_choice',
    threshold: 2,
    timing: 'post-scenario'
  },
  CIVIC_TEAMWORK: {
    trigger: 'refused_to_cooperate',
    threshold: 2,
    timing: 'post-scenario'
  },
  CIVIC_ENVIRONMENT: {
    trigger: 'wasteful_choice',
    threshold: 2,
    timing: 'post-scenario'
  }
};
```

---

# 4. PARENT DASHBOARD INTEGRATION

## What Parents See

### 4.1: Reflection Engagement Card (Layer 2)

**Location:** In pillar detail view

```
┌─────────────────────────────────────────────────────────┐
│ 💜 Emotional Intelligence — Sofia                      │
├─────────────────────────────────────────────────────────┤
│ Progress: [████████████░░░] 75%                        │
│                                                         │
│ 🔍 Reflection Engagement                                │
│ This Week: 3 reflection moments                        │
│                                                         │
│ ┌───────────────────────────────────────────────────┐  │
│ │ Mon: Empathy → Meaningful (spent 45s reflecting)  │  │
│ │ Wed: Conflict → Skipped (clicked through)         │  │
│ │ Fri: Self-Reg → Meaningful (spent 62s)            │  │
│ └───────────────────────────────────────────────────┘  │
│                                                         │
│ Meaningful Engagement: 67% (2 of 3)                    │
│ Avg Reflection Time: 53 seconds                        │
│                                                         │
│ 🤖 AI Insight:                                          │
│ "Sofia engages deeply when reflecting on empathy,      │
│  but skips conflict resolution reflections. This       │
│  might indicate discomfort with the topic."            │
│                                                         │
│ [View Details] [Talk to Sofia About This]              │
└─────────────────────────────────────────────────────────┘
```

---

### 4.2: Weekly Summary Email

**Subject:** Sofia's Week in Review

```
📊 Reflection Moments This Week: 3

✓ Monday: Empathy reflection (meaningful)
  "What did she notice?"
  → "The character seemed upset"
  Ask her: "Have you ever felt that way?"

✓ Wednesday: Conflict reflection (skipped)
  Sofia clicked through without engaging.
  Consider: Is conflict resolution stressful for her?

✓ Friday: Self-regulation reflection (meaningful)
  "What could she try differently?"
  → "Take more time before choosing"
  
🤖 AI Insight:
Sofia's reflection quality is strong (67% meaningful).
When she engages, she thinks deeply (avg 53s).
Skipping conflict topics may indicate discomfort—
worth a gentle conversation.

💬 Conversation Starter:
"I noticed you did some reflecting this week. What
 was the hardest question you answered?"
```

---

### 4.3: Reflection Analytics (Premium Dashboard)

**Location:** Layer 3 (Long-term section)

```
┌─────────────────────────────────────────────────────────┐
│ 🔍 Reflection Analytics (Last 8 Weeks)                  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Reflection Trigger Rate:                                │
│ [Chart showing % of sessions that triggered]            │
│ Week 1: 15%  Week 2: 22%  Week 3: 18%  Week 4: 12%     │
│                                                         │
│ Current: 18% (healthy range: 15-25%)                   │
│                                                         │
│ Meaningful Engagement Rate:                             │
│ [Chart showing % of reflections with engagement]        │
│ Week 1: 45%  Week 2: 58%  Week 3: 67%  Week 4: 71%     │
│                                                         │
│ 🎯 Trend: Improving! (+26% since Week 1)                │
│                                                         │
│ Most Common Reflections:                                │
│ 1. "I chose quickly without thinking" (8 times)        │
│ 2. "The character seemed upset" (6 times)              │
│ 3. "The situation got harder" (4 times)                │
│                                                         │
│ Most Common Strategies:                                 │
│ 1. "Think about how others feel" (7 times)             │
│ 2. "Take more time before choosing" (5 times)          │
│ 3. "Read more carefully" (3 times)                     │
│                                                         │
│ 🤖 AI Pattern Detection:                                │
│ "Sofia tends to rush through questions (notice option  │
│  #1 most common). But she's learning—her planning      │
│  time increased 40% after 'take more time' strategy."  │
│                                                         │
│ [Download Reflection Report PDF]                        │
└─────────────────────────────────────────────────────────┘
```

---

### 4.4: Parent Control Settings

**Location:** Settings → Reflection Gate

```
┌─────────────────────────────────────────────────────────┐
│ REFLECTION GATE SETTINGS — Sofia (Age 7)               │
├─────────────────────────────────────────────────────────┤
│ Enable Reflection Gate:                                │
│ [✓] On (Recommended for age 7)                         │
│                                                         │
│ Triggering Sensitivity:                                 │
│ ( ) High (trigger after 1-2 mistakes)                  │
│ (●) Medium (trigger after 2-3 mistakes) ← Recommended  │
│ ( ) Low (trigger after 3-4 mistakes)                   │
│                                                         │
│ Allow Skipping:                                         │
│ [✓] Yes (child can click "Not Now")                    │
│ [ ] No (mandatory reflection)                          │
│                                                         │
│ Timing Preference:                                      │
│ For EQ Games:                                           │
│ (●) During game (mid-session pause)                    │
│ ( ) After session only                                  │
│                                                         │
│ For Logic Games:                                        │
│ ( ) During puzzle                                       │
│ (●) After completion                                    │
│                                                         │
│ 🤖 AI Recommendation:                                   │
│ "Based on Sofia's age (7) and engagement (67%),        │
│  current settings are optimal. Consider disabling      │
│  skip option if engagement drops below 50%."           │
│                                                         │
│ [Save Settings] [Reset to Defaults]                    │
└─────────────────────────────────────────────────────────┘
```

---

# 5. IMPLEMENTATION EXAMPLES

## Example 5.1: EQ Game (Think & Feel)

```typescript
class EQGameEngine {
  private consecutiveLessHelpful = 0;
  private totalQuestions = 0;
  
  async handleAnswer(questionId: string, choiceId: string) {
    this.totalQuestions++;
    
    const choice = await this.getChoice(questionId, choiceId);
    const wasHelpful = choice.outcome === 'helpful';
    
    if (!wasHelpful) {
      this.consecutiveLessHelpful++;
    } else {
      this.consecutiveLessHelpful = 0; // Reset on helpful choice
    }
    
    // Check if reflection gate should trigger
    if (this.shouldTriggerReflection()) {
      await this.showReflectionGate('mid-session');
      this.consecutiveLessHelpful = 0; // Reset after reflection
    } else {
      await this.continueToNextQuestion();
    }
  }
  
  private shouldTriggerReflection(): boolean {
    const age = this.player.age;
    
    // Ages 3-7: Never trigger mid-session
    if (age < 8) return false;
    
    // Ages 8+: Trigger on 2-3 consecutive
    return (
      this.consecutiveLessHelpful >= 2 &&
      this.consecutiveLessHelpful <= 3 &&
      this.totalQuestions >= 3
    );
  }
}
```

---

## Example 5.2: Logic Puzzle (Tower of Hanoi)

```typescript
class TowerOfHanoiEngine {
  private failedAttempts = 0;
  private queueReflection = false;
  
  async handleMove(from: number, to: number) {
    const isValidMove = this.validateMove(from, to);
    
    if (!isValidMove) {
      this.failedAttempts++;
      
      // Queue reflection for after puzzle
      if (this.failedAttempts >= 3) {
        this.queueReflection = true;
      }
    }
    
    // Continue puzzle (never interrupt mid-puzzle)
    await this.updateBoard(from, to);
  }
  
  async onPuzzleComplete(solved: boolean) {
    if (this.queueReflection && !solved) {
      // Puzzle failed or gave up, show reflection
      await this.showReflectionGate('post-puzzle', {
        context: {
          failedAttempts: this.failedAttempts,
          gaveUp: !solved
        }
      });
    } else if (solved) {
      // Celebrate success!
      await this.showSuccessScreen();
    }
    
    this.failedAttempts = 0;
    this.queueReflection = false;
  }
}
```

---

## Example 5.3: Safety Scenario (Immediate Trigger)

```typescript
class LifeSafetyScenario {
  async handleChoice(choiceId: string) {
    const choice = await this.getChoice(choiceId);
    
    // Safety violations trigger immediately
    if (choice.isSafetyViolation) {
      await this.showReflectionGate('immediate', {
        mandatory: true, // Can't skip safety reflections!
        context: {
          safetyTopic: choice.safetyTopic,
          whyDangerous: choice.dangerExplanation
        }
      });
      
      // Must replay scenario after reflection
      await this.replayScenario();
    } else {
      await this.continueScenario();
    }
  }
}
```

---

## Example 5.4: Parent Dashboard Data Collection

```typescript
// After reflection gate completes
async function recordReflection(response: ReflectionResponse) {
  await db.reflection_logs.create({
    profile_id: response.profileId,
    pillar: response.pillar,
    sub_skill_id: response.subSkillId,
    triggered_at: response.triggeredAt,
    trigger_reason: response.triggerReason, // 'consecutive_less_helpful', 'failed_attempts', etc.
    timing: response.timing, // 'mid-session', 'post-puzzle', 'immediate'
    
    // Engagement metrics
    notice_option: response.noticeOption,
    strategy_option: response.strategyOption,
    reflection_time_ms: response.reflectionTimeMs,
    meaningful_engagement: response.meaningfulEngagement, // >= 5s + selection
    skipped: response.skipped,
    
    // Context
    consecutive_count: response.consecutiveCount,
    session_id: response.sessionId,
  });
  
  // Update weekly aggregates for dashboard
  await updateReflectionAnalytics(response.profileId);
}

// Dashboard query
async function getReflectionAnalytics(profileId: number) {
  const logs = await db.reflection_logs.findAll({
    where: {
      profile_id: profileId,
      triggered_at: { $gte: sevenDaysAgo }
    }
  });
  
  return {
    totalReflections: logs.length,
    meaningfulCount: logs.filter(l => l.meaningful_engagement).length,
    meaningfulPercentage: (meaningfulCount / totalReflections) * 100,
    avgReflectionTime: average(logs.map(l => l.reflection_time_ms)),
    mostCommonNotice: mode(logs.map(l => l.notice_option)),
    mostCommonStrategy: mode(logs.map(l => l.strategy_option)),
    triggerRate: (totalReflections / totalSessions) * 100
  };
}
```

---

## Summary Decision Table

| Game Type | Trigger On | Threshold | Timing | Ages |
|-----------|-----------|-----------|--------|------|
| **EQ Games** | Consecutive less-helpful | 2-3 | Mid-session | 8+ |
| **Logic Puzzles** | Failed attempts | 3-4 | Post-puzzle | 8+ |
| **FIN Scenarios** | Poor financial choice | 2 | Post-consequence | 8+ |
| **LIFE Safety** | Unsafe choice | 1 | Immediate | All ages |
| **TECH Safety** | Shared personal info | 1 | Immediate | All ages |
| **CIVIC Scenarios** | Unfair choice | 2 | Post-scenario | 8+ |
| **Ages 3-7** | Any | 4+ | Post-session only | 3-7 |

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| **1.0** | **Feb 5, 2026** | **Technical Architect + Psychologist** | **Initial specification: Triggering matrix by game type, age-specific rules, skill-specific triggers, parent dashboard integration, implementation examples** |

---

**Now implement reflection gates intelligently across all game types, respecting age, skill domain, and game mechanics. 🔍**
