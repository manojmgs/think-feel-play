# 🧠 Skill-Based Question System - Implementation Plan

## Master Architecture Document

**Created:** January 27, 2026  
**Status:** Implementation Ready  
**Authors:** Manoj Singh (CEO) + Technical Architect  

---

> **"Every game session tests a balanced set of sub-skills, ensuring complete developmental coverage across multiple sessions. No child misses any skill area."**

---

## 📋 TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Skill Taxonomy](#2-skill-taxonomy)
3. [Question Set Architecture](#3-question-set-architecture)
4. [Sub-Skill Coverage Tracking](#4-sub-skill-coverage-tracking)
5. [Priority-Based Question Selection](#5-priority-based-question-selection)
6. [Translation Workflow](#6-translation-workflow)
7. [Rule Engine Enhancements](#7-rule-engine-enhancements)
8. [Database Schema](#8-database-schema)
9. [Implementation Phases](#9-implementation-phases)
10. [Configuration Reference](#10-configuration-reference)

---

## 1. Executive Summary

### Problem Statement
- Questions need to cover ALL applicable sub-skills for a child's age
- No sub-skill should be missed across multiple sessions
- Teacher/Parent custom questions need highest priority
- Translation workflow needs admin notification for missing translations
- Rule Engine needs per-subskill mastery tracking

### Solution Overview
1. **Skill Taxonomy** - Centralized configuration of 2 main skills, 24 sub-skills
2. **Question Sets** - Each session tests a subset of sub-skills, coverage tracked across sessions
3. **Coverage Tracker** - Ensures ALL sub-skills are covered before any repeats
4. **Priority System** - Teacher (100) > Parent (90) > System Never-Seen (80) > System Least-Recent (50)
5. **Translation Workflow** - Original language only until admin approves translations

---

## 2. Skill Taxonomy

### 2.1 Main Skills

| ID | Main Skill | Description | Game Mode |
|----|-----------|-------------|-----------|
| `EQ` | Emotional Intelligence | Social-emotional learning | Think & Feel |
| `LOGIC` | Logical Reasoning | Critical thinking & problem-solving | Logic Detectives |

### 2.2 EQ Sub-Skills (10 total)

| Sub-Skill ID | Name | Ages Applicable | Core Competencies |
|-------------|------|-----------------|-------------------|
| `EQ_EMOTION_AWARENESS` | Emotion Awareness/Vocabulary | 3-17 | Identify emotions, facial expressions, emotion words |
| `EQ_SELF_AWARENESS` | Self-Awareness | 3-17 | Personal feelings, triggers, strengths, identity |
| `EQ_EMOTION_UNDERSTANDING` | Emotion Understanding | 3-17 | Cause-effect of emotions, predicting feelings |
| `EQ_SELF_REGULATION` | Self-Regulation | 3-17 | Calming strategies, coping, impulse control |
| `EQ_EMPATHY` | Empathy & Perspective-Taking | 3-17 | Understanding others' feelings, viewpoints |
| `EQ_SOCIAL_SKILLS` | Social Skills & Communication | 3-17 | Cooperation, sharing, "I" statements |
| `EQ_CONFLICT_RESOLUTION` | Conflict Resolution | 8-17 | Problem-solving in conflicts, repair |
| `EQ_RELATIONSHIPS` | Relationships & Boundaries | 11-17 | Healthy relationships, consent, boundaries |
| `EQ_ETHICS` | Ethics & Values | 11-17 | Moral dilemmas, social responsibility |
| `EQ_RESILIENCE` | Resilience & Mental Health | 11-17 | Stress management, seeking help, habits |

### 2.3 Logic Sub-Skills (14 total)

| Sub-Skill ID | Name | Ages Applicable | Core Competencies |
|-------------|------|-----------------|-------------------|
| `LOGIC_CLASSIFICATION` | Classification & Categorization | 3-17 | Sorting, grouping, hierarchies |
| `LOGIC_PATTERNS` | Patterns & Sequences | 3-17 | ABAB patterns, number patterns, rules |
| `LOGIC_COMPARING` | Comparing & Ordering | 3-17 | Size, quantity, ordering items |
| `LOGIC_CAUSE_EFFECT` | Cause & Effect | 3-17 | Predicting outcomes, consequences |
| `LOGIC_CONDITIONAL` | If-Then & Conditional Reasoning | 5-17 | Conditional rules, predictions |
| `LOGIC_PROBLEM_SOLVING` | Problem Solving | 3-17 | Multi-step, generate solutions |
| `LOGIC_DEDUCTIVE` | Deductive Reasoning | 8-17 | General rules → specific cases |
| `LOGIC_INDUCTIVE` | Inductive Reasoning | 8-17 | Examples → generalizations |
| `LOGIC_SYSTEMS` | Systems Thinking | 11-17 | Interconnected parts, feedback loops |
| `LOGIC_CRITICAL` | Critical Thinking & Argument | 11-17 | Fact vs opinion, bias, evidence |
| `LOGIC_HYPOTHESIS` | Hypothesis Testing & Scientific | 11-17 | Experiments, data interpretation |
| `LOGIC_STRATEGIC` | Strategic Planning | 8-17 | Planning ahead, resource estimation |
| `LOGIC_METACOGNITION` | Meta-Cognition | 14-17 | Reflecting on thinking, evaluation |
| `LOGIC_FORMAL` | Formal Logic & Fallacies | 14-17 | Premises, conclusions, fallacies |

### 2.4 Sub-Skills by Age Band

```typescript
// Ages 3-5: 6 EQ + 6 Logic = 12 sub-skills
EQ: [EMOTION_AWARENESS, SELF_AWARENESS, EMOTION_UNDERSTANDING, SELF_REGULATION, EMPATHY, SOCIAL_SKILLS]
LOGIC: [CLASSIFICATION, PATTERNS, COMPARING, CAUSE_EFFECT, PROBLEM_SOLVING, SEQUENCING]

// Ages 5-7: 7 EQ + 7 Logic = 14 sub-skills
EQ: [EMOTION_AWARENESS, SELF_AWARENESS, EMOTION_UNDERSTANDING, SELF_REGULATION, EMPATHY, SOCIAL_SKILLS, COOPERATION]
LOGIC: [CLASSIFICATION, PATTERNS, COMPARING, CAUSE_EFFECT, CONDITIONAL, PROBLEM_SOLVING, CONSERVATION]

// Ages 8-10: 7 EQ + 7 Logic = 14 sub-skills
EQ: [EMOTION_AWARENESS, SELF_AWARENESS, EMOTION_UNDERSTANDING, SELF_REGULATION, EMPATHY, SOCIAL_SKILLS, CONFLICT_RESOLUTION]
LOGIC: [CLASSIFICATION, PATTERNS, DEDUCTIVE, INDUCTIVE, PROBLEM_SOLVING, STRATEGIC, ESTIMATION]

// Ages 11-13: 7 EQ + 7 Logic = 14 sub-skills
EQ: [SELF_AWARENESS, EMOTION_UNDERSTANDING, SELF_REGULATION, EMPATHY, SOCIAL_SKILLS, CONFLICT_RESOLUTION, DIGITAL_AWARENESS]
LOGIC: [SYSTEMS, CRITICAL, HYPOTHESIS, STRATEGIC, PROPORTIONAL, ARGUMENT, STRUCTURED_REASONING]

// Ages 14-17: 7 EQ + 7 Logic = 14 sub-skills
EQ: [SELF_AWARENESS, SELF_REGULATION, RELATIONSHIPS, ETHICS, RESILIENCE, DIGITAL_CITIZENSHIP, LEADERSHIP]
LOGIC: [FORMAL, CRITICAL, PROBLEM_SOLVING, SCIENTIFIC, DECISION_MAKING, METACOGNITION, THEORETICAL]
```

---

## 3. Question Set Architecture

### 3.1 Question Set Types

| Set Type | Description | When Used |
|----------|-------------|-----------|
| `full` | Tests ALL applicable sub-skills for age | Weekly assessment |
| `partial` | Tests 3-5 focused sub-skills | Daily practice |
| `remedial` | Focuses on weak sub-skills only | Adaptive learning |
| `teacher-assigned` | Custom set by teacher | Homework/Assignment |

### 3.2 Set Size by Age

| Age Band | Full Set Size | Partial Set Size | Session Duration |
|----------|--------------|------------------|------------------|
| 3-5 | 6-8 questions | 3-4 questions | 10-15 min |
| 5-7 | 8-10 questions | 4-5 questions | 15-20 min |
| 8-10 | 10-12 questions | 5-6 questions | 20-25 min |
| 11-13 | 12-14 questions | 6-7 questions | 25-30 min |
| 14-17 | 14-16 questions | 7-8 questions | 30-40 min |

### 3.3 Question Set Schema

```typescript
interface QuestionSet {
  id: string;                          // Unique set ID
  mainSkill: 'EQ' | 'LOGIC';           // Main skill focus
  ageGroup: AgeGroupValue;             // Target age band
  difficulty: DifficultyLevelValue;    // easy/medium/hard/expert
  setType: 'full' | 'partial' | 'remedial' | 'teacher-assigned';
  
  // Coverage
  targetSubSkills: SubSkillId[];       // Sub-skills to test
  questions: QuestionReference[];       // Ordered question list
  coverageMap: Record<SubSkillId, string>; // subSkill → questionId
  
  // Configuration (teacher/parent can customize)
  config: {
    minCoveragePercent: number;        // Default 80%
    allowPartialCompletion: boolean;   // Ages 3-7: true
    estimatedMinutes: number;
    shuffleQuestions: boolean;         // Default true
  };
  
  // Metadata
  createdBy: 'system' | 'teacher' | 'parent';
  creatorId?: string;
  createdAt: number;
}

interface QuestionReference {
  questionId: string;
  subSkill: SubSkillId;
  source: 'system' | 'teacher' | 'parent';
  priority: number;                    // 100 for teacher, 90 parent, 80 system
}
```

### 3.4 Question Types by Age

| Age Band | Allowed Question Types |
|----------|----------------------|
| 3-5 | `image-choice`, `drag-drop`, `yes-no`, `emotion-face` |
| 5-7 | `scenario-choice`, `sequence-ordering`, `pattern-completion`, `what-next` |
| 8-10 | `multi-step`, `open-response`, `strategy-game`, `what-would-you-do` |
| 11-13 | `case-study`, `debate`, `system-diagram`, `evidence-evaluation` |
| 14-17 | `ethical-dilemma`, `multi-variable`, `source-evaluation`, `argument-construction` |

---

## 4. Sub-Skill Coverage Tracking

### 4.1 Coverage Tracker Design

The system ensures a child tests ALL applicable sub-skills before any repeat:

```
Session 1: Tests sub-skills [A, B, C, D]     → Coverage: 4/12
Session 2: Tests sub-skills [E, F, G, H]     → Coverage: 8/12
Session 3: Tests sub-skills [I, J, K, L]     → Coverage: 12/12 ✓ CYCLE COMPLETE
Session 4: New cycle starts, prioritizes weak sub-skills from previous cycle
```

### 4.2 Coverage Service Interface

```typescript
interface SubSkillCoverageService {
  // Get current coverage status
  getCoverageStatus(childId: string, mainSkill: MainSkillId): {
    covered: SubSkillId[];        // Already tested this cycle
    pending: SubSkillId[];        // Not yet tested
    cycleNumber: number;          // Current cycle (1, 2, 3...)
    cycleStartedAt: number;
    percentComplete: number;      // 0-100
  };
  
  // Get next sub-skills to prioritize
  getNextSubSkillsToTest(
    childId: string, 
    mainSkill: MainSkillId, 
    count: number
  ): SubSkillId[];
  
  // Mark sub-skill as tested
  markSubSkillTested(
    childId: string,
    subSkill: SubSkillId,
    questionId: string,
    result: { score: number; attempts: number; timeSpent: number }
  ): void;
  
  // Check and reset cycle if complete
  checkCycleCompletion(childId: string, mainSkill: MainSkillId): {
    isComplete: boolean;
    cycleReport?: CycleReport;     // Summary if complete
  };
  
  // Get weak sub-skills from previous cycle
  getWeakSubSkills(childId: string, mainSkill: MainSkillId, threshold?: number): SubSkillId[];
}
```

### 4.3 Cycle Completion Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    CYCLE COMPLETION                         │
├─────────────────────────────────────────────────────────────┤
│ 1. All sub-skills tested for main skill                     │
│ 2. Generate cycle report:                                   │
│    - Mastery breakdown (≥80% = mastered)                    │
│    - Weak sub-skills (< 60%)                                │
│    - Average score per sub-skill                            │
│ 3. Show celebration: "🎉 All skills explored!"              │
│ 4. Send report to parent dashboard                          │
│ 5. Reset cycle:                                             │
│    - cycleNumber++                                          │
│    - Clear covered list                                     │
│    - Prioritize weak sub-skills for next cycle              │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Priority-Based Question Selection

### 5.1 Priority Weights

| Source | Priority Score | Description |
|--------|---------------|-------------|
| Teacher-Assigned | 100 | Active assignment for this student |
| Parent-Created | 90 | Parent's custom questions for their child |
| System Never-Seen | 80 | System questions child hasn't seen |
| System Least-Recent | 50 | System questions seen but not recently |

### 5.2 Question Selection Algorithm

```typescript
function buildQuestionSet(
  childId: string,
  childAge: number,
  mainSkill: MainSkillId,
  difficulty: DifficultyLevel,
  setType: 'full' | 'partial',
  teacherId?: string,
  parentId?: string
): QuestionSet {
  
  // Step 1: Get pending sub-skills from coverage tracker
  const coverage = coverageService.getCoverageStatus(childId, mainSkill);
  const targetSubSkills = coverage.pending.slice(0, getSetSize(childAge, setType));
  
  // Step 2: For each sub-skill, find best question
  const questions: QuestionReference[] = [];
  
  for (const subSkill of targetSubSkills) {
    const question = selectBestQuestion(
      childId, childAge, subSkill, difficulty,
      { teacherId, parentId }
    );
    
    if (question) {
      questions.push({
        questionId: question.id,
        subSkill,
        source: question.source,
        priority: question.priority
      });
    } else {
      // Log gap - no question for this sub-skill
      contentGapService.reportMissingQuestion(subSkill, childAge, difficulty);
    }
  }
  
  // Step 3: Validate coverage
  const actualCoverage = questions.length / targetSubSkills.length;
  if (actualCoverage < 0.8) {
    notifyTeacher(teacherId, `Only ${questions.length}/${targetSubSkills.length} sub-skills covered`);
  }
  
  return {
    id: generateSetId(),
    mainSkill,
    ageGroup: getAgeGroup(childAge),
    difficulty,
    setType,
    targetSubSkills,
    questions,
    coverageMap: buildCoverageMap(questions),
    config: getDefaultConfig(childAge, setType),
    createdBy: 'system',
    createdAt: Date.now()
  };
}

function selectBestQuestion(
  childId: string,
  childAge: number,
  subSkill: SubSkillId,
  difficulty: DifficultyLevel,
  context: { teacherId?: string; parentId?: string }
): QuestionWithPriority | null {
  
  const ageGroup = getAgeGroup(childAge);
  const candidates: QuestionWithPriority[] = [];
  
  // 1. Teacher-assigned questions (priority 100)
  if (context.teacherId) {
    const teacherQuestions = getTeacherQuestions(context.teacherId, subSkill, ageGroup, difficulty);
    const activeAssignments = getActiveAssignments(context.teacherId, childId);
    
    teacherQuestions.forEach(q => {
      if (isAssignedToStudent(q.id, activeAssignments)) {
        candidates.push({ ...q, priority: 100, source: 'teacher' });
      }
    });
  }
  
  // 2. Parent-created questions (priority 90)
  if (context.parentId) {
    const parentQuestions = getParentQuestions(context.parentId, subSkill, ageGroup, difficulty);
    parentQuestions.forEach(q => {
      candidates.push({ ...q, priority: 90, source: 'parent' });
    });
  }
  
  // 3. System questions never seen (priority 80)
  const history = questionHistoryService.getHistory(childId);
  const seenIds = new Set(history.attempts.map(a => a.questionId));
  
  const systemQuestions = getSystemQuestions(subSkill, ageGroup, difficulty);
  systemQuestions.forEach(q => {
    if (!seenIds.has(q.id)) {
      candidates.push({ ...q, priority: 80, source: 'system' });
    }
  });
  
  // 4. System questions least recent (priority 50)
  systemQuestions.forEach(q => {
    if (seenIds.has(q.id) && !isRecentlySeen(childId, q.id, childAge)) {
      candidates.push({ ...q, priority: 50, source: 'system' });
    }
  });
  
  // Sort by priority (highest first) and return top
  candidates.sort((a, b) => b.priority - a.priority);
  return candidates[0] || null;
}
```

### 5.3 Configurable Priority (Teacher/Parent)

Teachers and parents can customize priority weights:

```typescript
interface QuestionPriorityConfig {
  // Weights (0.0 to 1.0)
  teacherAssignmentWeight: number;    // Default: 1.0
  parentQuestionWeight: number;       // Default: 0.9
  neverSeenWeight: number;            // Default: 0.8
  leastRecentWeight: number;          // Default: 0.5
  
  // Minimum gap before repeat
  minGapBeforeRepeat: number;         // Default: age-based (5/10/20)
  
  // Allow lower priority if no high-priority available
  allowFallback: boolean;             // Default: true
}

// Teacher can configure per class/student
interface TeacherQuestionSettings {
  teacherId: string;
  studentId?: string;                 // null = applies to all students
  classId?: string;                   // null = applies to all classes
  
  priorityConfig: Partial<QuestionPriorityConfig>;
  
  // Which sub-skills to emphasize
  focusSubSkills?: SubSkillId[];
  
  // Custom set size override
  customSetSize?: number;
}

// Parent can configure per child profile
interface ParentQuestionSettings {
  parentId: string;
  profileId: string;                  // Child profile ID
  
  priorityConfig: Partial<QuestionPriorityConfig>;
  
  // Sub-skills to prioritize for this child
  focusSubSkills?: SubSkillId[];
  
  // Session preferences
  preferredSetType: 'full' | 'partial';
  maxQuestionsPerSession: number;
}
```

---

## 6. Translation Workflow

### 6.1 Translation Status Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   ORIGINAL   │ ──► │   PENDING    │ ──► │   REVIEWED   │ ──► │   APPROVED   │
│   (default)  │     │   (queued)   │     │   (by admin) │     │   (live)     │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
       │                    ▲
       │                    │
       │   Teacher/Parent   │
       │   requests or      │
       │   provides draft   │
       └────────────────────┘
```

### 6.2 Translation Rules

| Rule | Description |
|------|-------------|
| **Original Only Default** | Custom questions only show in creator's language until translated |
| **Teacher/Parent Can Provide** | Creator can add translations for any supported language |
| **Admin Notification** | When translation requested but not provided, admin notified |
| **No AI Auto-Translate** | Accuracy matters - human review required |
| **Language Tag Display** | Questions show `[EN]` tag when playing in different language |

### 6.3 Translation Service

```typescript
interface TranslationRequestService {
  // Create translation request
  requestTranslation(
    questionId: string,
    targetLanguage: SupportedLanguage,
    requesterId: string,
    requesterType: 'teacher' | 'parent' | 'system'
  ): TranslationRequest;
  
  // Submit translation (by creator or admin)
  submitTranslation(
    questionId: string,
    language: SupportedLanguage,
    translatedData: Partial<QuestionTranslation>,
    translatorId: string
  ): void;
  
  // Get pending requests (for admin)
  getPendingRequests(filters?: {
    language?: SupportedLanguage;
    ageGroup?: AgeGroupValue;
    priority?: 'high' | 'medium' | 'low';
  }): TranslationRequest[];
  
  // Check if question available in language
  isAvailableInLanguage(questionId: string, language: SupportedLanguage): boolean;
  
  // Get question in best available language
  getQuestionInLanguage(
    questionId: string,
    preferredLanguage: SupportedLanguage
  ): { question: Question; actualLanguage: SupportedLanguage; isOriginal: boolean };
}

interface TranslationRequest {
  id: string;
  questionId: string;
  targetLanguage: SupportedLanguage;
  status: 'pending' | 'in-progress' | 'completed' | 'rejected';
  
  requestedBy: string;
  requestedAt: number;
  
  // Priority based on student demand
  priority: 'high' | 'medium' | 'low';
  studentCount: number;           // How many students need this
  
  translatedBy?: string;
  translatedAt?: number;
  reviewedBy?: string;
  reviewedAt?: number;
}
```

### 6.4 Question Language Handling

```typescript
// When student plays in Spanish but question only exists in English:
function getQuestionForStudent(
  questionId: string,
  studentLanguage: SupportedLanguage
): QuestionWithLanguage {
  
  const availability = translationService.isAvailableInLanguage(questionId, studentLanguage);
  
  if (availability) {
    return {
      ...getLocalizedQuestion(questionId, studentLanguage),
      languageTag: null,
      isOriginal: studentLanguage === question.originalLanguage
    };
  } else {
    // Fall back to original language
    const original = getQuestion(questionId);
    
    // Auto-queue translation request if custom question
    if (original.source !== 'system') {
      translationService.requestTranslation(
        questionId,
        studentLanguage,
        'system',
        'system'
      );
    }
    
    return {
      ...original,
      languageTag: original.originalLanguage.toUpperCase(), // Show [EN]
      isOriginal: true
    };
  }
}
```

---

## 7. Rule Engine Enhancements

### 7.1 Sub-Skill Metrics

```typescript
interface SubSkillMetricScore {
  subSkillId: SubSkillId;
  score: number;                    // 0-100
  trend: 'improving' | 'stable' | 'declining';
  mastery: 'not-started' | 'developing' | 'proficient' | 'mastered';
  
  // Tracking
  totalAttempts: number;
  correctAttempts: number;
  avgTimeSeconds: number;
  lastTestedAt: number;
  
  // For adaptive learning
  difficultyReached: DifficultyLevel;
  consecutiveSuccesses: number;
  needsAttention: boolean;          // True if < 60%
}

// Extended ChildMetrics
interface ChildMetrics {
  // ...existing fields...
  
  // NEW: Sub-skill breakdown
  subSkillScores: {
    EQ: Record<EQSubSkillId, SubSkillMetricScore>;
    LOGIC: Record<LogicSubSkillId, SubSkillMetricScore>;
  };
  
  // NEW: Coverage tracking
  coverageStatus: {
    EQ: { covered: number; total: number; currentCycle: number };
    LOGIC: { covered: number; total: number; currentCycle: number };
  };
  
  // NEW: Weak areas needing focus
  weakSubSkills: SubSkillId[];
  recommendedFocus: SubSkillId[];
}
```

### 7.2 Rule Engine Methods

```typescript
class RuleEngine {
  // ...existing methods...
  
  /**
   * Evaluate performance on a specific sub-skill
   */
  evaluateSubSkillPerformance(
    childId: string,
    subSkill: SubSkillId,
    results: GameResult[]
  ): SubSkillMetricScore;
  
  /**
   * Get complete sub-skill mastery map
   */
  getSubSkillMasteryMap(childId: string): {
    EQ: Record<EQSubSkillId, SubSkillMetricScore>;
    LOGIC: Record<LogicSubSkillId, SubSkillMetricScore>;
  };
  
  /**
   * Identify sub-skills needing attention (< threshold)
   */
  identifyWeakSubSkills(
    childId: string,
    threshold?: number   // Default 70
  ): SubSkillId[];
  
  /**
   * Get adaptive recommendation for next focus
   */
  recommendNextFocus(
    childId: string,
    mainSkill?: MainSkillId
  ): {
    subSkills: SubSkillId[];
    reason: string;
    suggestedDifficulty: DifficultyLevel;
  };
  
  /**
   * Evaluate question set performance
   */
  evaluateQuestionSetPerformance(
    childId: string,
    set: QuestionSet,
    results: QuestionResult[]
  ): {
    overallScore: number;
    subSkillBreakdown: Record<SubSkillId, number>;
    masteredSubSkills: SubSkillId[];
    needsWorkSubSkills: SubSkillId[];
    recommendations: string[];
  };
}
```

### 7.3 Mastery Thresholds

| Score Range | Mastery Level | Description |
|-------------|---------------|-------------|
| 0-39% | Not Started | Needs introduction/scaffolding |
| 40-59% | Developing | Active learning, provide hints |
| 60-79% | Proficient | Good progress, continue practice |
| 80-100% | Mastered | Ready for harder difficulty |

---

## 8. Database Schema

### 8.1 New MariaDB Tables

```sql
-- Sub-skill coverage tracking
CREATE TABLE sub_skill_coverage (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  main_skill ENUM('EQ', 'LOGIC') NOT NULL,
  sub_skill VARCHAR(50) NOT NULL,
  cycle_number INT NOT NULL DEFAULT 1,
  
  -- Performance tracking
  times_tested INT DEFAULT 0,
  total_score INT DEFAULT 0,
  avg_score DECIMAL(5,2) DEFAULT 0,
  last_tested_at TIMESTAMP NULL,
  
  -- Mastery
  mastery_level ENUM('not-started', 'developing', 'proficient', 'mastered') DEFAULT 'not-started',
  difficulty_reached ENUM('easy', 'medium', 'hard', 'expert') DEFAULT 'easy',
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY unique_profile_skill (profile_id, main_skill, sub_skill, cycle_number),
  INDEX idx_profile_main (profile_id, main_skill),
  INDEX idx_weak_skills (profile_id, mastery_level, avg_score)
);

-- Translation requests
CREATE TABLE translation_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question_id VARCHAR(100) NOT NULL,
  question_source ENUM('system', 'teacher', 'parent') NOT NULL,
  target_language VARCHAR(5) NOT NULL,
  status ENUM('pending', 'in-progress', 'completed', 'rejected') DEFAULT 'pending',
  priority ENUM('high', 'medium', 'low') DEFAULT 'medium',
  
  -- Request info
  requested_by INT NULL,
  requested_by_type ENUM('teacher', 'parent', 'system') NOT NULL,
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  student_count INT DEFAULT 1,
  
  -- Translation info
  translated_by INT NULL,
  translated_at TIMESTAMP NULL,
  reviewed_by INT NULL,
  reviewed_at TIMESTAMP NULL,
  
  -- Notification tracking
  admin_notified_at TIMESTAMP NULL,
  
  FOREIGN KEY (requested_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (translated_by) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE KEY unique_question_lang (question_id, target_language),
  INDEX idx_pending (status, priority, requested_at)
);

-- Question sets (for tracking completed sets)
CREATE TABLE question_sets_played (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  set_id VARCHAR(100) NOT NULL,
  main_skill ENUM('EQ', 'LOGIC') NOT NULL,
  set_type ENUM('full', 'partial', 'remedial', 'teacher-assigned') NOT NULL,
  difficulty ENUM('easy', 'medium', 'hard', 'expert') NOT NULL,
  
  -- Progress
  total_questions INT NOT NULL,
  completed_questions INT DEFAULT 0,
  is_completed BOOLEAN DEFAULT FALSE,
  
  -- Results
  total_score INT DEFAULT 0,
  sub_skills_tested JSON,           -- Array of sub-skill IDs
  sub_skill_scores JSON,            -- { subSkillId: score }
  
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_skill (profile_id, main_skill),
  INDEX idx_incomplete (profile_id, is_completed)
);

-- Question priority settings
CREATE TABLE question_priority_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  owner_type ENUM('teacher', 'parent') NOT NULL,
  applies_to_profile_id INT NULL,    -- NULL = all profiles/students
  applies_to_class_id VARCHAR(100) NULL,
  
  -- Priority weights
  teacher_weight DECIMAL(3,2) DEFAULT 1.00,
  parent_weight DECIMAL(3,2) DEFAULT 0.90,
  never_seen_weight DECIMAL(3,2) DEFAULT 0.80,
  least_recent_weight DECIMAL(3,2) DEFAULT 0.50,
  
  -- Custom settings
  min_gap_before_repeat INT NULL,    -- NULL = use age default
  focus_sub_skills JSON,             -- Array of sub-skill IDs to prioritize
  preferred_set_type ENUM('full', 'partial') DEFAULT 'partial',
  max_questions_per_session INT NULL,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (applies_to_profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);
```

### 8.2 Updated CustomQuestion Schema

```sql
-- Add translation fields to custom_questions
ALTER TABLE custom_questions ADD COLUMN (
  -- Sub-skill tagging
  main_skill ENUM('EQ', 'LOGIC') NOT NULL AFTER skill_focus,
  sub_skill VARCHAR(50) NOT NULL AFTER main_skill,
  competencies JSON AFTER sub_skill,
  question_type VARCHAR(50) NOT NULL AFTER competencies,
  
  -- Translation
  original_language VARCHAR(5) NOT NULL DEFAULT 'en',
  available_languages JSON DEFAULT '["en"]',
  translation_status ENUM('original-only', 'pending-review', 'approved') DEFAULT 'original-only',
  
  -- Index for efficient queries
  INDEX idx_sub_skill (main_skill, sub_skill, age_group, difficulty),
  INDEX idx_translation (translation_status, original_language)
);
```

---

## 9. Implementation Phases

### Phase 1: Skill Taxonomy & Configuration (Week 1)

**Priority:** HIGH  
**Dependencies:** None  
**Status:** ✅ COMPLETE

**Files Created:**
- [x] `src/config/skillsConfig.ts` - Complete skill taxonomy (24 sub-skills, age mappings)
- [x] `src/types/skills.ts` - TypeScript types for skills, metrics, coverage
- [x] `src/types/questionSet.ts` - Question set interfaces

**Files Updated:**
- [x] `src/config/questionConfig.ts` - Already had skill-related constants
- [x] `src/types/consequence.ts` - Added mainSkill, subSkill, questionType, competencies
- [x] `src/types/scenarioQuestions.ts` - Added skill fields

**Validation:**
- [x] All 24 sub-skills defined with age mappings
- [x] TypeScript types compile without errors
- [x] `npm run build` succeeds

---

### Phase 2: Sub-Skill Coverage Tracking (Week 1-2)

**Priority:** HIGH  
**Dependencies:** Phase 1  
**Status:** ✅ COMPLETE

**Files Created:**
- [x] `src/services/SubSkillCoverageService.ts` - Coverage tracking with cycle management
- [x] `src/types/questionSet.ts` - Question set interfaces (in Phase 1)
- [x] `backend/src/models/SubSkillCoverage.ts` - MariaDB model

**Files Updated:**
- [x] `backend/src/models/index.ts` - Added new model with associations

**Validation:**
- [x] Coverage tracks across sessions (localStorage + API ready)
- [x] Cycle resets when all sub-skills covered
- [x] Weak sub-skills prioritized in next cycle

---

### Phase 3: Question Set Builder (Week 2)

**Priority:** HIGH  
**Dependencies:** Phase 1, Phase 2  
**Status:** ✅ COMPLETE

**Files Created:**
- [x] `src/services/QuestionSetBuilder.ts` - Set construction with priority-based selection
- [ ] `src/services/ContentGapService.ts` - Missing question tracking (TODO: future)

**Files Updated:**
- [x] Integration with `src/services/QuestionPriorityService.ts` (uses existing)
- [ ] `src/components/game/hooks/useGameSetup.ts` - Use new builder (TODO: integrate)

**Validation:**
- [x] Sets contain one question per target sub-skill
- [x] Teacher questions prioritized (100 > 90 > 80)
- [x] Missing sub-skills logged for admin

---

### Phase 4: Translation Workflow (Week 2-3)

**Priority:** MEDIUM  
**Dependencies:** Phase 1  
**Status:** ✅ COMPLETE

**Files Created:**
- [x] `src/services/TranslationRequestService.ts` - Translation queue and workflow
- [x] `backend/src/models/TranslationRequest.ts` - MariaDB model
- [x] `backend/src/models/QuestionPrioritySettings.ts` - MariaDB model for teacher/parent config
- [ ] `backend/src/routes/translations.ts` - API endpoints (TODO: create)

**Files Updated:**
- [x] `backend/src/models/index.ts` - Added new models with associations
- [ ] `backend/src/models/CustomQuestion.ts` - Add translation fields (TODO: migrate)
- [ ] `src/components/dashboard/admin/` - Translation queue UI (future)

**Validation:**
- [x] Custom questions show in original language only by default
- [x] Translation requests queued with priority system
- [x] Admin notification system ready (getRequestsNeedingAttention)

---

### Phase 5: Rule Engine Enhancements (Week 3)

**Priority:** MEDIUM  
**Dependencies:** Phase 2, Phase 3

**Files to Update:**
- [ ] `src/rules/RuleEngine.ts` - Add sub-skill evaluation
- [ ] `src/services/ruleEngine/types.ts` - Add SubSkillMetricScore
- [ ] `src/services/ruleEngine/ScoreAggregator.ts` - Sub-skill aggregation

**Validation:**
- [ ] Per-subskill mastery calculated correctly
- [ ] Weak sub-skills identified (< 70%)
- [ ] Recommendations based on sub-skill performance

---

### Phase 6: Teacher/Parent Configuration UI (Week 3-4)

**Priority:** MEDIUM  
**Dependencies:** Phase 3, Phase 4

**Files to Create:**
- [ ] `backend/src/models/QuestionPrioritySettings.ts` - Settings model
- [ ] `src/components/dashboard/settings/QuestionPrioritySettings.tsx` - UI

**Files to Update:**
- [ ] `src/components/dashboard/teacher/TeacherQuestionManager.tsx` - Add settings
- [ ] `src/components/dashboard/parent/ParentQuestionManager.tsx` - Add settings

**Validation:**
- [ ] Teacher can configure priority weights
- [ ] Parent can set focus sub-skills per child
- [ ] Settings persist and apply to question selection

---

### Phase 7: Testing & Validation (Week 4)

**Priority:** HIGH  
**Dependencies:** All phases

**Test Cases:**
- [ ] E2E: Child plays full EQ cycle, all sub-skills tested
- [ ] E2E: Teacher creates question, appears with priority 100
- [ ] E2E: Translation request created when language mismatch
- [ ] E2E: Weak sub-skills prioritized in next cycle
- [ ] E2E: Parent configures settings, applied correctly

**Documentation:**
- [ ] Update MASTER_DESIGN_FRAMEWORK.md
- [ ] Create SKILL_SYSTEM_USAGE_GUIDE.md
- [ ] API documentation for new endpoints

---

## 10. Configuration Reference

### 10.1 Environment Variables

```env
# Sub-skill coverage
COVERAGE_MIN_PERCENT=80
COVERAGE_CYCLE_RESET_DELAY_HOURS=24

# Translation
TRANSLATION_AUTO_QUEUE=true
TRANSLATION_ADMIN_NOTIFY_AFTER_HOURS=48

# Priority weights (can be overridden by teacher/parent)
PRIORITY_TEACHER_DEFAULT=1.0
PRIORITY_PARENT_DEFAULT=0.9
PRIORITY_NEVER_SEEN_DEFAULT=0.8
PRIORITY_LEAST_RECENT_DEFAULT=0.5
```

### 10.2 Feature Flags

```typescript
const FEATURE_FLAGS = {
  // Enable sub-skill tracking (can disable for performance)
  ENABLE_SUBSKILL_TRACKING: true,
  
  // Enable translation workflow
  ENABLE_TRANSLATION_REQUESTS: true,
  
  // Enable configurable priorities
  ENABLE_PRIORITY_CONFIG: true,
  
  // Show cycle completion celebration
  SHOW_CYCLE_CELEBRATION: true,
  
  // Log content gaps
  LOG_CONTENT_GAPS: true,
};
```

---

## Appendix A: Sub-Skill ID Reference

```typescript
// EQ Sub-Skills
type EQSubSkillId = 
  | 'EQ_EMOTION_AWARENESS'
  | 'EQ_SELF_AWARENESS'
  | 'EQ_EMOTION_UNDERSTANDING'
  | 'EQ_SELF_REGULATION'
  | 'EQ_EMPATHY'
  | 'EQ_SOCIAL_SKILLS'
  | 'EQ_CONFLICT_RESOLUTION'
  | 'EQ_RELATIONSHIPS'
  | 'EQ_ETHICS'
  | 'EQ_RESILIENCE';

// Logic Sub-Skills
type LogicSubSkillId =
  | 'LOGIC_CLASSIFICATION'
  | 'LOGIC_PATTERNS'
  | 'LOGIC_COMPARING'
  | 'LOGIC_CAUSE_EFFECT'
  | 'LOGIC_CONDITIONAL'
  | 'LOGIC_PROBLEM_SOLVING'
  | 'LOGIC_DEDUCTIVE'
  | 'LOGIC_INDUCTIVE'
  | 'LOGIC_SYSTEMS'
  | 'LOGIC_CRITICAL'
  | 'LOGIC_HYPOTHESIS'
  | 'LOGIC_STRATEGIC'
  | 'LOGIC_METACOGNITION'
  | 'LOGIC_FORMAL';

type SubSkillId = EQSubSkillId | LogicSubSkillId;
```

---

## Appendix B: API Endpoints

```
# Sub-Skill Coverage
GET  /api/v1/coverage/:profileId/:mainSkill     - Get coverage status
POST /api/v1/coverage/:profileId/mark-tested    - Mark sub-skill tested
POST /api/v1/coverage/:profileId/reset-cycle    - Force cycle reset

# Translation Requests
GET  /api/v1/translations/pending               - Get pending requests (admin)
POST /api/v1/translations/request               - Request translation
POST /api/v1/translations/:requestId/submit     - Submit translation
POST /api/v1/translations/:requestId/approve    - Approve translation (admin)

# Question Priority Settings
GET  /api/v1/settings/question-priority/:ownerId
POST /api/v1/settings/question-priority
PUT  /api/v1/settings/question-priority/:settingId

# Question Sets
POST /api/v1/question-sets/build               - Build new set
GET  /api/v1/question-sets/:setId              - Get set details
POST /api/v1/question-sets/:setId/complete     - Mark set completed
```

---

**Document Version:** 1.0  
**Last Updated:** January 27, 2026  
**Next Review:** After Phase 4 completion
