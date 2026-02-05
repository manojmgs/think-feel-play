# 🧠 SKILL ANALYSIS & RULE ENGINE — TECHNICAL SPECIFICATION

**Version:** 1.0  
**Date:** February 4, 2026  
**Module:** Adaptive Learning & Skill Tracking System  
**Status:** ✅ IMPLEMENTED (Core) | 🚧 ENHANCEMENT READY  
**Primary Location:** `src/hooks/usePlayerProfile.ts` (getSkillAnalysis)

---

## 📋 TABLE OF CONTENTS

1. [Overview & Purpose](#overview--purpose)
2. [System Architecture](#system-architecture)
3. [Skill Taxonomy](#skill-taxonomy)
4. [Skill Analysis Engine](#skill-analysis-engine)
5. [Rule Engine](#rule-engine)
6. [Difficulty Adjustment Algorithm](#difficulty-adjustment-algorithm)
7. [Mastery Scoring System](#mastery-scoring-system)
8. [Coverage Algorithm](#coverage-algorithm)
9. [Data Models](#data-models)
10. [Implementation Examples](#implementation-examples)
11. [Analytics & Reporting](#analytics--reporting)
12. [Age-Specific Adaptations](#age-specific-adaptations)

---

## 🎯 OVERVIEW & PURPOSE

### What is the Skill Analysis & Rule Engine?

A comprehensive system that:
1. **Tracks** child's performance across multiple cognitive skills
2. **Analyzes** strengths, weaknesses, and progress patterns
3. **Adapts** game difficulty dynamically based on performance
4. **Ensures** balanced skill coverage (no skill neglected)
5. **Reports** actionable insights to parents and teachers

### Core Philosophy

> **"Every child has a unique cognitive fingerprint. The system adapts to them, not vice versa."**

### Design Principles

1. **Data-Driven**: Decisions based on actual performance, not assumptions
2. **Multi-Dimensional**: Tracks 10+ cognitive skills simultaneously
3. **Age-Aware**: Different algorithms for different developmental stages
4. **Privacy-First**: All processing happens client-side when possible
5. **Transparent**: Parents see exactly what the system measures

---

## 🏗️ SYSTEM ARCHITECTURE

### High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      GAME SESSION                               │
│  Child plays → Answers questions → Makes choices                │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                   SKILL TRACKING LAYER                          │
│  Records: skill used, correct/incorrect, time taken, context   │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                  SKILL ANALYSIS ENGINE                          │
│  Calculates: mastery %, growth rate, consistency, patterns      │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                      RULE ENGINE                                │
│  Applies: ZPD rules, coverage rules, difficulty rules           │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                  ADAPTIVE RESPONSE                              │
│  Actions: Adjust difficulty, select next skill, show insights   │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                 PARENT/TEACHER DASHBOARD                        │
│  Displays: Progress charts, recommendations, insights           │
└─────────────────────────────────────────────────────────────────┘
```

### Component Layers

#### Layer 1: Data Collection (Game Components)
- Tracks each interaction
- Records skill tags per question
- Timestamps and context

#### Layer 2: Storage (playerRepository)
- localStorage for offline support
- Firestore for cloud sync
- Session-based aggregation

#### Layer 3: Analysis (usePlayerProfile hook)
- `getSkillAnalysis()` function
- Calculates percentages, trends
- Identifies strengths/weaknesses

#### Layer 4: Rules (To Be Implemented)
- ZPD-based difficulty adjustment
- Coverage balancing
- Intervention triggers (e.g., Reflection Gate)

#### Layer 5: Presentation (Dashboards)
- Parent Dashboard: High-level insights
- Teacher Dashboard: Class-level analytics
- Child View: Progress badges and celebrations

---

## 📚 SKILL TAXONOMY

### Main Skill Categories

From **SKILL_TAXONOMY_MASTER_CONFIG.ts** and **REAL_LIFE_SKILLS_TAXONOMY.md**:

#### 1. Emotional Intelligence (EQ)
- **emotion-recognition**: Identifying feelings in self and others
- **empathy**: Understanding others' perspectives
- **emotional-regulation**: Managing own emotions
- **self-awareness**: Recognizing own emotional patterns

#### 2. Logical Reasoning (Logic)
- **pattern-recognition**: Identifying sequences and structures
- **problem-solving**: Breaking down complex problems
- **critical-thinking**: Evaluating information and arguments
- **deductive-reasoning**: Drawing logical conclusions

#### 3. Language & Communication
- **vocabulary**: Word knowledge and usage
- **reading-comprehension**: Understanding written text
- **listening-comprehension**: Understanding spoken language
- **expression**: Articulating thoughts clearly

#### 4. Mathematics
- **number-sense**: Understanding quantities and relationships
- **arithmetic**: Basic operations (+, -, ×, ÷)
- **spatial-reasoning**: Understanding shapes and space
- **measurement**: Understanding units and comparisons

#### 5. Executive Functions
- **working-memory**: Holding information temporarily
- **attention-control**: Focusing and sustaining attention
- **planning**: Organizing steps toward a goal
- **flexibility**: Adapting to change

#### 6. Social Skills
- **cooperation**: Working with others
- **conflict-resolution**: Resolving disagreements
- **perspective-taking**: Seeing others' viewpoints
- **communication**: Expressing and receiving ideas

### Skill Weighting by Age

| Age Band | EQ Weight | Logic Weight | Language Weight | Math Weight |
|----------|-----------|--------------|-----------------|-------------|
| 3-5 | 50% | 20% | 25% | 5% |
| 5-7 | 40% | 25% | 25% | 10% |
| 8-10 | 35% | 30% | 20% | 15% |
| 11-13 | 30% | 35% | 15% | 20% |
| 14-17 | 25% | 40% | 15% | 20% |

**Rationale:** EQ dominates early (foundation for all learning), Logic increases with age (abstract thinking emerges).

---

## 🔍 SKILL ANALYSIS ENGINE

### Current Implementation

Location: `src/hooks/usePlayerProfile.ts` → `getSkillAnalysis()`

#### Function Signature

```typescript
const getSkillAnalysis = useCallback((playerId: string) => {
  // Returns skill analysis or null if no data
  return {
    analysis: SkillScore[],      // All skills with percentages
    strengths: SkillScore[],      // Skills >= 70%
    weaknesses: SkillScore[],     // Skills < 50%
    totalGames: number,           // Total sessions played
    totalScore: number,           // Sum of all scores
    avgScore: number,             // Average score across sessions
  };
}, [sessions]);
```

#### Data Structure: SkillScore

```typescript
interface SkillScore {
  skill: string;          // Skill name (e.g., 'emotion', 'logic')
  correct: number;        // Correct answers for this skill
  total: number;          // Total questions for this skill
  percentage: number;     // (correct / total) * 100
}
```

#### Algorithm

```typescript
// Step 1: Filter sessions for this player
const playerSessions = sessions.filter(s => s.playerId === playerId);

// Step 2: Initialize skill totals
const totals = {
  emotion: { correct: 0, total: 0 },
  logic: { correct: 0, total: 0 },
  empathy: { correct: 0, total: 0 },
  'problem-solving': { correct: 0, total: 0 },
};

// Step 3: Aggregate across all sessions
playerSessions.forEach(session => {
  Object.keys(totals).forEach(skill => {
    totals[skill].correct += session.skills[skill];      // From session
    totals[skill].total += session.skillTotals[skill];   // From session
  });
});

// Step 4: Calculate percentages
const analysis = Object.entries(totals).map(([skill, data]) => ({
  skill,
  correct: data.correct,
  total: data.total,
  percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
}));

// Step 5: Identify strengths and weaknesses
const sorted = [...analysis].sort((a, b) => b.percentage - a.percentage);
const strengths = sorted.filter(s => s.percentage >= 70 && s.total >= 2);
const weaknesses = sorted.filter(s => s.percentage < 50 && s.total >= 2).reverse();

// Step 6: Calculate aggregate stats
return {
  analysis,
  strengths,
  weaknesses,
  totalGames: playerSessions.length,
  totalScore: playerSessions.reduce((sum, s) => sum + s.score, 0),
  avgScore: Math.round(playerSessions.reduce((sum, s) => sum + s.score, 0) / playerSessions.length),
};
```

### Strength & Weakness Thresholds

| Category | Percentage | Minimum Questions |
|----------|------------|-------------------|
| Mastered | >= 90% | 5 |
| Strong | >= 70% | 2 |
| Developing | 50-69% | 2 |
| Weak | < 50% | 2 |
| Insufficient Data | Any | < 2 |

**Why minimum 2 questions?**
- Avoids false positives from single lucky guess
- Requires pattern demonstration
- Statistical significance threshold

---

## ⚙️ RULE ENGINE

### Overview

The **Rule Engine** applies pedagogical rules to adapt the learning experience dynamically.

### Rule Types

#### 1. ZPD (Zone of Proximal Development) Rules

**Principle:** Present challenges just beyond current ability (not too hard, not too easy)

**Implementation:**
```typescript
function calculateZPDDifficulty(skillMastery: number): Difficulty {
  if (skillMastery >= 80) return 'hard';      // Stretch challenge
  if (skillMastery >= 60) return 'medium';    // Sweet spot
  if (skillMastery >= 40) return 'easy';      // Still building
  return 'easy';                              // Foundation needed
}
```

**Rationale:**
- 80%+ mastery → ready for harder challenges
- 60-79% → optimal learning zone
- 40-59% → consolidate basics
- <40% → build foundation

#### 2. Coverage Rules

**Principle:** Ensure all skills get attention (no neglect)

**Implementation:**
```typescript
function selectNextSkill(skillScores: SkillScore[]): string {
  // Priority 1: Skills with < 10% coverage (neglected)
  const neglected = skillScores.filter(s => s.total < 5);
  if (neglected.length > 0) {
    return randomChoice(neglected).skill;
  }
  
  // Priority 2: Weakest skill that's been practiced
  const practiced = skillScores.filter(s => s.total >= 5);
  const weakest = practiced.sort((a, b) => a.percentage - b.percentage)[0];
  
  // Priority 3: 70% focus on weakest, 30% random (avoid boredom)
  return Math.random() < 0.7 ? weakest.skill : randomChoice(practiced).skill;
}
```

**Rationale:**
- Neglected skills get immediate attention
- Weakest skills get more practice (70% probability)
- Random variety prevents monotony (30% probability)

#### 3. Reflection Gate Rules

**Principle:** Trigger metacognitive intervention after struggles

**Implementation:**
```typescript
function shouldTriggerReflection(recentChoices: Choice[]): boolean {
  const last3 = recentChoices.slice(-3);
  const lessHelpfulCount = last3.filter(c => !c.wasHelpful).length;
  
  return lessHelpfulCount >= 2 &&         // 2+ less-helpful choices
         recentChoices.length >= 3 &&     // At least 3 total questions
         !recentlyReflected();            // Not triggered in last 5 questions
}
```

**Rationale:** See REFLECTION_GATE_SPECIFICATION.md

#### 4. Difficulty Progression Rules

**Principle:** Gradual increase in challenge (not sudden jumps)

**Implementation:**
```typescript
function shouldIncreaseDifficulty(recentPerformance: Session[]): boolean {
  const last5 = recentPerformance.slice(-5);
  
  // Need at least 5 sessions at current difficulty
  if (last5.length < 5) return false;
  
  // Need 80%+ accuracy in last 5
  const avgAccuracy = last5.reduce((sum, s) => 
    sum + (s.correctAnswers / s.totalQuestions), 0) / 5;
  
  // Need consistent performance (no wild swings)
  const accuracies = last5.map(s => s.correctAnswers / s.totalQuestions);
  const stdDev = calculateStdDev(accuracies);
  
  return avgAccuracy >= 0.8 && stdDev < 0.15;
}
```

**Rationale:**
- Requires consistent mastery (5 sessions)
- Requires high accuracy (80%+)
- Requires stability (low variance)

#### 5. Parent Alert Rules

**Principle:** Notify parents of significant changes or concerns

**Implementation:**
```typescript
function checkParentAlerts(child: ChildProfile): Alert[] {
  const alerts: Alert[] = [];
  
  // Alert: Skill mastery achieved
  if (child.skillScores.some(s => s.percentage >= 90 && s.total >= 10)) {
    alerts.push({
      type: 'achievement',
      message: `${child.name} mastered ${skill}! 🎉`,
      action: 'celebrate',
    });
  }
  
  // Alert: Sudden performance drop
  if (recentAvgScore < previousAvgScore * 0.7) {
    alerts.push({
      type: 'concern',
      message: `${child.name}'s scores dropped recently. Check in?`,
      action: 'conversation-starter',
    });
  }
  
  // Alert: Neglected skill
  if (child.skillScores.some(s => s.total === 0 && daysSinceLastSession > 7)) {
    alerts.push({
      type: 'recommendation',
      message: `Try a ${skill} game with ${child.name}!`,
      action: 'game-suggestion',
    });
  }
  
  return alerts;
}
```

---

## 📈 DIFFICULTY ADJUSTMENT ALGORITHM

### Three-Tier System

```
EASY ──────> MEDIUM ──────> HARD
  ↑            ↑  ↓            ↓
  └────────────┴───┴───────────┘
      (Can move up or down)
```

### Adjustment Criteria

#### Moving Up (Easy → Medium, Medium → Hard)

```typescript
const canMoveUp = 
  last5Accuracy >= 0.80 &&          // 80%+ correct
  last5Sessions >= 5 &&             // At least 5 sessions
  consistencyScore > 0.85 &&        // Stable performance
  noRecentReflectionGates &&        // No struggles
  timeSinceLastIncrease >= 2;       // At least 2 days
```

#### Moving Down (Hard → Medium, Medium → Easy)

```typescript
const shouldMoveDown = 
  last3Accuracy < 0.40 ||           // < 40% correct (frustration)
  triggeredReflectionGate2x ||      // 2+ reflection gates
  avgTimePerQuestion > 2 * expected; // Taking too long
```

#### Staying Put

```typescript
const shouldMaintain = 
  accuracy >= 0.60 && accuracy < 0.80 ||  // Sweet spot
  insufficientData ||                      // < 5 sessions
  recentDifficultyChange;                  // Changed in last 2 days
```

### Example Flow

```
Session 1 (Easy): 90% correct → Track
Session 2 (Easy): 85% correct → Track
Session 3 (Easy): 88% correct → Track
Session 4 (Easy): 92% correct → Track
Session 5 (Easy): 87% correct → INCREASE TO MEDIUM

Session 6 (Medium): 75% correct → Track
Session 7 (Medium): 70% correct → Track
Session 8 (Medium): 25% correct → Reflection Gate Triggered
Session 9 (Medium): 30% correct → DECREASE TO EASY

Session 10 (Easy): 85% correct → Rebuild confidence
```

---

## 🏆 MASTERY SCORING SYSTEM

### Mastery Levels

| Level | Score | Description | Visual |
|-------|-------|-------------|--------|
| Not Started | 0% | No questions attempted | ○○○○○ |
| Beginner | 1-39% | Learning basics | ●○○○○ |
| Developing | 40-59% | Building competence | ●●○○○ |
| Proficient | 60-79% | Solid understanding | ●●●○○ |
| Advanced | 80-89% | Near mastery | ●●●●○ |
| Mastered | 90-100% | Expertise demonstrated | ●●●●● |

### Mastery Badges

**Criteria for Badge:**
- Score >= 90%
- Total questions >= 10
- Consistency > 0.85
- Last 5 sessions all >= 80%

**Badge Types:**
- 🥉 Bronze: 90%+ on 10 questions
- 🥈 Silver: 90%+ on 25 questions
- 🥇 Gold: 90%+ on 50 questions
- 💎 Diamond: 90%+ on 100 questions

### Decay Model (Advanced)

**Concept:** Skills decay without practice (Ebbinghaus forgetting curve)

```typescript
function calculateMasteryWithDecay(
  currentMastery: number,
  daysSinceLastPractice: number
): number {
  const decayRate = 0.05; // 5% decay per week
  const weeksSince = daysSinceLastPractice / 7;
  const decayFactor = Math.exp(-decayRate * weeksSince);
  
  return currentMastery * decayFactor;
}
```

**Example:**
- 90% mastery today
- 0 practice for 2 weeks
- Adjusted mastery: 90% × e^(-0.05×2) ≈ 81%

**Use Case:** Recommend revisiting skills not practiced in 2+ weeks.

---

## 🎯 COVERAGE ALGORITHM

### Goal

Ensure all skills get balanced attention over time.

### Coverage Tracking

```typescript
interface SkillCoverage {
  skill: string;
  questionsAnswered: number;
  lastPracticedDate: Date;
  coverageScore: number;  // 0-100, based on recency + quantity
}
```

### Coverage Score Calculation

```typescript
function calculateCoverageScore(skill: SkillCoverage): number {
  const quantityScore = Math.min(skill.questionsAnswered / 20, 1) * 50;
  
  const daysSince = (Date.now() - skill.lastPracticedDate.getTime()) / (1000 * 60 * 60 * 24);
  const recencyScore = Math.max(0, 50 - daysSince * 2);
  
  return quantityScore + recencyScore;
}
```

**Interpretation:**
- 80-100: Well covered, recently practiced
- 50-79: Adequately covered
- 20-49: Under-covered, needs attention
- 0-19: Neglected, urgent attention

### Balancing Algorithm

```typescript
function balanceSkillCoverage(
  skillScores: SkillScore[],
  coverageScores: SkillCoverage[]
): string {
  // Find skills with lowest coverage
  const sorted = coverageScores.sort((a, b) => a.coverageScore - b.coverageScore);
  const lowest3 = sorted.slice(0, 3);
  
  // Among lowest 3, pick weakest skill (needs both coverage and improvement)
  const skillMap = new Map(skillScores.map(s => [s.skill, s.percentage]));
  const lowestWithScores = lowest3.map(c => ({
    skill: c.skill,
    coverage: c.coverageScore,
    mastery: skillMap.get(c.skill) || 0,
    priority: (100 - c.coverageScore) + (100 - (skillMap.get(c.skill) || 0)),
  }));
  
  // Sort by priority (coverage gap + mastery gap)
  lowestWithScores.sort((a, b) => b.priority - a.priority);
  
  return lowestWithScores[0].skill;
}
```

---

## 💾 DATA MODELS

### GameSession (Extended)

```typescript
interface GameSession {
  // Core fields
  id: string;
  playerId: string;
  playerName: string;
  date: string;
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  
  // Skill tracking
  skills: {
    emotion: number;           // Correct answers
    logic: number;
    empathy: number;
    'problem-solving': number;
    // ... other skills
  };
  
  skillTotals: {
    emotion: number;           // Total questions
    logic: number;
    empathy: number;
    'problem-solving': number;
    // ... other skills
  };
  
  // Advanced metrics (future)
  avgTimePerQuestion?: number;
  reflectionGatesTriggered?: number;
  hintUsageRate?: number;
  completionRate?: number;
}
```

### SkillProfile (New Model)

```typescript
interface SkillProfile {
  playerId: string;
  lastUpdated: Date;
  
  skills: {
    [skillName: string]: {
      mastery: number;              // 0-100
      totalQuestions: number;       // All-time
      correctAnswers: number;       // All-time
      lastPracticed: Date;
      consistencyScore: number;     // 0-1
      growthRate: number;           // % per week
      badge: 'bronze' | 'silver' | 'gold' | 'diamond' | null;
    };
  };
  
  overallStats: {
    totalSessions: number;
    totalScore: number;
    avgScore: number;
    strongestSkill: string;
    weakestSkill: string;
    currentDifficulty: Difficulty;
  };
}
```

### RuleState (New Model)

```typescript
interface RuleState {
  playerId: string;
  lastUpdated: Date;
  
  zpdState: {
    currentDifficulty: Difficulty;
    sessionsAtCurrentLevel: number;
    readyForIncrease: boolean;
    lastDifficultyChange: Date;
  };
  
  coverageState: {
    [skillName: string]: {
      coverageScore: number;
      needsAttention: boolean;
    };
  };
  
  interventionState: {
    reflectionGatesTriggered: number;
    lastReflectionGate: Date | null;
    hintUsageRate: number;
    strugglingSkills: string[];
  };
}
```

---

## 🛠️ IMPLEMENTATION EXAMPLES

### Example 1: Calculate Skill Analysis

```typescript
import { usePlayerProfile } from '@/hooks/usePlayerProfile';

function SkillDashboard({ playerId }) {
  const { getSkillAnalysis } = usePlayerProfile();
  const analysis = getSkillAnalysis(playerId);
  
  if (!analysis) {
    return <div>No data yet. Play some games!</div>;
  }
  
  return (
    <div>
      <h2>Skills Overview</h2>
      {analysis.analysis.map(skill => (
        <SkillBar
          key={skill.skill}
          name={skill.skill}
          percentage={skill.percentage}
          isStrength={analysis.strengths.includes(skill)}
          isWeakness={analysis.weaknesses.includes(skill)}
        />
      ))}
      
      <h3>Strengths</h3>
      {analysis.strengths.map(s => (
        <Badge key={s.skill}>{s.skill} - {s.percentage}%</Badge>
      ))}
      
      <h3>Areas for Growth</h3>
      {analysis.weaknesses.map(s => (
        <Recommendation key={s.skill}>
          Practice {s.skill} (currently {s.percentage}%)
        </Recommendation>
      ))}
    </div>
  );
}
```

### Example 2: Adaptive Difficulty Selection

```typescript
function selectDifficultyForNextSession(
  playerId: string,
  skill: string
): Difficulty {
  const analysis = getSkillAnalysis(playerId);
  const skillData = analysis.analysis.find(s => s.skill === skill);
  
  if (!skillData || skillData.total < 5) {
    return 'easy'; // Default for new skills
  }
  
  // Apply ZPD rule
  const mastery = skillData.percentage;
  if (mastery >= 80) return 'hard';
  if (mastery >= 60) return 'medium';
  return 'easy';
}
```

### Example 3: Coverage-Based Skill Selection

```typescript
function selectNextSkillToFocus(playerId: string): string {
  const analysis = getSkillAnalysis(playerId);
  
  // Priority 1: Neglected skills (< 5 questions)
  const neglected = analysis.analysis.filter(s => s.total < 5);
  if (neglected.length > 0) {
    return randomChoice(neglected.map(s => s.skill));
  }
  
  // Priority 2: Weakest skills that have been practiced
  if (analysis.weaknesses.length > 0) {
    return randomChoice(analysis.weaknesses.map(s => s.skill));
  }
  
  // Priority 3: All skills equally (balanced practice)
  return randomChoice(analysis.analysis.map(s => s.skill));
}
```

---

## 📊 ANALYTICS & REPORTING

### Parent Dashboard Insights

**Section 1: Skill Overview**
- Radar chart showing all skills
- Color-coded by mastery level
- Interactive: click for details

**Section 2: Strengths & Weaknesses**
- Top 3 strengths with badges
- Top 3 areas for growth with recommendations

**Section 3: Progress Over Time**
- Line chart: skill scores over last 30 days
- Trend indicators (↑ improving, ↓ declining, → stable)

**Section 4: Recommendations**
- "Try a Logic game this week!"
- "Great progress in Empathy! Keep it up!"
- "It's been 2 weeks since Math practice. Try Spanish Sudoku?"

### Teacher Dashboard Insights

**Section 1: Class Overview**
- Average mastery per skill
- Distribution chart (how many students at each level)

**Section 2: Students Needing Support**
- Students with multiple weak skills
- Students with declining performance
- Students with neglected skills

**Section 3: Class Strengths**
- Skills the class excels at
- Celebrate achievements

**Section 4: Differentiation Suggestions**
- Group A: Ready for advanced challenges
- Group B: Solidifying basics
- Group C: Need foundational support

---

## 🎓 AGE-SPECIFIC ADAPTATIONS

### Ages 3-5: Simplified Tracking

**Skills:** 4 basic skills only
- Emotion Recognition
- Empathy
- Pattern Recognition
- Listening

**Thresholds:**
- Mastery: 80% (lower bar)
- Minimum questions: 3 (instead of 5)

**Difficulty:** Easy only (no progression)

**Coverage:** All 4 skills must be touched every 3 sessions

### Ages 5-7: Gentle Progression

**Skills:** 6 skills
- Add: Problem Solving, Number Sense

**Thresholds:**
- Mastery: 85%
- Minimum questions: 5

**Difficulty:** Easy → Medium only (no hard)

**Coverage:** Balance EQ (50%) and Logic (30%), Language (20%)

### Ages 8-10: Full System ✅

**Current implementation** optimized for this age.

**Skills:** 10+ skills across all domains

**Thresholds:**
- Mastery: 90%
- Minimum questions: 5

**Difficulty:** All three levels (easy, medium, hard)

**Coverage:** Balanced across all skills with adaptive focus

### Ages 11-13: Advanced Metrics

**Additional Metrics:**
- Growth rate (% improvement per week)
- Consistency score (variance analysis)
- Cross-skill integration (combining multiple skills)

**Thresholds:**
- Mastery: 90%
- Expert level: 95%+ on 50+ questions

**Difficulty:** Add "Expert" level

**Coverage:** Self-directed practice (child can choose focus)

### Ages 14-17: Self-Regulation

**Additional Features:**
- Self-assessment ("How confident do you feel?")
- Goal setting ("I want to improve X by Y%")
- Strategy reflection ("What helps me learn best?")

**Thresholds:**
- Mastery: 95%
- Expert: 98%+ on 100+ questions

**Difficulty:** Adaptive expert mode (AI-generated challenges)

**Coverage:** Student-driven with teacher oversight

---

## 🚀 FUTURE ENHANCEMENTS

### Phase 2: Advanced Analytics

**1. Learning Velocity**
```typescript
function calculateLearningVelocity(sessions: Session[]): number {
  // Rate of improvement over time
  const sortedByDate = sessions.sort((a, b) => a.date - b.date);
  const recentAvg = average(sortedByDate.slice(-5).map(s => s.score));
  const earlyAvg = average(sortedByDate.slice(0, 5).map(s => s.score));
  return (recentAvg - earlyAvg) / sessions.length; // Improvement per session
}
```

**2. Skill Transfer Detection**
```typescript
function detectSkillTransfer(
  skill1: SkillScore,
  skill2: SkillScore
): number {
  // Correlation coefficient between two skills
  // High correlation suggests transfer (e.g., Empathy → Emotion Recognition)
  return calculatePearsonCorrelation(skill1.history, skill2.history);
}
```

**3. Optimal Practice Time**
```typescript
function recommendPracticeTime(child: ChildProfile): string {
  // Analyze when child performs best
  const performanceByHour = groupBy(child.sessions, s => new Date(s.date).getHours());
  const bestHour = Object.entries(performanceByHour)
    .sort((a, b) => average(b[1].map(s => s.score)) - average(a[1].map(s => s.score)))[0][0];
  
  return `${child.name} learns best around ${bestHour}:00. Try practicing then!`;
}
```

### Phase 3: AI-Powered Insights

**1. GPT-4 Integration**
```typescript
async function generatePersonalizedInsight(child: ChildProfile): Promise<string> {
  const prompt = `
    Child: ${child.name}, Age: ${child.age}
    Strengths: ${child.strengths.join(', ')}
    Weaknesses: ${child.weaknesses.join(', ')}
    Recent trend: ${child.recentTrend}
    
    Generate a warm, encouraging insight for the parent (2-3 sentences).
  `;
  
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
  });
  
  return response.choices[0].message.content;
}
```

**2. Predictive Modeling**
```typescript
function predictFuturePerformance(
  child: ChildProfile,
  skill: string,
  daysAhead: number
): number {
  // Use linear regression or LSTM model
  // Predict mastery level N days in the future
  const model = trainedModels.get(skill);
  return model.predict(child.history, daysAhead);
}
```

### Phase 4: Social Learning

**1. Anonymous Peer Comparison**
```typescript
function getPeerBenchmark(child: ChildProfile): string {
  const agePeers = allChildren.filter(c => c.age === child.age);
  const percentile = calculatePercentile(child.avgScore, agePeers.map(c => c.avgScore));
  
  return `${child.name} is in the ${percentile}th percentile for their age group.`;
}
```

**2. Collaborative Challenges**
```typescript
function createPairChallenge(child1: ChildProfile, child2: ChildProfile): Challenge {
  // Match children with complementary strengths
  const child1Strength = child1.strengths[0];
  const child2Strength = child2.strengths[0];
  
  return {
    type: 'collaborative',
    skill1: child1Strength,
    skill2: child2Strength,
    goal: 'Work together to solve multi-skill problems',
  };
}
```

---

## ✅ IMPLEMENTATION CHECKLIST

### For Developers

- [x] Implement getSkillAnalysis() in usePlayerProfile
- [ ] Implement ZPD-based difficulty adjustment
- [ ] Implement coverage balancing algorithm
- [ ] Add rule engine module
- [ ] Create SkillProfile data model
- [ ] Add mastery badge system
- [ ] Implement decay model (optional)
- [ ] Add parent alert triggers
- [ ] Create analytics dashboard components
- [ ] Add age-specific adaptations
- [ ] Write unit tests for algorithms
- [ ] Document API endpoints

### For QA Testing

- [ ] Verify skill percentages calculate correctly
- [ ] Test strength/weakness identification (70% and 50% thresholds)
- [ ] Test difficulty adjustment logic
- [ ] Verify coverage algorithm balances skills
- [ ] Test with different age groups
- [ ] Test edge cases (0 sessions, 1 session, 100 sessions)
- [ ] Verify parent dashboard displays insights correctly
- [ ] Test decay model (if implemented)
- [ ] Verify alerts trigger appropriately
- [ ] Test performance with large datasets

---

## 📞 SUPPORT & REFERENCES

**Primary References:**
1. `src/hooks/usePlayerProfile.ts` (getSkillAnalysis implementation)
2. `MASTER_DESIGN_FRAMEWORK.md` (pedagogical principles)
3. `AGE_COGNITIVE_PROFILES.md` (age-specific adaptations)
4. `REAL_LIFE_SKILLS_TAXONOMY.md` (skill definitions)
5. `REFLECTION_GATE_SPECIFICATION.md` (intervention rules)

**Further Reading:**
- Vygotsky, L. S. (1978). Mind in Society: Development of Higher Psychological Processes.
- Bloom, B. S. (1984). The 2 Sigma Problem: The Search for Methods of Group Instruction as Effective as One-to-One Tutoring.
- VanLehn, K. (2011). The Relative Effectiveness of Human Tutoring, Intelligent Tutoring Systems, and Other Tutoring Systems. Educational Psychologist, 46(4), 197-221.

---

**Version History:**
- v1.0 (Feb 4, 2026): Initial comprehensive documentation

**Next Review:** March 1, 2026 (after Phase 2 implementation)

---

**🧠 Remember: This isn't just a scoring system. It's a cognitive GPS that guides each child's unique learning journey.**
