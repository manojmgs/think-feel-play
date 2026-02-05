# 🧠 SKILL ANALYSIS & RULE ENGINE V2.0
## Think-Feel-Play — Adaptive Learning System for 6 Thinking Pillars

**Version:** 2.0  
**Created:** February 4, 2026  
**Status:** Active — Production Specification  
**Replaces:** SKILL_ANALYSIS_AND_RULE_ENGINE.md v1.0  
**Part of:** 18-Document Architecture (Layer 3 — Doc #7)

---

> **Migration Note:** This document replaces v1.0. The old 2-pillar system is deprecated. All new implementations must use this v2.0 specification aligned with SKILL_TAXONOMY_MASTER_CONFIG.ts (56 sub-skills across 6 pillars).

---

## 📋 TABLE OF CONTENTS

1. [What's New in V2.0](#1-whats-new-in-v20)
2. [System Architecture](#2-system-architecture)
3. [6-Pillar Skill Taxonomy](#3-6-pillar-skill-taxonomy)
4. [Tier-Aware Rule Engine](#4-tier-aware-rule-engine)
5. [Mastery Calculation System](#5-mastery-calculation-system)
6. [Coverage Algorithm V2.0](#6-coverage-algorithm-v20)
7. [Difficulty Adjustment Algorithm](#7-difficulty-adjustment-algorithm)
8. [Cross-Pillar Insights](#8-cross-pillar-insights)
9. [Real-World Activity Integration](#9-real-world-activity-integration)
10. [Analytics & Reporting](#10-analytics--reporting)
11. [Implementation Guide](#11-implementation-guide)
12. [Migration from V1.0](#12-migration-from-v10)

---

# 1. WHAT'S NEW IN V2.0

## Major Changes from V1.0

| Feature | V1.0 (Deprecated) | V2.0 (Current) |
|---------|-------------------|----------------|
| **Pillars** | 2 (EQ, Logic) | **6 (EQ, Logic, FIN, LIFE, TECH, CIVIC)** |
| **Sub-Skills** | ~12 | **56 (24 free + 32 premium)** |
| **Tiers** | None | **Free, Premium, School** |
| **Real-World Activities** | Not tracked | **Tracked & weighted in mastery** |
| **Cross-Pillar Insights** | None | **Skill transfer detection** |
| **Age Locking** | Not enforced | **Enforced per sub-skill** |
| **Coverage Algorithm** | Simple round-robin | **Tier-aware with age/premium filters** |
| **Data Model** | localStorage only | **MariaDB + localStorage cache** |

## Why V2.0 Was Necessary

**V1.0 Limitations:**
- ❌ Couldn't scale to 6 pillars
- ❌ No distinction between Free/Premium content
- ❌ No real-world activity tracking (parents couldn't report "we tried this")
- ❌ No cross-pillar learning insights
- ❌ No age-locking (offered adult skills to 5-year-olds)

**V2.0 Solutions:**
- ✅ Full 6-pillar architecture
- ✅ Tier-aware skill selection (respects Free/Premium boundaries)
- ✅ Real-world activity completion tracked and weighted
- ✅ Cross-pillar skill transfer detection (LOGIC → FIN insights)
- ✅ Age-locking enforced (CIVIC_VOTING not offered to 5-year-olds)

---

# 2. SYSTEM ARCHITECTURE

## Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      GAME SESSION                               │
│  Child plays → Answers questions → Makes choices                │
│  Context: Pillar, Sub-Skill, Age Group, Tier                   │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                   SKILL TRACKING LAYER                          │
│  Records: sub_skill_id, pillar, correct/incorrect,             │
│           planning_time_ms, attempts, mastery_level             │
│  Storage: MariaDB skill_progress table                          │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                  SKILL ANALYSIS ENGINE                          │
│  Calculates:                                                    │
│  • Overall mastery (0-100) per sub-skill                       │
│  • Pillar-level mastery (avg across sub-skills)                │
│  • Growth rate (week-over-week improvement)                    │
│  • Consistency score (variance in performance)                 │
│  • Cross-pillar patterns (skill transfer detection)            │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                      RULE ENGINE                                │
│  Applies:                                                       │
│  • Tier filtering (Free: EQ+LOGIC, Premium: +FIN/LIFE/TECH/CIVIC)│
│  • Age filtering (min/max age per sub-skill)                   │
│  • ZPD rules (keep difficulty in 60-80% success zone)          │
│  • Coverage rules (ensure all skills practiced)                │
│  • Spaced repetition (5/10/20 question gaps)                   │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                  ADAPTIVE RESPONSE                              │
│  Actions:                                                       │
│  • Select next sub-skill to practice                           │
│  • Adjust difficulty (easy/medium/hard/expert)                 │
│  • Generate suggestions for parent dashboard                    │
│  • Trigger interventions (Reflection Gate)                     │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                 PARENT/TEACHER DASHBOARD                        │
│  Displays:                                                      │
│  • 6 Pillar progress cards                                     │
│  • Mastered/In-Progress/Not-Started per pillar                 │
│  • Growth charts (week-over-week)                              │
│  • Intelligent suggestions                                     │
│  • Cross-pillar insights (Premium)                             │
└─────────────────────────────────────────────────────────────────┘
```

---

# 3. 6-PILLAR SKILL TAXONOMY

## Complete Sub-Skill Map

**Source:** SKILL_TAXONOMY_MASTER_CONFIG.ts

### Pillar 1: Emotional Intelligence (EQ) — FREE

| Sub-Skill ID | Name | Min Age | Max Age | Tier |
|--------------|------|---------|---------|------|
| EQ_EMOTION_AWARENESS | Emotion Awareness | 3 | 17 | Free |
| EQ_SELF_AWARENESS | Self-Awareness | 5 | 17 | Free |
| EQ_EMPATHY | Empathy & Perspective-Taking | 3 | 17 | Free |
| EQ_SELF_REGULATION | Self-Regulation | 5 | 17 | Free |
| EQ_SOCIAL_SKILLS | Social Skills | 3 | 17 | Free |
| EQ_CONFLICT_RESOLUTION | Conflict Resolution | 8 | 17 | Free |
| EQ_ETHICS | Ethics & Values | 11 | 17 | Free |
| EQ_RESILIENCE | Resilience | 8 | 17 | Free |
| EQ_RELATIONSHIPS | Relationships | 11 | 17 | Free |
| EQ_BOUNDARIES | Boundaries | 11 | 17 | Free |

**Total:** 10 sub-skills (ages 3-17, all free)

---

### Pillar 2: Logical Reasoning (LOGIC) — FREE

| Sub-Skill ID | Name | Min Age | Max Age | Tier |
|--------------|------|---------|---------|------|
| LOGIC_PATTERNS | Pattern Recognition | 3 | 17 | Free |
| LOGIC_COMPARING | Comparing & Contrasting | 5 | 17 | Free |
| LOGIC_SORTING | Sorting & Classifying | 3 | 17 | Free |
| LOGIC_CAUSE_EFFECT | Cause & Effect | 5 | 17 | Free |
| LOGIC_SEQUENCES | Sequences & Ordering | 5 | 17 | Free |
| LOGIC_PROBLEM_SOLVING | Problem Solving | 5 | 17 | Free |
| LOGIC_DEDUCTIVE | Deductive Reasoning | 8 | 17 | Free |
| LOGIC_INDUCTIVE | Inductive Reasoning | 8 | 17 | Free |
| LOGIC_STRATEGIC | Strategic Thinking | 8 | 17 | Free |
| LOGIC_SYSTEMS | Systems Thinking | 10 | 17 | Free |
| LOGIC_CRITICAL | Critical Thinking | 10 | 17 | Free |
| LOGIC_FORMAL_LOGIC | Formal Logic | 14 | 17 | Free |
| LOGIC_FALLACIES | Logical Fallacies | 14 | 17 | Free |
| LOGIC_ABSTRACT | Abstract Reasoning | 11 | 17 | Free |

**Total:** 14 sub-skills (ages 3-17, all free)

**Free Tier Total:** 24 sub-skills (EQ + LOGIC)

---

### Pillar 3: Financial Literacy (FIN) — PREMIUM

| Sub-Skill ID | Name | Min Age | Max Age | Tier |
|--------------|------|---------|---------|------|
| FIN_COUNTING_MONEY | Counting Money | 3 | 7 | Premium |
| FIN_EARNING_CONCEPT | Earning Concept | 5 | 10 | Premium |
| FIN_SAVING_VS_SPENDING | Saving vs Spending | 5 | 14 | Premium |
| FIN_NEEDS_VS_WANTS | Needs vs Wants | 5 | 14 | Premium |
| FIN_BUDGETING | Budgeting | 8 | 17 | Premium |
| FIN_TRADE_OFFS | Trade-Offs | 8 | 17 | Premium |
| FIN_VALUE_OF_MONEY | Value of Money | 8 | 14 | Premium |
| FIN_BASIC_INVESTMENT | Basic Investment | 11 | 17 | Premium |

**Total:** 8 sub-skills (ages 3-17, premium)

---

### Pillar 4: Life Mastery (LIFE) — PREMIUM

| Sub-Skill ID | Name | Min Age | Max Age | Tier |
|--------------|------|---------|---------|------|
| LIFE_DAILY_PLANNING | Daily Planning | 5 | 14 | Premium |
| LIFE_SIMPLE_COOKING | Simple Cooking | 5 | 17 | Premium |
| LIFE_SAFETY_AWARENESS | Safety Awareness | 5 | 14 | Premium |
| LIFE_HYGIENE | Hygiene & Health | 5 | 12 | Premium |
| LIFE_TIME_MANAGEMENT | Time Management | 8 | 17 | Premium |
| LIFE_ORGANIZATION | Organization | 8 | 17 | Premium |
| LIFE_GOAL_SETTING | Goal Setting | 10 | 17 | Premium |
| LIFE_PROBLEM_SOLVING_REAL | Real-World Problem Solving | 8 | 17 | Premium |

**Total:** 8 sub-skills (ages 5-17, premium)

---

### Pillar 5: Digital & Tech Thinking (TECH) — PREMIUM

| Sub-Skill ID | Name | Min Age | Max Age | Tier |
|--------------|------|---------|---------|------|
| TECH_ONLINE_SAFETY | Online Safety | 5 | 14 | Premium |
| TECH_STRANGER_DANGER | Stranger Danger | 5 | 12 | Premium |
| TECH_SCREEN_TIME | Screen Time Awareness | 7 | 14 | Premium |
| TECH_PRIVACY_BASICS | Privacy Basics | 8 | 17 | Premium |
| TECH_FAKE_NEWS | Fake News Detection | 10 | 17 | Premium |
| TECH_CODING_THINKING | Computational Thinking | 8 | 17 | Premium |
| TECH_AI_LITERACY | AI Literacy | 11 | 17 | Premium |
| TECH_DIGITAL_CITIZENSHIP | Digital Citizenship | 10 | 17 | Premium |

**Total:** 8 sub-skills (ages 5-17, premium)

---

### Pillar 6: Social & Civic Responsibility (CIVIC) — PREMIUM

| Sub-Skill ID | Name | Min Age | Max Age | Tier |
|--------------|------|---------|---------|------|
| CIVIC_FAIRNESS | Fairness | 3 | 10 | Premium |
| CIVIC_HELPING_OTHERS | Helping Others | 5 | 13 | Premium |
| CIVIC_TEAMWORK | Teamwork | 5 | 17 | Premium |
| CIVIC_ENVIRONMENT | Environment | 7 | 17 | Premium |
| CIVIC_CULTURAL_RESPECT | Cultural Respect | 8 | 17 | Premium |
| CIVIC_LEADERSHIP | Leadership | 10 | 17 | Premium |
| CIVIC_VOTING | Voting & Decision-Making | 11 | 17 | Premium |
| CIVIC_GLOBAL_AWARENESS | Global Awareness | 11 | 17 | Premium |

**Total:** 8 sub-skills (ages 3-17, premium)

**Premium Total:** 32 additional sub-skills (FIN + LIFE + TECH + CIVIC)

**Grand Total:** 56 sub-skills across 6 pillars

---

# 4. TIER-AWARE RULE ENGINE

## Subscription Tiers

| Tier | Access | Target User | Price |
|------|--------|-------------|-------|
| **Free** | EQ + LOGIC (24 sub-skills) | All parents | €0 |
| **Premium** | All 6 pillars (56 sub-skills) | Parents who upgrade | €14.99/month |
| **School** | All 6 pillars (56 sub-skills) | Teachers (all students unlocked) | Custom pricing |

## Tier Filtering Logic

```typescript
interface TierConfig {
  tier: 'free' | 'premium' | 'school';
  accessiblePillars: SkillPillar[];
  accessibleSubSkills: string[];
}

function getTierConfig(userSubscription: Subscription): TierConfig {
  switch (userSubscription.tier) {
    case 'free':
      return {
        tier: 'free',
        accessiblePillars: ['EQ', 'LOGIC'],
        accessibleSubSkills: ALL_FREE_SUB_SKILLS,  // 24 total
      };
      
    case 'premium':
    case 'school':
      return {
        tier: userSubscription.tier,
        accessiblePillars: ['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'],
        accessibleSubSkills: ALL_56_SUB_SKILLS,
      };
  }
}
```

## Age Filtering Logic

```typescript
function getAgeAccessibleSubSkills(
  childAge: number,
  tierConfig: TierConfig
): string[] {
  return tierConfig.accessibleSubSkills.filter(subSkillId => {
    const skill = SKILLS[subSkillId];
    return childAge >= skill.minAge && childAge <= skill.maxAge;
  });
}
```

## Combined Filter Example

```typescript
// Sofia, age 7, Free tier
const sofia = { age: 7, tier: 'free' };
const tierConfig = getTierConfig(sofia.subscription);
const accessible = getAgeAccessibleSubSkills(sofia.age, tierConfig);

// Result: 18 sub-skills
// EQ: 8 (excludes EQ_ETHICS, EQ_RELATIONSHIPS, EQ_BOUNDARIES — age 11+)
// LOGIC: 10 (excludes LOGIC_SYSTEMS, LOGIC_CRITICAL, LOGIC_FORMAL_LOGIC, etc. — age 10+/14+)

// Liam, age 12, Premium tier
const liam = { age: 12, tier: 'premium' };
const liamConfig = getTierConfig(liam.subscription);
const liamAccessible = getAgeAccessibleSubSkills(liam.age, liamConfig);

// Result: 48 sub-skills (all 6 pillars, age-filtered)
```

---

# 5. MASTERY CALCULATION SYSTEM

## Mastery Formula

Mastery = **(70% In-Game) + (20% Real-World) + (10% Engagement)**

### Component 1: In-Game Performance (70%)

```typescript
function calculateInGameMastery(skillProgress: SkillProgress): number {
  const successRate = skillProgress.successful_attempts / skillProgress.total_attempts;
  
  // Planning time bonus (up to 20%)
  const planningBonus = Math.min(
    (skillProgress.avg_planning_time_ms / 10000) * 0.2,
    0.2
  );
  
  // Consistency bonus (up to 10%)
  const consistencyBonus = (1 - skillProgress.variance) * 0.1;
  
  return Math.min((successRate + planningBonus + consistencyBonus) * 100, 100);
}
```

### Component 2: Real-World Activities (20%) — PREMIUM ONLY

```typescript
function calculateRealWorldMastery(
  subSkillId: string,
  profileId: number
): number {
  const activities = await db.real_world_activities.findAll({
    where: { profile_id: profileId, sub_skill_id: subSkillId }
  });
  
  if (activities.length === 0) return 0;
  
  // Score based on quantity and quality
  const avgEngagement = activities.reduce((sum, a) => {
    const score = { high: 100, medium: 70, low: 40 }[a.child_engagement];
    return sum + score;
  }, 0) / activities.length;
  
  return avgEngagement;
}
```

### Component 3: Engagement (10%)

```typescript
function calculateEngagementScore(
  subSkillId: string,
  profileId: number
): number {
  // Streak bonus (max 50 points)
  const sessionStreak = getSessionStreak(profileId, subSkillId);
  const streakBonus = Math.min(sessionStreak * 5, 50);
  
  // Recency score (max 50 points)
  const daysSinceLastPractice = getDaysSinceLastPractice(profileId, subSkillId);
  const recencyScore = Math.max(50 - (daysSinceLastPractice * 1.67), 0);
  
  return Math.min(streakBonus + recencyScore, 100);
}
```

### Combined Mastery

```typescript
async function calculateOverallMastery(
  subSkillId: string,
  profileId: number,
  tier: SubscriptionTier
): Promise<number> {
  const inGameScore = await calculateInGameMastery(getSkillProgress(profileId, subSkillId));
  
  // Real-world only for Premium FIN/LIFE/TECH/CIVIC
  const pillar = SKILLS[subSkillId].pillar;
  const isPremiumPillar = ['FIN', 'LIFE', 'TECH', 'CIVIC'].includes(pillar);
  const realWorldScore = (tier !== 'free' && isPremiumPillar)
    ? await calculateRealWorldMastery(subSkillId, profileId)
    : 0;
  
  const engagementScore = await calculateEngagementScore(subSkillId, profileId);
  
  return Math.round(
    (inGameScore * 0.7) +
    (realWorldScore * 0.2) +
    (engagementScore * 0.1)
  );
}
```

## Mastery Thresholds

| Status | Mastery % | Visual | Description |
|--------|-----------|--------|-------------|
| **Not Started** | 0% | ⚪ | Never attempted |
| **Struggling** | 1-39% | 🔴 | Needs support |
| **In Progress** | 40-79% | 🟡 | Learning |
| **Mastered** | 80-100% | 🟢 | Proficient |

---

# 6. COVERAGE ALGORITHM V2.0

## Goal

Ensure all accessible sub-skills are practiced before repeating any.

## Algorithm

```typescript
async function selectNextSubSkill(
  profileId: number,
  pillar: SkillPillar,
  age: number,
  tier: SubscriptionTier
): Promise<string> {
  
  // Step 1: Get accessible sub-skills
  const tierConfig = getTierConfig({ tier });
  const allAccessible = getAgeAccessibleSubSkills(age, tierConfig)
    .filter(id => SKILLS[id].pillar === pillar);
  
  // Step 2: Get or create coverage cycle
  let cycle = await db.coverage_cycles.findOne({
    where: { profile_id: profileId, pillar, is_complete: false }
  });
  
  if (!cycle) {
    cycle = await db.coverage_cycles.create({
      profile_id: profileId,
      pillar,
      cycle_number: await getNextCycleNumber(profileId, pillar),
      total_sub_skills: allAccessible.length,
      covered_sub_skills: [],
      pending_sub_skills: allAccessible,
      is_complete: false,
    });
  }
  
  // Step 3: Get pending skills
  let pending = cycle.pending_sub_skills;
  
  if (pending.length === 0) {
    // Cycle complete → start new cycle
    await completeCycle(cycle.id);
    return selectNextSubSkill(profileId, pillar, age, tier);  // Recursive
  }
  
  // Step 4: Apply spaced repetition
  const recentlyPlayed = await getRecentSubSkills(profileId, 20);
  const available = pending.filter(id => !recentlyPlayed.includes(id));
  
  const pool = available.length > 0 ? available : pending;
  
  // Step 5: Prioritize weakest skill
  const withMastery = await Promise.all(
    pool.map(async id => ({
      id,
      mastery: await calculateOverallMastery(id, profileId, tier),
    }))
  );
  
  const selected = withMastery.sort((a, b) => a.mastery - b.mastery)[0];
  
  // Step 6: Mark as covered
  await updateCoverageCycle(cycle.id, selected.id);
  
  return selected.id;
}
```

## Spaced Repetition Gaps

| Age Group | Min Gap (Questions) | Rationale |
|-----------|---------------------|-----------|
| 3-5 | 5 | Short attention, frequent OK |
| 5-7 | 10 | Building patterns |
| 8-10 | 15 | Longer retention |
| 11-13 | 20 | Strong memory |
| 14-17 | 20 | Adult-like retention |

---

# 7. DIFFICULTY ADJUSTMENT ALGORITHM

## Zone of Proximal Development (ZPD)

**Target:** 60-80% success rate

```typescript
async function adjustDifficulty(
  profileId: number,
  subSkillId: string,
  currentDifficulty: DifficultyLevel
): Promise<DifficultyLevel> {
  
  // Get last 5 attempts
  const recent = await getRecentAttempts(profileId, subSkillId, 5);
  
  if (recent.length < 3) return currentDifficulty;
  
  const successRate = recent.filter(a => a.success).length / recent.length;
  
  // Too easy (≥90%)
  if (successRate >= 0.9) {
    return increaseDifficulty(currentDifficulty);
  }
  
  // Too hard (<40%)
  if (successRate < 0.4) {
    return decreaseDifficulty(currentDifficulty);
  }
  
  // In ZPD (60-80%)
  return currentDifficulty;
}

function increaseDifficulty(current: DifficultyLevel): DifficultyLevel {
  const levels: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
  const index = levels.indexOf(current);
  return levels[Math.min(index + 1, levels.length - 1)];
}

function decreaseDifficulty(current: DifficultyLevel): DifficultyLevel {
  const levels: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
  const index = levels.indexOf(current);
  return levels[Math.max(index - 1, 0)];
}
```

---

# 8. CROSS-PILLAR INSIGHTS

## Known Transfer Patterns

```typescript
const SKILL_TRANSFER_MAP: Record<string, string[]> = {
  // LOGIC → FIN/TECH
  'LOGIC_PATTERNS': ['FIN_BUDGETING', 'TECH_CODING_THINKING'],
  'LOGIC_SYSTEMS': ['CIVIC_ENVIRONMENT', 'CIVIC_GLOBAL_AWARENESS'],
  'LOGIC_STRATEGIC': ['LIFE_DAILY_PLANNING', 'LIFE_TIME_MANAGEMENT'],
  
  // EQ → CIVIC
  'EQ_EMPATHY': ['CIVIC_FAIRNESS', 'CIVIC_CULTURAL_RESPECT'],
  'EQ_CONFLICT_RESOLUTION': ['CIVIC_TEAMWORK', 'CIVIC_LEADERSHIP'],
  
  // LOGIC → LIFE
  'LOGIC_PROBLEM_SOLVING': ['LIFE_PROBLEM_SOLVING_REAL', 'TECH_CODING_THINKING'],
  'LOGIC_CRITICAL': ['TECH_FAKE_NEWS', 'TECH_PRIVACY_BASICS'],
};
```

## Detection Algorithm

```typescript
async function detectSkillTransfer(profileId: number): Promise<CrossPillarInsight[]> {
  const insights: CrossPillarInsight[] = [];
  
  // Get mastered skills (≥80%)
  const mastered = await getMasteredSkills(profileId);
  
  for (const sourceSkillId of mastered) {
    const targetSkillIds = SKILL_TRANSFER_MAP[sourceSkillId] || [];
    
    for (const targetSkillId of targetSkillIds) {
      const learningSpeed = await calculateLearningSpeed(profileId, targetSkillId);
      const avgSpeed = await getAverageLearningSpeed(targetSkillId);
      
      // 30%+ faster = transfer detected
      if (learningSpeed > avgSpeed * 1.3) {
        insights.push({
          from: SKILLS[sourceSkillId].name,
          to: SKILLS[targetSkillId].name,
          boost: Math.round((learningSpeed / avgSpeed - 1) * 100),
          message: `Your strong ${SKILLS[sourceSkillId].name} helped you learn ${SKILLS[targetSkillId].name} ${Math.round((learningSpeed / avgSpeed - 1) * 100)}% faster!`,
        });
      }
    }
  }
  
  return insights;
}
```

---

# 9. REAL-WORLD ACTIVITY INTEGRATION

## Activity Lifecycle

```
1. System suggests activity
   ↓
2. Parent sees in dashboard
   ↓
3. Parent marks [✓ We tried this]
   ↓
4. System asks "How did it go?" (high/medium/low)
   ↓
5. Activity recorded
   ↓
6. Mastery recalculated (20% boost)
   ↓
7. Dashboard shows "🌍 Applied in real life!"
```

## Implementation

```typescript
async function recordRealWorldActivity(
  profileId: number,
  subSkillId: string,
  engagement: 'high' | 'medium' | 'low',
  notes?: string
): Promise<void> {
  
  await db.real_world_activities.create({
    profile_id: profileId,
    pillar: SKILLS[subSkillId].pillar,
    sub_skill_id: subSkillId,
    reported_by: 'parent',
    child_engagement: engagement,
    completed_at: new Date(),
    parent_notes: notes,
  });
  
  // Recalculate mastery
  const newMastery = await calculateOverallMastery(
    subSkillId,
    profileId,
    getChildTier(profileId)
  );
  
  await db.skill_progress.update(
    { mastery_level: newMastery },
    { where: { profile_id: profileId, sub_skill_id: subSkillId } }
  );
}
```

---

# 10. ANALYTICS & REPORTING

## Parent Dashboard Data

```typescript
interface ParentDashboardData {
  pillars: PillarSummary[];  // All 6 pillars
  weeklyProgress: WeeklyProgress;
  crossPillarInsights?: CrossPillarInsight[];  // Premium
  realWorldActivities?: RealWorldActivity[];   // Premium
  suggestions: Suggestion[];
}

interface PillarSummary {
  pillar: SkillPillar;
  overallMastery: number;
  mastered: string[];
  inProgress: string[];
  notStarted: string[];
  locked: string[];  // Premium or age-locked
}
```

---

# 11. IMPLEMENTATION GUIDE

## Step 1: Create Service

**File:** `src/services/SkillAnalysisEngineV2.ts`

```typescript
export class SkillAnalysisEngineV2 {
  async calculateSkillMastery(profileId: number, subSkillId: string): Promise<SkillMasteryData> {
    // Implementation from Section 5
  }
  
  async getPillarSummary(profileId: number, pillar: SkillPillar): Promise<PillarSummary> {
    // Implementation from Section 3
  }
  
  async selectNextSubSkill(...): Promise<string> {
    // Implementation from Section 6
  }
  
  async detectSkillTransfer(profileId: number): Promise<CrossPillarInsight[]> {
    // Implementation from Section 8
  }
}

export const skillAnalysisEngine = new SkillAnalysisEngineV2();
```

## Step 2: Update Game Engine

```typescript
import { skillAnalysisEngine } from '@/services/SkillAnalysisEngineV2';

async function startSession(profile: ChildProfile) {
  const nextSubSkill = await skillAnalysisEngine.selectNextSubSkill(
    profile.id,
    currentPillar,
    profile.age,
    profile.subscriptionTier
  );
  
  const question = await getQuestion(nextSubSkill, profile.ageGroup);
  return { subSkillId: nextSubSkill, question };
}
```

---

# 12. MIGRATION FROM V1.0

## Database Migration

```sql
-- Add new columns
ALTER TABLE skill_progress
ADD COLUMN pillar VARCHAR(10) AFTER profile_id,
ADD COLUMN sub_skill_id VARCHAR(100) AFTER pillar;

-- Migrate data
UPDATE skill_progress
SET 
  pillar = CASE
    WHEN skill IN ('emotion', 'empathy', 'self-awareness') THEN 'EQ'
    WHEN skill IN ('logic', 'problem-solving', 'pattern-recognition') THEN 'LOGIC'
    ELSE 'EQ'
  END,
  sub_skill_id = CASE
    WHEN skill = 'emotion' THEN 'EQ_EMOTION_AWARENESS'
    WHEN skill = 'empathy' THEN 'EQ_EMPATHY'
    WHEN skill = 'logic' THEN 'LOGIC_PATTERNS'
    -- ... etc
  END;

-- Create new tables
CREATE TABLE coverage_cycles (...);
CREATE TABLE real_world_activities (...);
```

See **V1_TO_V2_MIGRATION_GUIDE.md** for complete migration script.

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Jan 2026 | Initial (2 pillars, deprecated) |
| **2.0** | **Feb 4, 2026** | **Complete rewrite: 6 pillars, 56 sub-skills, tier-aware, real-world tracking, cross-pillar insights, coverage v2.0, migration guide** |

---

**🧠 This is the cognitive GPS guiding each child's unique learning journey across 6 thinking domains. Use it wisely. Build it with care. 💙**
