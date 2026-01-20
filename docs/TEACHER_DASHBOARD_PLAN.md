# Teacher/Institution Dashboard — Complete Plan

**Version:** 1.1  
**Created:** January 19, 2026  
**Updated:** January 19, 2026  
**Status:** Implementation In Progress

---

## Table of Contents

1. [Overview](#overview)
2. [Core Features](#core-features)
3. [Assignment & Competition System](#assignment--competition-system)
4. [Rule Engine Requirements](#rule-engine-requirements)
5. [Video/Audio Analysis Pipeline](#videoaudio-analysis-pipeline)
6. [AI Integration & Credit System](#ai-integration--credit-system)
7. [Data Privacy & Consent](#data-privacy--consent)
8. [Technical Decisions](#technical-decisions)
9. [Implementation Checklist](#implementation-checklist)

---

## Overview

### Purpose
Build a comprehensive Teacher/Institution Dashboard that allows educators to:
- Monitor student progress across cognitive, EQ, and behavioral dimensions
- Assign games and tasks as homework or classwork
- **Create competitions (EQ, Logic, within-game or cross-game)**
- Collect and analyze student performance data
- Create content using AI assistance
- Evaluate student video/audio submissions

### User Limits
- **Free Tier:** Up to 100 students per teacher
- **Paid Tier:** Unlimited students (upgrade required after 100)

### Data Separation Model
1. **Home Data:** Child playing independently from parent login
2. **Classroom Data:** Child playing assigned tasks or competitions
3. **Combined View:** Aggregated view when parent consents to share data

---

## Core Features

### 2.1 Student Management
- Add/remove students (up to 100 free)
- Group students by class/section
- Search and filter functionality
- Bulk operations support

### 2.2 Assignment System (Enhanced)

#### Assignment Metadata (NEW)
```typescript
interface AssignmentMetadata {
  learningIntent?: {
    primarySkill: 'logicalReasoning' | 'empathy' | 'focus' | 'creativity';
    secondarySkills: string[];
    bloomLevel: 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create';
    expectedOutcome: string;
  };
}
```

**Visibility Rules:**
- **Teachers:** Full metadata visible
- **Parents:** Plain-language summary
- **Kids:** Hidden (they just see the game/task)

### 2.3 Progress Analytics
- Individual student performance metrics
- Class-wide analytics (average, distribution)
- Skill-based progress tracking
- Time-based activity reports

### 2.4 Content Presenter (Kid Dashboard Space)
- Push poems, stories, or tasks to students
- Students see content in a "presenter" view
- Record video/audio responses
- Submit for teacher evaluation

### 2.5 Export & Reporting
- Export reports as PDF (using jsPDF)
- Export raw data as CSV/JSON
- Share reports with parents (with consent)

---

## Assignment & Competition System (NEW)

### Purpose
Allow teachers to create healthy, age-safe competitions that motivate without stress or ranking pressure.

### 3.1 Competition Types

| Type | Description |
|------|-------------|
| **EQ Competition** | Scenario-based empathy, emotion recognition, reflection |
| **Logic Competition** | Puzzle-solving, reasoning games |
| **Within-Game** | Best path, least energy, best strategy in a single game |
| **Cross-Game** | Aggregate performance across multiple games |
| **Team-Based** | Group or house/team competitions |

### 3.2 Competition Rules Model

```typescript
interface Competition {
  id: string;
  title: string;
  description?: string;
  type: 'EQ' | 'Logic' | 'Mixed';
  
  scope: 'class' | 'grade' | 'school';
  format: 'individual' | 'team';
  
  gamesIncluded: string[];  // Game IDs that count toward competition
  
  scoringLogic: {
    primaryMetric: MetricType;
    secondaryMetrics?: MetricType[];
    normalization: 'age-adjusted' | 'raw';
    weightings?: Record<string, number>;
  };
  
  duration: {
    startDate: Date;
    endDate: Date;
  };
  
  visibilityRules: {
    showRankToStudents: boolean;  // default false under age 10
    showScoreOnly: boolean;
    anonymousComparison: boolean;
  };
  
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  createdBy: string;  // Teacher ID
  createdAt: Date;
  
  participants?: {
    studentIds?: string[];
    teamIds?: string[];
    groupNames?: string[];
  };
  
  results?: CompetitionResult[];
}

interface CompetitionResult {
  participantId: string;
  participantType: 'student' | 'team';
  score: number;
  rank?: number;
  badge?: 'gold' | 'silver' | 'bronze' | 'participant';
  metricsBreakdown: Record<string, number>;
  gamesPlayed: number;
  completedAt?: Date;
}
```

### 3.3 Child-Safe Competition UX Rules

| Age Group | UX Treatment |
|-----------|--------------|
| **Ages 5–9** | No ranks displayed, progress bars only, "Team success" framing |
| **Ages 10–13** | Tiered badges (Gold/Silver/Bronze), anonymous peer comparison |
| **Ages 14–17** | Optional leaderboards, detailed performance breakdowns |

### 3.4 Competition Analytics (Teacher View)

- **Participation Rate:** % of students who participated
- **Skill Growth:** Improvement during competition period
- **Stress Indicators:** Drop-offs, excessive retries, session abandonment
- **Environment Comparison:** Home vs classroom performance
- **Engagement Patterns:** Time of day, session duration trends

---

## Rule Engine Requirements

### Purpose
A robust rule engine to calculate child performance across assignments, free play, and competitions, collecting data from individual games or combined gameplay sessions.

### 4.1 Performance Metrics (Enhanced)

#### Cognitive Metrics
```typescript
interface CognitiveMetrics {
  logicalReasoning: {
    score: number;           // 0-100
    trend: 'improving' | 'stable' | 'declining';
    gamesPlayed: number;
    accuracy: number;        // percentage
    avgTimePerProblem: number; // seconds
    stabilityIndex: number;  // NEW - consistency across sessions
    transferCorrelation?: number; // NEW - skill transfer to other areas
  };
  
  patternRecognition: {
    score: number;
    sequenceAccuracy: number;
    visualPatternScore: number;
    abstractPatternScore: number;
  };
  
  problemSolving: {
    score: number;
    attemptsToSolve: number; // avg attempts before correct
    hintsUsed: number;
    completionRate: number;
  };
  
  criticalThinking: {
    score: number;
    analysisDepth: number;
    evaluationAccuracy: number;
  };
}
```

#### Emotional Intelligence (EQ) Metrics
```typescript
interface EQMetrics {
  selfAwareness: {
    score: number;
    emotionRecognition: number;
    selfReflectionDepth: number;
  };
  
  empathy: {
    score: number;
    perspectiveTaking: number;
    emotionalResponsiveness: number;
    confidenceLevel: 'low' | 'medium' | 'high';  // NEW
  };
  
  socialSkills: {
    score: number;
    cooperationScore: number;
    conflictResolutionScore: number;
  };
  
  emotionalRegulation: {
    score: number;
    frustrationTolerance: number;
    adaptabilityScore: number;
  };
}
```

#### Behavioral Metrics
```typescript
interface BehavioralMetrics {
  persistence: {
    score: number;
    retryRate: number;       // how often they retry after failure
    sessionDuration: number; // avg minutes per session
  };
  
  focus: {
    score: number;
    distractionEvents: number;
    taskCompletionRate: number;
  };
  
  goodHabits: {
    weeklyStreak: number;
    habitsCompleted: string[];
    consistencyScore: number;
  };
}
```

### 4.2 Rule Engine Architecture (Enhanced)

```typescript
interface RuleEngine {
  // Calculate individual metric scores
  calculateMetricScore(
    metric: MetricType,
    gameResults: GameResult[],
    timeRange: DateRange
  ): MetricScore;
  
  // Aggregate across multiple games
  aggregateScores(
    scores: MetricScore[],
    weightings: MetricWeights
  ): AggregatedScore;
  
  // Compare home vs classroom performance
  compareEnvironments(
    homeData: PerformanceData,
    classroomData: PerformanceData
  ): ComparisonReport;
  
  // Generate insights and recommendations
  generateInsights(
    childId: string,
    metrics: AllMetrics
  ): Insight[];
  
  // Detect trends over time
  detectTrends(
    historicalData: PerformanceData[],
    windowSize: number
  ): TrendAnalysis;
  
  // NEW: Event handlers for real-time updates
  onGameCompleted?(event: GameEvent): void;
  onCompetitionCompleted?(event: CompetitionEvent): void;
}
```

### 4.3 Teacher Override & Annotation (NEW)

```typescript
interface TeacherAnnotation {
  studentId: string;
  teacherId: string;
  createdAt: Date;
  
  note: string;
  tags: string[];  // e.g., ['needs-attention', 'exceptional-progress']
  
  overrideMetric?: {
    metric: string;
    originalValue: number;
    overrideValue: number;
    reason: string;
  };
  
  visibility: 'teacher-only' | 'share-with-parent';
}
```

### 4.4 Data Collection Points

| Game Type | Metrics Collected |
|-----------|-------------------|
| Logic Puzzles | accuracy, time, attempts, hints used, stability |
| Pattern Games | sequence_accuracy, pattern_type, complexity_level |
| EQ Scenarios | choice_made, reasoning_quality, empathy_score, confidence |
| Memory Games | recall_accuracy, retention_time, capacity |
| Good Habits | completion, streak, consistency |
| Competitions | participation, rank, improvement, stress_indicators |

---

## Video/Audio Analysis Pipeline

### Student Submission Flow

```
1. Teacher pushes task (e.g., "Recite this poem")
      ↓
2. Student sees task in "Presenter Space"
      ↓
3. Student records video/audio response
      ↓
4. Submission stored (Firebase Storage)
      ↓
5. Teacher receives notification
      ↓
6. Teacher can:
   a) Manually evaluate
   b) Use AI analysis (credits required)
```

### AI Analysis Features (Credit-Based)

```typescript
interface VideoAnalysisResult {
  // Speech Analysis
  speech: {
    clarity: number;         // 0-100
    pronunciation: number;
    fluency: number;
    pace: number;
    confidence: number;
  };
  
  // Content Analysis
  content: {
    accuracy: number;        // how well they recited
    completeness: number;
    missingParts: string[];
  };
  
  // Emotional Analysis
  emotion: {
    expressiveness: number;
    engagement: number;
    dominantEmotion: string;
  };
  
  // Body Language (if video)
  bodyLanguage: {
    eyeContact: number;
    posture: number;
    gestures: number;
  };
}
```

### Storage Structure

```typescript
interface TaskSubmission {
  id: string;
  taskId: string;
  studentId: string;
  teacherId: string;
  
  // Media
  mediaType: 'video' | 'audio';
  mediaUrl: string;
  duration: number;
  
  // Metadata
  submittedAt: Timestamp;
  environment: 'home' | 'classroom';
  
  // Evaluation
  manualEvaluation?: {
    score: number;
    feedback: string;
    evaluatedAt: Timestamp;
  };
  
  aiAnalysis?: {
    result: VideoAnalysisResult;
    creditsUsed: number;
    analyzedAt: Timestamp;
  };
}
```

---

## AI Integration & Credit System

### AI Features Available

| Feature | Credit Cost | Description |
|---------|-------------|-------------|
| Question Generation | 5 credits | Generate EQ/Logic questions |
| Video Analysis | 10 credits | Analyze student video submission |
| Audio Analysis | 5 credits | Analyze audio response |
| HTML5 Game Creator | 20 credits | AI generates simple game/tutorial |
| Analytics Insights | 3 credits | AI-powered progress insights |
| Custom Report | 8 credits | AI-generated narrative report |

### AI Preview Mode (NEW)

Teachers can preview what will be analyzed before credits are deducted:

```typescript
interface AIPreview {
  feature: AIFeature;
  estimatedCredits: number;
  previewData: any;
  confirmed: boolean;
}

// UX Copy:
// "This analysis will use 10 credits. Continue?"
// [Preview] [Cancel] [Confirm & Analyze]
```

### Credit System Design

```typescript
interface CreditSystem {
  // Credit packages
  packages: [
    { credits: 100, price: 9.99, name: 'Starter' },
    { credits: 500, price: 39.99, name: 'Professional' },
    { credits: 1500, price: 99.99, name: 'Institution' }
  ];
  
  // Usage tracking
  trackUsage(
    userId: string,
    feature: AIFeature,
    creditsUsed: number
  ): void;
  
  // Balance management
  checkBalance(userId: string): number;
  deductCredits(userId: string, amount: number): boolean;
  
  // Alerts
  lowBalanceThreshold: 20;
  sendLowBalanceAlert(userId: string): void;
}
```

### AI Content Policy Compliance

Per our Data Privacy Guidelines:
- ✅ AI never stores personal child data
- ✅ All AI inputs are anonymized
- ✅ AI outputs are reviewed before showing to children
- ✅ Parents can opt-out of AI features
- ✅ Clear disclosure when AI is used

---

## Data Privacy & Consent

### Data Sharing Flow

```
Parent Login
    ↓
Consent Settings:
├── [✓] Learning Analytics (Required)
├── [_] Weekly Reports to Email (Optional)
├── [_] Share with Teacher (Optional) ← KEY FOR TEACHER VIEW
└── [_] AI Features (Optional)
```

### UI Language Updates (NEW)

For child-friendly and non-evaluative framing:
- ~~Score~~ → **Indicator**
- ~~Evaluation~~ → **Observation Summary**
- ~~Rank~~ → **Progress Level** (for young children)
- ~~Failed~~ → **Try Again**

### Teacher Data Access Rules

1. **No Consent Given:**
   - Teacher sees: "Data not shared"
   - Cannot view any child metrics

2. **Consent Given:**
   - Teacher sees: All classroom data
   - Teacher sees: Home data (if parent allows)
   - Can generate reports
   - Can assign tasks

3. **Parent Request Flow:**
   ```
   Teacher requests access → Parent notified → 
   Parent approves/denies → Access granted/denied
   ```

### Data Separation

| Data Type | Storage Location | Who Can Access |
|-----------|------------------|----------------|
| Home gameplay | Local + Firebase | Parent only |
| Classroom gameplay | Firebase | Teacher + Parent |
| Competition data | Firebase | Teacher + Parent |
| Video submissions | Firebase Storage | Teacher + Parent |
| AI analysis results | Firebase | Teacher + Parent (if AI enabled) |

### Compliance Checklist

- [x] COPPA (US) - Verifiable parental consent
- [x] GDPR (EU) - Data portability, deletion rights
- [x] UK AADC - Age-appropriate defaults
- [x] India DPDP - Parental consent under 18
- [x] UAE Law 45 - Explicit consent required

---

## Technical Decisions

### Libraries & Tools

| Purpose | Choice | Notes |
|---------|--------|-------|
| PDF Export | jsPDF | Client-side PDF generation |
| Multi-select | Native HTML5 | No external dependency |
| Date Picker | Native HTML5 | `<input type="date">` |
| Video Recording | MediaRecorder API | Browser native |
| Storage | Firebase Storage | For video/audio files |

### Architecture (Event-Ready)

```
┌─────────────────────────────────────────────────────────────┐
│                    Teacher Dashboard                         │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Students │  │  Assign  │  │Compete   │  │Analytics │    │
│  │   Tab    │  │   Tab    │  │   Tab    │  │   Tab    │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
│       │             │             │             │           │
│       v             v             v             v           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    Rule Engine                       │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐    │   │
│  │  │ Cognitive  │  │    EQ      │  │ Behavioral │    │   │
│  │  │  Metrics   │  │  Metrics   │  │  Metrics   │    │   │
│  │  └────────────┘  └────────────┘  └────────────┘    │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│                           v                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Firebase (Firestore + Storage)          │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘

Event Flow:
Game Event → Rule Engine → Metrics Store
Competition Event → Rule Engine → Competition Analytics
```

Supports:
- Real-time classroom dashboards
- Future live competition views
- Event-driven updates

---

## Implementation Checklist

### Phase 1: Rule Engine Core ✅ COMPLETE
- [x] Create `src/services/ruleEngine/` directory structure
- [x] Implement `MetricsCalculator` class
- [x] Implement `ScoreAggregator` class
- [x] Implement `TrendAnalyzer` class
- [x] Implement `InsightGenerator` class
- [x] Create TypeScript interfaces for all metrics
- [x] Add unit tests for rule engine (23 tests passing)

### Phase 2: Enhanced Teacher Dashboard ✅ COMPLETE
- [x] Update `TeacherDashboard.tsx` with new tabs
- [x] Implement student limit (100 free)
- [x] Add upgrade prompt when limit reached
- [x] Implement bulk assignment with date picker
- [x] Add PDF export using jsPDF
- [x] Add data export (CSV/JSON)
- [x] Create comprehensive mock data service

### Phase 2.5: Competition Engine (NEW) ✅ COMPLETE
- [x] Create Competition model & schema
- [x] Implement scoring normalization logic
- [x] Implement age-based visibility rules
- [x] Create teacher competition builder UI
- [x] Create competition analytics panel
- [x] Add competition tab to TeacherDashboard

### Phase 3: Assignment System ✅ COMPLETE
- [x] Create `AssignmentManager` component
- [x] Create `AssignmentList` component (integrated in AssignmentManager)
- [x] Create `AssignmentDetail` component (expandable cards)
- [x] Implement due date tracking (native HTML5 date picker)
- [x] Add completion status tracking
- [x] Add notification system (visual indicators)

### Phase 4: Content Presenter (Kid Side) ✅ COMPLETE
- [x] Create `PresenterSpace` component for kid dashboard
- [x] Create `TaskViewer` component (integrated in PresenterSpace)
- [x] Implement video recording with MediaRecorder
- [x] Implement audio recording
- [x] Create submission flow
- [x] Add progress indicator

### Phase 5: Video/Audio Evaluation ✅ COMPLETE
- [x] Create `SubmissionReview` component (integrated in TaskPusher)
- [x] Create `ManualEvaluation` component (integrated in TaskPusher)
- [x] Add scoring rubric interface
- [x] Add feedback text area
- [x] Implement submission gallery
- [x] Create `TaskPusher` component for teachers

### Phase 6: AI Integration (Future)
- [ ] Create credit system backend
- [ ] Create credit purchase flow
- [ ] Implement AI question generator
- [ ] Implement video analysis pipeline
- [ ] Implement HTML5 game creator
- [ ] Add usage tracking dashboard
- [ ] Add AI preview mode

### Phase 7: Data Views ✅ COMPLETE
- [x] Create `DataViewsPanel` component (Home vs Classroom)
- [x] Create `TeacherAnnotations` component
- [x] Implement environment comparison view
- [x] Implement data access request flow
- [x] Add consent status indicators
- [x] Add teacher annotation system with metric overrides
- [x] Add tags and priority system for annotations

---

## File Structure

```
src/
├── services/
│   ├── ruleEngine/
│   │   ├── index.ts
│   │   ├── types.ts
│   │   ├── MetricsCalculator.ts
│   │   ├── ScoreAggregator.ts
│   │   ├── TrendAnalyzer.ts
│   │   └── InsightGenerator.ts
│   │
│   ├── mockTeacherData.ts       ✅ COMPLETE
│   └── competitionEngine.ts     ✅ COMPLETE
│
├── components/
│   └── dashboard/
│       ├── TeacherDashboard.tsx  ✅ ENHANCED (6 tabs)
│       └── teacher/
│           ├── StudentAnalyticsPanel.tsx  ✅
│           ├── AssignmentManager.tsx      ✅
│           ├── ReportsPanel.tsx           ✅
│           ├── CompetitionBuilder.tsx     ✅ COMPLETE
│           ├── TaskPusher.tsx             ✅ COMPLETE
│           ├── DataViewsPanel.tsx         ✅ COMPLETE
│           └── TeacherAnnotations.tsx     ✅ COMPLETE
│
│   └── kid/
│       ├── PresenterSpace.tsx    ✅ COMPLETE
│       ├── VideoRecorder.tsx     ✅ COMPLETE
│       ├── AudioRecorder.tsx     ✅ COMPLETE
│       └── index.ts              ✅ COMPLETE
│
│   └── ai/
│       ├── CreditBalance.tsx     🔄 TODO
│       ├── AIQuestionGenerator.tsx 🔄 TODO
│       └── VideoAnalyzer.tsx     🔄 TODO
```

---

## Summary

This plan (v1.1) covers:
1. ✅ Teacher Dashboard with 100 student limit (free tier)
2. ✅ Rule engine for multi-metric performance tracking
3. ✅ Home vs Classroom data separation
4. ✅ Parent consent-based data sharing
5. ✅ **Competition system with age-safe UX**
6. ✅ **Video/audio submission and evaluation system**
7. 🔄 AI credit system with preview mode (Phase 6 - Future)
8. ✅ Compliance with data privacy guidelines
9. ✅ Technical decisions (jsPDF, native HTML5 elements)
10. ✅ **Teacher annotation system with metric overrides**
11. ✅ **Event-driven architecture for real-time updates**
12. ✅ **Data Views panel with consent management**

**Current Status:** Phases 1-5, 2.5, and 7 complete. Phase 6 (AI Integration) remaining as future work.

---

*Document created during planning session on January 19, 2026*
*Updated: January 19, 2026 - Completed Competition System, Content Presenter, Video/Audio Recording*
