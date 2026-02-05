# 💾 DATA MODELS V2
## Think-Feel-Play — Complete Database Schema & TypeScript Interfaces

**Version:** 2.0  
**Created:** February 1, 2026  
**Status:** Active — Binding Data Specification  
**Authors:** Technical Architect + Co-Founder Team  
**Part of:** 18-Document Architecture (Layer 6 — Doc #14)

---

> **Purpose:** This document defines every data structure in the Think-Feel-Play platform. Every database table, TypeScript interface, API payload, and localStorage schema lives here. This is the single source of truth for data modeling.

---

## 📋 TABLE OF CONTENTS

1. [Database Architecture Overview](#1-database-architecture-overview)
2. [Core User & Profile Models](#2-core-user--profile-models)
3. [Skill & Progress Models](#3-skill--progress-models)
4. [Question & Session Models](#4-question--session-models)
5. [Suggestion Engine Models](#5-suggestion-engine-models)
6. [TTS & Audio Models](#6-tts--audio-models)
7. [AI Integration Models](#7-ai-integration-models)
8. [Real-World Activity Models](#8-real-world-activity-models)
9. [Teacher & Classroom Models](#9-teacher--classroom-models)
10. [Analytics & Reporting Models](#10-analytics--reporting-models)
11. [Localization Models](#11-localization-models)
12. [TypeScript Interfaces](#12-typescript-interfaces)

---

# 1. DATABASE ARCHITECTURE OVERVIEW

## Database Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Primary Database** | MariaDB 10.11 | All user data, profiles, progress, sessions, questions |
| **Auth Tokens** | Firebase Firestore | Authentication tokens, push notification signals only |
| **Cache** | localStorage (browser) | TTS audio cache, session state, offline data |
| **Backend** | Express.js + TypeScript + Sequelize | API layer, business logic |
| **Hosting** | Hostinger VPS | Backend + MariaDB hosting |

## Data Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    CLIENT (React/TypeScript)                  │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐             │
│  │ localStorage│  │   State    │  │  Context   │             │
│  │  (cache)   │  │ (React)    │  │ (React)    │             │
│  └────────────┘  └────────────┘  └────────────┘             │
└───────────────────────────┬──────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                  EXPRESS BACKEND (Node.js)                    │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐             │
│  │ Sequelize  │  │ Rule Engine│  │ AI Service │             │
│  │ (ORM)      │  │            │  │            │             │
│  └────────────┘  └────────────┘  └────────────┘             │
└───────────────────────────┬──────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                ▼                       ▼
┌────────────────────────┐  ┌────────────────────────┐
│   MariaDB 10.11        │  │  Firebase Firestore    │
│  (Primary Database)    │  │  (Auth + Push Signals) │
└────────────────────────┘  └────────────────────────┘
```

---

# 2. CORE USER & PROFILE MODELS

## 2.1 User (Parent/Teacher Account)

**Table:** `users`  
**Purpose:** Parent or teacher accounts (linked to Firebase Auth)

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  firebase_uid VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role ENUM('parent', 'teacher', 'admin') NOT NULL DEFAULT 'parent',
  display_name VARCHAR(255),
  language VARCHAR(5) DEFAULT 'en',
  timezone VARCHAR(50) DEFAULT 'UTC',
  fcm_token VARCHAR(512),  -- Firebase Cloud Messaging token
  subscription_tier ENUM('free', 'premium', 'pro', 'school') DEFAULT 'free',
  subscription_expires_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_firebase_uid (firebase_uid),
  INDEX idx_email (email)
);
```

**TypeScript Interface:**

```typescript
interface User {
  id: number;
  firebaseUid: string;
  email: string;
  role: 'parent' | 'teacher' | 'admin';
  displayName?: string;
  language: 'en' | 'es' | 'hi' | 'ar' | 'de';
  timezone: string;
  fcmToken?: string;
  subscriptionTier: 'free' | 'premium' | 'pro' | 'school';
  subscriptionExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 2.2 Child Profile

**Table:** `profiles`  
**Purpose:** Individual child profiles (up to 10 per parent, 100 per teacher)

```sql
CREATE TABLE profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,  -- FK to users table (parent or teacher who created)
  name VARCHAR(255) NOT NULL,
  age INT NOT NULL,
  age_group ENUM('3-5', '5-7', '8-10', '11-13', '14-17') NOT NULL,
  birth_date DATE,
  avatar_url VARCHAR(512),
  language VARCHAR(5) DEFAULT 'en',
  
  -- Parental Controls (JSON)
  parental_controls JSON,  -- { maxDailyMinutes: 30, allowedTimeWindow: ['16:00', '19:00'], ttsAlwaysOn: true }
  
  -- Progress Summary (denormalized for fast dashboard load)
  overall_mastery DECIMAL(5,2) DEFAULT 0,  -- 0-100
  pillars_active JSON,  -- ['EQ', 'LOGIC', 'FIN']
  total_sessions INT DEFAULT 0,
  total_minutes INT DEFAULT 0,
  
  -- Timestamps
  first_session_at DATETIME,
  last_session_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_age_group (age_group)
);
```

**TypeScript Interface:**

```typescript
interface ChildProfile {
  id: number;
  userId: number;
  name: string;
  age: number;
  ageGroup: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  birthDate?: Date;
  avatarUrl?: string;
  language: 'en' | 'es' | 'hi' | 'ar' | 'de';
  
  parentalControls: {
    maxDailyMinutes: number;
    allowedTimeWindow?: [string, string];  // ['16:00', '19:00']
    ttsAlwaysOn: boolean;
    aiEnabled: boolean;
  };
  
  // Progress summary
  overallMastery: number;  // 0-100
  pillarsActive: SkillPillar[];
  totalSessions: number;
  totalMinutes: number;
  
  firstSessionAt?: Date;
  lastSessionAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

---

# 3. SKILL & PROGRESS MODELS

## 3.1 Skill Progress

**Table:** `skill_progress`  
**Purpose:** Track mastery level for each sub-skill per child

```sql
CREATE TABLE skill_progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  pillar ENUM('EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC') NOT NULL,
  sub_skill_id VARCHAR(100) NOT NULL,  -- 'EQ_EMOTION_AWARENESS', 'FIN_BUDGETING', etc.
  
  -- Mastery Metrics
  mastery_level DECIMAL(5,2) DEFAULT 0,  -- 0-100
  session_count INT DEFAULT 0,
  total_attempts INT DEFAULT 0,
  successful_attempts INT DEFAULT 0,
  
  -- Last Session Performance
  last_session_score DECIMAL(5,2),
  last_session_planning_time_ms INT,
  last_session_at DATETIME,
  
  -- Mastery Achievement
  mastered_at DATETIME,  -- When mastery_level first reached ≥80%
  
  -- Timestamps
  first_attempt_at DATETIME,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY unique_profile_subskill (profile_id, sub_skill_id),
  INDEX idx_profile_pillar (profile_id, pillar),
  INDEX idx_mastery (mastery_level)
);
```

**TypeScript Interface:**

```typescript
interface SkillProgress {
  id: number;
  profileId: number;
  pillar: SkillPillar;
  subSkillId: string;
  
  masteryLevel: number;  // 0-100
  sessionCount: number;
  totalAttempts: number;
  successfulAttempts: number;
  
  lastSessionScore?: number;
  lastSessionPlanningTimeMs?: number;
  lastSessionAt?: Date;
  
  masteredAt?: Date;
  firstAttemptAt?: Date;
  updatedAt: Date;
}
```

---

## 3.2 Coverage Cycle

**Table:** `coverage_cycles`  
**Purpose:** Track skill coverage cycles (ensures all skills covered before repeating)

```sql
CREATE TABLE coverage_cycles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  pillar ENUM('EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC') NOT NULL,
  cycle_number INT NOT NULL,
  
  -- Coverage Tracking
  total_sub_skills INT NOT NULL,  -- How many sub-skills exist for this age/pillar
  covered_sub_skills JSON NOT NULL,  -- ['EQ_EMOTION_AWARENESS', 'EQ_EMPATHY', ...]
  pending_sub_skills JSON NOT NULL,  -- ['EQ_RESILIENCE', ...]
  
  -- Cycle Status
  is_complete BOOLEAN DEFAULT FALSE,
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY unique_profile_pillar_cycle (profile_id, pillar, cycle_number),
  INDEX idx_profile_pillar (profile_id, pillar)
);
```

**TypeScript Interface:**

```typescript
interface CoverageCycle {
  id: number;
  profileId: number;
  pillar: SkillPillar;
  cycleNumber: number;
  
  totalSubSkills: number;
  coveredSubSkills: string[];
  pendingSubSkills: string[];
  
  isComplete: boolean;
  startedAt: Date;
  completedAt?: Date;
}
```

---

# 4. QUESTION & SESSION MODELS

## 4.1 Question Bank

**Table:** `questions`  
**Purpose:** All questions in all languages (system + teacher/parent custom)

```sql
CREATE TABLE questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question_id VARCHAR(255) UNIQUE NOT NULL,  -- 'easy-empathy-sharing-1'
  pillar ENUM('EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC') NOT NULL,
  sub_skill_id VARCHAR(100) NOT NULL,
  
  -- Metadata
  difficulty ENUM('easy', 'medium', 'hard', 'expert') NOT NULL,
  age_group ENUM('3-5', '5-7', '8-10', '11-13', '14-17') NOT NULL,
  question_type VARCHAR(50) NOT NULL,  -- 'scenario-choice', 'drag-drop', etc.
  
  -- Question Data (JSON per language)
  question_data JSON NOT NULL,  -- { en: {...}, es: {...}, hi: {...}, ar: {...}, de: {...} }
  
  -- Authorship
  created_by ENUM('system', 'teacher', 'parent') DEFAULT 'system',
  creator_id INT,  -- FK to users.id if teacher/parent created
  
  -- Translation Status
  original_language VARCHAR(5) DEFAULT 'en',
  translations_approved BOOLEAN DEFAULT FALSE,
  
  -- Usage Stats
  times_played INT DEFAULT 0,
  avg_attempts DECIMAL(5,2),
  avg_success_rate DECIMAL(5,2),
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_pillar_subskill (pillar, sub_skill_id),
  INDEX idx_age_difficulty (age_group, difficulty),
  INDEX idx_creator (created_by, creator_id)
);
```

**TypeScript Interface:**

```typescript
interface Question {
  id: number;
  questionId: string;
  pillar: SkillPillar;
  subSkillId: string;
  
  difficulty: DifficultyLevel;
  ageGroup: AgeGroup;
  questionType: QuestionType;
  
  questionData: {
    en: QuestionContent;
    es?: QuestionContent;
    hi?: QuestionContent;
    ar?: QuestionContent;
    de?: QuestionContent;
  };
  
  createdBy: 'system' | 'teacher' | 'parent';
  creatorId?: number;
  
  originalLanguage: 'en' | 'es' | 'hi' | 'ar' | 'de';
  translationsApproved: boolean;
  
  timesPlayed: number;
  avgAttempts?: number;
  avgSuccessRate?: number;
  
  createdAt: Date;
  updatedAt: Date;
}

interface QuestionContent {
  setup: string;
  choices?: { id: string; text: string; imageUrl?: string }[];
  consequence?: { [choiceId: string]: string };
  reflectionPrompt?: string;
  correctAnswer?: string | string[];
  hints?: string[];
  ttsKeys?: { [textKey: string]: string };
}
```

---

## 4.2 Game Session

**Table:** `game_sessions`  
**Purpose:** Record of each play session

```sql
CREATE TABLE game_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  session_id VARCHAR(255) UNIQUE NOT NULL,
  
  -- Session Metadata
  game_mode VARCHAR(50) NOT NULL,  -- 'Think & Feel', 'Money Matters', etc.
  pillar ENUM('EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'),
  
  -- Performance
  questions_completed INT DEFAULT 0,
  total_attempts INT DEFAULT 0,
  successful_attempts INT DEFAULT 0,
  avg_planning_time_ms INT,
  
  -- Duration
  started_at DATETIME NOT NULL,
  ended_at DATETIME,
  duration_seconds INT,
  
  -- Skills Practiced
  sub_skills_practiced JSON,  -- ['EQ_EMPATHY', 'EQ_EMOTION_AWARENESS']
  new_masteries JSON,  -- ['LOGIC_PATTERNS'] if mastered in this session
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_started (profile_id, started_at),
  INDEX idx_pillar (pillar)
);
```

**TypeScript Interface:**

```typescript
interface GameSession {
  id: number;
  profileId: number;
  sessionId: string;
  
  gameMode: string;
  pillar?: SkillPillar;
  
  questionsCompleted: number;
  totalAttempts: number;
  successfulAttempts: number;
  avgPlanningTimeMs?: number;
  
  startedAt: Date;
  endedAt?: Date;
  durationSeconds?: number;
  
  subSkillsPracticed: string[];
  newMasteries: string[];
}
```

---

## 4.3 Question History

**Table:** `question_history`  
**Purpose:** Individual question attempts (for analytics)

```sql
CREATE TABLE question_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  session_id INT NOT NULL,
  question_id VARCHAR(255) NOT NULL,
  sub_skill_id VARCHAR(100) NOT NULL,
  
  -- Performance
  attempts INT NOT NULL,
  success BOOLEAN NOT NULL,
  planning_time_ms INT,
  total_time_ms INT,
  
  -- Choices
  user_choices JSON,  -- ['choice_a', 'choice_b'] (for multi-select)
  correct_answer JSON,
  
  -- Context
  difficulty ENUM('easy', 'medium', 'hard', 'expert') NOT NULL,
  
  played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
  INDEX idx_profile_subskill (profile_id, sub_skill_id),
  INDEX idx_session (session_id)
);
```

**TypeScript Interface:**

```typescript
interface QuestionHistory {
  id: number;
  profileId: number;
  sessionId: number;
  questionId: string;
  subSkillId: string;
  
  attempts: number;
  success: boolean;
  planningTimeMs?: number;
  totalTimeMs?: number;
  
  userChoices: string[];
  correctAnswer: string | string[];
  
  difficulty: DifficultyLevel;
  playedAt: Date;
}
```

---

# 5. SUGGESTION ENGINE MODELS

## 5.1 Suggestions

**Table:** `suggestions`  
**Purpose:** Intelligent suggestions for parents/teachers

```sql
CREATE TABLE suggestions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  
  -- Suggestion Type
  type ENUM('next-challenge', 'remedial-focus', 'real-world-activity', 'conversation-starter') NOT NULL,
  
  -- Content
  message TEXT NOT NULL,
  pillar ENUM('EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'),
  sub_skill_id VARCHAR(100),
  
  -- Action
  action JSON,  -- { gameId: 'logic-detectives', level: 2 } OR { activityDescription: 'Try this at home...' }
  
  -- Confidence & Source
  confidence DECIMAL(3,2) NOT NULL,  -- 0.00-1.00
  generated_by ENUM('rule-engine', 'ai') DEFAULT 'rule-engine',
  
  -- Lifecycle
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,  -- 48 hours from creation
  dismissed_at DATETIME,
  acted_on_at DATETIME,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_active (profile_id, expires_at, dismissed_at)
);
```

**TypeScript Interface:**

```typescript
interface Suggestion {
  id: number;
  profileId: number;
  
  type: 'next-challenge' | 'remedial-focus' | 'real-world-activity' | 'conversation-starter';
  
  message: string;
  pillar?: SkillPillar;
  subSkillId?: string;
  
  action?: {
    gameId?: string;
    level?: number;
    activityDescription?: string;
  };
  
  confidence: number;  // 0-1
  generatedBy: 'rule-engine' | 'ai';
  
  createdAt: Date;
  expiresAt: Date;
  dismissedAt?: Date;
  actedOnAt?: Date;
}
```

---

# 6. TTS & AUDIO MODELS

## 6.1 TTS Cache (localStorage only — NOT in database)

**Purpose:** Cache TTS audio locally to avoid re-fetching

**localStorage Schema:**

```typescript
interface TTSCacheEntry {
  key: string;  // hash of (text + language + voice)
  audioBlob: Blob;  // Base64-encoded audio data
  language: 'en' | 'es' | 'hi' | 'ar' | 'de';
  voice: string;  // 'web-speech-en-US' or 'elevenlabs-child-en'
  duration: number;  // milliseconds
  cachedAt: number;  // timestamp
}

interface TTSCache {
  entries: TTSCacheEntry[];  // Max 50 entries (LRU eviction)
  maxEntries: 50;
  totalSizeBytes: number;
}
```

**Storage Key:** `tts-cache-${profileId}`

---

# 7. AI INTEGRATION MODELS

## 7.1 AI Output Log

**Table:** `ai_output_logs`  
**Purpose:** Track all AI-generated content (auto-purge after 30 days for COPPA)

```sql
CREATE TABLE ai_output_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  
  -- Prompt Context
  prompt_type ENUM('conversation-starter', 'suggestion', 'insight', 'activity-recommendation') NOT NULL,
  input_summary TEXT,  -- Anonymized summary of input data
  
  -- AI Response
  raw_output TEXT NOT NULL,
  filtered_output TEXT NOT NULL,  -- After childSafetyFilter()
  confidence_score DECIMAL(3,2),  -- 0.00-1.00
  
  -- Usage
  used_in_product BOOLEAN DEFAULT FALSE,  -- Was it shown to user?
  
  -- Auto-Purge
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  purge_at DATETIME NOT NULL,  -- 30 days from creation (COPPA compliance)
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_purge (purge_at)
);
```

**TypeScript Interface:**

```typescript
interface AIOutputLog {
  id: number;
  profileId: number;
  
  promptType: 'conversation-starter' | 'suggestion' | 'insight' | 'activity-recommendation';
  inputSummary?: string;
  
  rawOutput: string;
  filteredOutput: string;
  confidenceScore?: number;
  
  usedInProduct: boolean;
  
  createdAt: Date;
  purgeAt: Date;  // Auto-delete after 30 days
}
```

---

# 8. REAL-WORLD ACTIVITY MODELS

## 8.1 Real-World Activity Log

**Table:** `real_world_activities`  
**Purpose:** Track when parents report trying suggested activities

```sql
CREATE TABLE real_world_activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  suggestion_id INT,  -- FK to suggestions table (optional)
  
  -- Activity Details
  pillar ENUM('FIN', 'LIFE', 'TECH', 'CIVIC') NOT NULL,
  sub_skill_id VARCHAR(100) NOT NULL,
  activity_description TEXT NOT NULL,
  
  -- Reporting
  reported_by ENUM('parent', 'teacher') NOT NULL,
  reporter_user_id INT NOT NULL,
  
  -- Outcome
  child_engagement ENUM('high', 'medium', 'low'),
  did_it_help BOOLEAN,
  parent_notes TEXT,
  
  -- Timestamps
  suggested_at DATETIME,
  completed_at DATETIME NOT NULL,
  reported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (suggestion_id) REFERENCES suggestions(id) ON DELETE SET NULL,
  FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_profile_pillar (profile_id, pillar)
);
```

**TypeScript Interface:**

```typescript
interface RealWorldActivity {
  id: number;
  profileId: number;
  suggestionId?: number;
  
  pillar: 'FIN' | 'LIFE' | 'TECH' | 'CIVIC';
  subSkillId: string;
  activityDescription: string;
  
  reportedBy: 'parent' | 'teacher';
  reporterUserId: number;
  
  childEngagement?: 'high' | 'medium' | 'low';
  didItHelp?: boolean;
  parentNotes?: string;
  
  suggestedAt?: Date;
  completedAt: Date;
  reportedAt: Date;
}
```

---

# 9. TEACHER & CLASSROOM MODELS

## 9.1 Teacher-Student Relationships

**Table:** `teacher_students`  
**Purpose:** Link teachers to their students

```sql
CREATE TABLE teacher_students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  teacher_user_id INT NOT NULL,
  student_profile_id INT NOT NULL,
  class_name VARCHAR(255),
  
  -- Status
  status ENUM('active', 'archived') DEFAULT 'active',
  
  -- Permissions
  can_assign_homework BOOLEAN DEFAULT TRUE,
  can_view_progress BOOLEAN DEFAULT TRUE,
  
  added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  archived_at DATETIME,
  
  FOREIGN KEY (teacher_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY unique_teacher_student (teacher_user_id, student_profile_id),
  INDEX idx_teacher_class (teacher_user_id, class_name)
);
```

---

## 9.2 Assignments

**Table:** `assignments`  
**Purpose:** Teacher-created homework assignments

```sql
CREATE TABLE assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  teacher_user_id INT NOT NULL,
  
  -- Assignment Details
  title VARCHAR(255) NOT NULL,
  game_mode VARCHAR(50) NOT NULL,
  pillar ENUM('EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'),
  sub_skills JSON NOT NULL,  -- ['LOGIC_PATTERNS', 'LOGIC_COMPARING']
  difficulty ENUM('easy', 'medium', 'hard', 'expert'),
  
  -- Assigned To
  target_profiles JSON NOT NULL,  -- [12, 34, 56] (profile IDs)
  
  -- Deadline
  due_date DATETIME,
  
  -- Status
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (teacher_user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_teacher_due (teacher_user_id, due_date)
);
```

**TypeScript Interface:**

```typescript
interface Assignment {
  id: number;
  teacherUserId: number;
  
  title: string;
  gameMode: string;
  pillar?: SkillPillar;
  subSkills: string[];
  difficulty?: DifficultyLevel;
  
  targetProfiles: number[];  // Profile IDs
  
  dueDate?: Date;
  createdAt: Date;
}
```

---

# 10. ANALYTICS & REPORTING MODELS

## 10.1 Milestones

**Table:** `milestones`  
**Purpose:** Track major achievements

```sql
CREATE TABLE milestones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  
  -- Milestone Type
  type ENUM(
    'first-session', 
    'first-mastery', 
    'all-skills-covered', 
    'streak-10', 
    'planning-doubled', 
    'perfect-reflection', 
    'first-reallife', 
    'parent-suggestion', 
    'weekly-improvement'
  ) NOT NULL,
  
  -- Details
  description TEXT NOT NULL,
  pillar ENUM('EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'),
  sub_skill_id VARCHAR(100),
  
  -- Metadata
  achieved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  share_url VARCHAR(512),  -- Generated share link
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_type (profile_id, type)
);
```

**TypeScript Interface:**

```typescript
interface Milestone {
  id: number;
  profileId: number;
  
  type: 'first-session' | 'first-mastery' | 'all-skills-covered' | 'streak-10' | 
        'planning-doubled' | 'perfect-reflection' | 'first-reallife' | 
        'parent-suggestion' | 'weekly-improvement';
  
  description: string;
  pillar?: SkillPillar;
  subSkillId?: string;
  
  achievedAt: Date;
  shareUrl?: string;
}
```

---

## 10.2 Weekly Progress Snapshots

**Table:** `weekly_snapshots`  
**Purpose:** Pre-calculated weekly progress (for fast dashboard load)

```sql
CREATE TABLE weekly_snapshots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  week_start_date DATE NOT NULL,
  
  -- Aggregate Metrics
  avg_mastery DECIMAL(5,2),  -- 0-100
  avg_planning_time_ms INT,
  sessions_completed INT,
  skills_mastered JSON,  -- ['EQ_EMPATHY', 'LOGIC_PATTERNS']
  pillars_active JSON,  -- ['EQ', 'LOGIC', 'FIN']
  
  -- Calculated at
  calculated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY unique_profile_week (profile_id, week_start_date),
  INDEX idx_profile_week (profile_id, week_start_date)
);
```

**TypeScript Interface:**

```typescript
interface WeeklySnapshot {
  id: number;
  profileId: number;
  weekStartDate: Date;
  
  avgMastery: number;  // 0-100
  avgPlanningTimeMs: number;
  sessionsCompleted: number;
  skillsMastered: string[];
  pillarsActive: SkillPillar[];
  
  calculatedAt: Date;
}
```

---

# 11. LOCALIZATION MODELS

## 11.1 Locale Files (JSON in codebase, NOT database)

**File Structure:**
```
/locales/
  en.json
  es.json
  hi.json
  ar.json
  de.json
```

**Schema:**

```typescript
interface LocaleFile {
  // UI strings
  common: {
    yes: string;
    no: string;
    continue: string;
    back: string;
    submit: string;
    // ... 100+ common UI strings
  };
  
  // Game-specific strings
  games: {
    [gameId: string]: {
      title: string;
      description: string;
      // ...
    };
  };
  
  // Feedback messages
  feedback: {
    [feedbackKey: string]: string;
  };
  
  // TTS keys
  tts: {
    [ttsKey: string]: string;
  };
  
  // Age-specific messages
  ageGroups: {
    '3-5': { [key: string]: string };
    '5-7': { [key: string]: string };
    '8-10': { [key: string]: string };
    '11-13': { [key: string]: string };
    '14-17': { [key: string]: string };
  };
}
```

---

# 12. TYPESCRIPT INTERFACES

## 12.1 Core Type Definitions

```typescript
// Pillars
type SkillPillar = 'EQ' | 'LOGIC' | 'FIN' | 'LIFE' | 'TECH' | 'CIVIC';

// Age Groups
type AgeGroup = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

// Difficulty Levels
type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

// Languages
type Language = 'en' | 'es' | 'hi' | 'ar' | 'de';

// Subscription Tiers
type SubscriptionTier = 'free' | 'premium' | 'pro' | 'school';

// Question Types
type QuestionType = 
  | 'image-choice'
  | 'drag-drop'
  | 'scenario-choice'
  | 'sequence-ordering'
  | 'timeline-planning'
  | 'slider-allocation'
  | 'chat-simulation'
  | 'multi-step-consequence'
  | 'case-study'
  | 'goal-tracker'
  | 'yes-no'
  | 'emotion-face'
  | 'what-would-you-do'
  | 'pattern-completion'
  | 'what-next'
  | 'open-response'
  | 'strategy-game'
  | 'debate'
  | 'system-diagram'
  | 'evidence-evaluation'
  | 'ethical-dilemma'
  | 'multi-variable'
  | 'source-evaluation'
  | 'argument-construction';
```

---

## 12.2 API Response Envelopes

```typescript
// Standard API success response
interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    totalPages?: number;
    totalRecords?: number;
  };
}

// Standard API error response
interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

// Example usage
type DashboardResponse = ApiResponse<ParentDashboard> | ApiError;
```

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| **1.0** | **Jan 2026** | **Technical Architect** | Initial database schema (EQ + LOGIC only) |
| **2.0** | **Feb 1, 2026** | **Technical Architect + Co-Founder Team** | **Major update for 6 pillars. Added: FIN/LIFE/TECH/CIVIC support in all tables, skill_progress table extended for all pillars, coverage_cycles for all 6 pillars, suggestions table (rule-engine + AI), ai_output_logs (COPPA 30-day auto-purge), real_world_activities table, TTS cache schema (localStorage), weekly_snapshots for dashboard performance, milestones tracking (9 types), complete TypeScript interfaces for all models. MariaDB confirmed as primary database (Firestore for auth only). Part of 18-document architecture (Layer 6 — Doc #14).** |

---

**This document is the data contract for the entire platform. Every table, every field, every interface MUST match this spec. When adding new features, update this document FIRST, then implement.**

**Database migrations MUST be versioned and reversible. Never delete data without explicit user consent (GDPR). Auto-purge AI logs after 30 days (COPPA).**

**Now go build a database that scales to millions of children. 💾**
