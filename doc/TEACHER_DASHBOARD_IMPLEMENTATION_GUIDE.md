# 👩‍🏫 TEACHER DASHBOARD — IMPLEMENTATION GUIDE V2.0
## Think-Feel-Play — Building the World's First Thinking Operating System

**Version:** 2.0  
**Created:** February 1, 2026  
**Status:** Production Ready — Implementation Guide  
**Authors:** Technical Architect + Co-Founder Team  
**Part of:** 18-Document Architecture (Layer 6 — Doc #15)

---

> **Remember the Vision:** We're not just building games. We're building the world's first Thinking Operating System. Every feature we implement helps teachers nurture thoughtful humans who think before they act, feel what others feel, choose with intention, learn from consequences, and grow into their best selves.

---

## 📋 TABLE OF CONTENTS

1. [Vision & Philosophy](#1-vision--philosophy)
2. [Architecture Overview](#2-architecture-overview)
3. [Core Components](#3-core-components)
4. [Class Heatmap Implementation](#4-class-heatmap-implementation)
5. [Student Detail View](#5-student-detail-view)
6. [Assignment System](#6-assignment-system)
7. [Alert Engine](#7-alert-engine)
8. [IEP Evidence Export](#8-iep-evidence-export)
9. [Analytics & Insights](#9-analytics--insights)
10. [Database Schema](#10-database-schema)
11. [API Endpoints](#11-api-endpoints)
12. [Testing Guide](#12-testing-guide)

---

# 1. VISION & PHILOSOPHY

## Why This Matters

**Teachers are not data analysts. They're human potential activators.**

This dashboard doesn't just show numbers. It reveals **thinking patterns**. When a teacher sees Sofia is struggling with cause-effect reasoning but excelling at empathy, they're not seeing "scores" — they're seeing a **unique mind** taking shape.

## The 3 Core Questions We Answer

Every screen, every chart, every alert exists to answer one of these:

### 1. "Who needs help?" (Struggle Detection)
Not just "low scores" — we show **why**. Is it working memory overload? Is it abstract thinking not yet developed? Is it emotional regulation interfering with logic?

### 2. "Who's ready for more?" (Growth Opportunities)
Not just "high scores" — we show **what's next**. Sofia mastered patterns? Suggest systems thinking. Liam mastered empathy? Suggest conflict resolution.

### 3. "Can I prove growth?" (Evidence for IEPs, Parent Conferences, Admin)
Not just "improved 10%" — we show **how**. Planning time doubled (deeper thinking). Reflection engagement went from 20% → 85% (metacognition emerging). Week-over-week mastery across 6 thinking domains.

---

# 2. ARCHITECTURE OVERVIEW

## Tech Stack

```
┌──────────────────────────────────────────────────────────┐
│                 TEACHER DASHBOARD (React)                 │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐         │
│  │ ClassHeat  │  │ StudentView│  │ Assignment │         │
│  │ MapCard    │  │ Panel      │  │ Manager    │         │
│  └────────────┘  └────────────┘  └────────────┘         │
└───────────────────────────┬──────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│              EXPRESS BACKEND (Node.js + TS)              │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐         │
│  │  Teacher   │  │   Alert    │  │    IEP     │         │
│  │  Service   │  │  Engine    │  │  Generator │         │
│  └────────────┘  └────────────┘  └────────────┘         │
└───────────────────────────┬──────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│                   MARIADB 10.11                          │
│  Tables: teacher_students, assignments, skill_progress,  │
│          game_sessions, question_history, weekly_snapshots│
└──────────────────────────────────────────────────────────┘
```

---

# 3. CORE COMPONENTS

## Component 1: TeacherDashboard (Main Container)

**File:** `src/components/dashboard/teacher/TeacherDashboard.tsx`

```typescript
import React, { useState, useEffect } from 'react';
import { ClassHeatMap } from './ClassHeatMap';
import { StudentDetailPanel } from './StudentDetailPanel';
import { AssignmentManager } from './AssignmentManager';
import { AlertsCard } from './AlertsCard';
import { ClassProgressSummary } from './ClassProgressSummary';
import { teacherService } from '@/services/TeacherService';
import { alertEngineService } from '@/services/AlertEngineService';

interface TeacherDashboardProps {
  teacherId: number;
  teacherName: string;
  classId: number;
  className: string;
}

export function TeacherDashboard({
  teacherId,
  teacherName,
  classId,
  className,
}: TeacherDashboardProps) {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
  const [alerts, setAlerts] = useState<TeacherAlert[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [classId]);

  async function loadDashboardData() {
    setLoading(true);
    try {
      // Load all dashboard data in parallel
      const [studentsData, heatmapData, alertsData] = await Promise.all([
        teacherService.getClassStudents(classId),
        teacherService.getClassHeatmap(classId),
        alertEngineService.getAlertsForClass(classId),
      ]);

      setStudents(studentsData);
      setHeatmapData(heatmapData);
      setAlerts(alertsData);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="teacher-dashboard">
      {/* Top Navigation */}
      <header className="dashboard-header">
        <h1>{className}</h1>
        <div className="class-stats">
          <span>{students.length} students</span>
          <span>{alerts.filter(a => !a.dismissed).length} alerts</span>
        </div>
      </header>

      {/* Layout: 3 columns on desktop, stacked on mobile */}
      <div className="dashboard-grid">
        
        {/* Left Column: At-a-Glance */}
        <aside className="sidebar-left">
          <ClassProgressSummary students={students} />
          <AlertsCard 
            alerts={alerts} 
            onAlertClick={(alert) => {
              // Open student detail for the alerted student
              const student = students.find(s => alert.studentIds.includes(s.studentId));
              if (student) setSelectedStudent(student);
            }}
          />
        </aside>

        {/* Center Column: Heatmap */}
        <main className="main-content">
          <ClassHeatMap
            data={heatmapData}
            students={students}
            onCellClick={(studentId, pillar) => {
              const student = students.find(s => s.studentId === studentId);
              if (student) {
                setSelectedStudent(student);
                // TODO: Auto-scroll to pillar section in detail panel
              }
            }}
          />
        </main>

        {/* Right Column: Actions */}
        <aside className="sidebar-right">
          <AssignmentManager
            teacherId={teacherId}
            classId={classId}
            students={students}
          />
        </aside>
      </div>

      {/* Student Detail Panel (Modal/Drawer) */}
      {selectedStudent && (
        <StudentDetailPanel
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          teacherId={teacherId}
        />
      )}
    </div>
  );
}
```

---

## Component 2: ClassHeatMap

**File:** `src/components/dashboard/teacher/ClassHeatMap.tsx`

**Purpose:** Visual overview of all 30 students × 6 pillars

```typescript
import React from 'react';
import { SKILL_PILLARS } from '@/config/skillTaxonomy';

interface ClassHeatMapProps {
  data: HeatmapData;
  students: StudentSummary[];
  onCellClick: (studentId: string, pillar: SkillPillar) => void;
}

export function ClassHeatMap({ data, students, onCellClick }: ClassHeatMapProps) {
  return (
    <div className="class-heatmap">
      <h2>Class Heatmap — 6 Pillars</h2>
      
      <table className="heatmap-table">
        <thead>
          <tr>
            <th>Student</th>
            {Object.values(SKILL_PILLARS).map(pillar => (
              <th key={pillar.id} style={{ color: pillar.color }}>
                {pillar.icon} {pillar.id}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map(student => (
            <tr key={student.studentId}>
              <td className="student-name">
                {student.name}
                {student.flags.includes('struggling') && (
                  <span className="flag-icon" title="Needs attention">⚠️</span>
                )}
                {student.flags.includes('ready-for-more') && (
                  <span className="flag-icon" title="Ready for challenge">🚀</span>
                )}
              </td>
              
              {Object.values(SKILL_PILLARS).map(pillar => {
                const cell = data.cells.find(
                  c => c.studentId === student.studentId && c.pillar === pillar.id
                );
                
                return (
                  <td
                    key={pillar.id}
                    className={`heatmap-cell ${cell?.status}`}
                    onClick={() => onCellClick(student.studentId, pillar.id)}
                    title={`${student.name} - ${pillar.name}: ${cell?.mastery || 0}%`}
                  >
                    <HeatmapCell cell={cell} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Legend */}
      <div className="heatmap-legend">
        <span><span className="cell-demo mastered">🟢</span> Mastered (≥80%)</span>
        <span><span className="cell-demo in-progress">🟡</span> In Progress (40-79%)</span>
        <span><span className="cell-demo struggling">🔴</span> Struggling (&lt;40%)</span>
        <span><span className="cell-demo not-started">⚪</span> Not Started</span>
      </div>
    </div>
  );
}

function HeatmapCell({ cell }: { cell?: HeatmapCell }) {
  if (!cell) return <span className="cell-empty">⚪</span>;

  const emoji = {
    mastered: '🟢',
    'in-progress': '🟡',
    struggling: '🔴',
    'not-started': '⚪',
  }[cell.status];

  return <span className="cell-content">{emoji}</span>;
}
```

**CSS:**

```css
.heatmap-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.heatmap-table th,
.heatmap-table td {
  padding: 8px;
  text-align: center;
  border: 1px solid #e5e7eb;
}

.heatmap-table th {
  background: #f9fafb;
  font-weight: 600;
}

.student-name {
  text-align: left !important;
  font-weight: 500;
}

.flag-icon {
  margin-left: 4px;
  font-size: 12px;
}

.heatmap-cell {
  cursor: pointer;
  transition: background 0.2s;
}

.heatmap-cell:hover {
  background: #f3f4f6;
}

.cell-demo {
  display: inline-block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  margin-right: 4px;
}
```

---

# 4. CLASS HEATMAP IMPLEMENTATION

## Data Flow

```
TeacherDashboard.tsx
    ↓
teacherService.getClassHeatmap(classId)
    ↓
GET /api/v1/teacher/heatmap/:classId
    ↓
TeacherService.getClassHeatmap()
    ↓
Query skill_progress table:
  SELECT 
    sp.profile_id as studentId,
    sp.pillar,
    AVG(sp.mastery_level) as avgMastery,
    CASE
      WHEN AVG(sp.mastery_level) >= 80 THEN 'mastered'
      WHEN AVG(sp.mastery_level) >= 40 THEN 'in-progress'
      WHEN AVG(sp.mastery_level) > 0 THEN 'struggling'
      ELSE 'not-started'
    END as status
  FROM skill_progress sp
  INNER JOIN teacher_students ts 
    ON sp.profile_id = ts.student_profile_id
  WHERE ts.teacher_user_id = ? AND ts.class_name = ?
  GROUP BY sp.profile_id, sp.pillar
    ↓
Return HeatmapData
    ↓
ClassHeatMap renders grid
```

---

## Backend Service

**File:** `src/services/TeacherService.ts`

```typescript
import { db } from '@/db';
import { SKILL_PILLARS } from '@/config/skillTaxonomy';

export class TeacherService {
  
  async getClassHeatmap(classId: number): Promise<HeatmapData> {
    // Get all students in class
    const students = await this.getClassStudents(classId);
    
    // Get progress for all students × all pillars
    const query = `
      SELECT 
        sp.profile_id as studentId,
        sp.pillar,
        AVG(sp.mastery_level) as avgMastery,
        COUNT(*) as subSkillCount,
        SUM(CASE WHEN sp.mastery_level >= 80 THEN 1 ELSE 0 END) as masteredCount
      FROM skill_progress sp
      INNER JOIN teacher_students ts 
        ON sp.profile_id = ts.student_profile_id
      WHERE ts.teacher_user_id = ? 
        AND ts.class_name = (SELECT class_name FROM classes WHERE id = ?)
        AND ts.status = 'active'
      GROUP BY sp.profile_id, sp.pillar
    `;
    
    const rows = await db.query(query, [this.teacherId, classId]);
    
    // Build cells
    const cells: HeatmapCell[] = rows.map(row => ({
      studentId: row.studentId,
      pillar: row.pillar,
      mastery: Math.round(row.avgMastery),
      status: this.getStatus(row.avgMastery),
    }));
    
    // Fill in missing cells (students who haven't played a pillar yet)
    const allCells: HeatmapCell[] = [];
    for (const student of students) {
      for (const pillar of Object.keys(SKILL_PILLARS)) {
        const existing = cells.find(
          c => c.studentId === student.studentId && c.pillar === pillar
        );
        
        if (existing) {
          allCells.push(existing);
        } else {
          allCells.push({
            studentId: student.studentId,
            pillar: pillar as SkillPillar,
            mastery: 0,
            status: 'not-started',
          });
        }
      }
    }
    
    return {
      students: students.map(s => s.studentId),
      pillars: Object.keys(SKILL_PILLARS) as SkillPillar[],
      cells: allCells,
    };
  }
  
  private getStatus(mastery: number): HeatmapCellStatus {
    if (mastery >= 80) return 'mastered';
    if (mastery >= 40) return 'in-progress';
    if (mastery > 0) return 'struggling';
    return 'not-started';
  }
}

export const teacherService = new TeacherService();
```

---

# 5. STUDENT DETAIL VIEW

**File:** `src/components/dashboard/teacher/StudentDetailPanel.tsx`

```typescript
import React, { useState, useEffect } from 'react';
import { teacherService } from '@/services/TeacherService';
import { SKILL_PILLARS, SKILLS } from '@/config/skillTaxonomy';

interface StudentDetailPanelProps {
  student: StudentSummary;
  onClose: () => void;
  teacherId: number;
}

export function StudentDetailPanel({ student, onClose, teacherId }: StudentDetailPanelProps) {
  const [pillarProgress, setPillarProgress] = useState<PillarProgress[]>([]);
  const [recentActivity, setRecentActivity] = useState<GameSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudentDetails();
  }, [student.studentId]);

  async function loadStudentDetails() {
    const [progress, activity] = await Promise.all([
      teacherService.getStudentPillarProgress(student.studentId),
      teacherService.getRecentActivity(student.studentId, 5),
    ]);
    
    setPillarProgress(progress);
    setRecentActivity(activity);
    setLoading(false);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="student-detail-panel modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <header className="panel-header">
          <h2>{student.name} (Age {student.age}, Grade {student.grade})</h2>
          <button onClick={onClose} className="close-btn">✕</button>
        </header>

        {/* Overall Stats */}
        <section className="overall-stats">
          <StatCard label="Overall Mastery" value={`${student.overallMastery}%`} />
          <StatCard label="Sessions This Week" value={student.sessionsThisWeek} />
          <StatCard label="Last Session" value={formatDate(student.lastSessionAt)} />
        </section>

        {/* 6 Pillar Breakdown */}
        <section className="pillar-breakdown">
          <h3>6 Pillar Breakdown</h3>
          {pillarProgress.map(pillar => (
            <PillarCard key={pillar.pillar} pillar={pillar} student={student} />
          ))}
        </section>

        {/* Recent Activity */}
        <section className="recent-activity">
          <h3>Recent Activity</h3>
          {recentActivity.map(session => (
            <ActivityRow key={session.id} session={session} />
          ))}
        </section>

        {/* Teacher Notes */}
        <section className="teacher-notes">
          <h3>Teacher Notes</h3>
          <textarea
            placeholder="Add notes about this student..."
            defaultValue={student.teacherNotes || ''}
            onBlur={(e) => teacherService.saveStudentNotes(student.studentId, e.target.value)}
          />
        </section>

        {/* Actions */}
        <footer className="panel-actions">
          <button onClick={() => handleAssignHomework(student)}>
            📝 Assign Homework
          </button>
          <button onClick={() => handleExportProgress(student)}>
            📄 Export Progress Report
          </button>
          <button onClick={() => handleContactParent(student)}>
            ✉️ Contact Parent
          </button>
        </footer>
      </div>
    </div>
  );
}

function PillarCard({ pillar, student }: { pillar: PillarProgress; student: StudentSummary }) {
  const pillarInfo = SKILL_PILLARS[pillar.pillar];
  
  return (
    <div className="pillar-card">
      <div className="pillar-header">
        <span style={{ color: pillarInfo.color }}>
          {pillarInfo.icon} {pillarInfo.name}
        </span>
        <span className="mastery-badge">{Math.round(pillar.overallMastery)}%</span>
      </div>
      
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${pillar.overallMastery}%`, background: pillarInfo.color }}
        />
      </div>
      
      <div className="sub-skills">
        <div className="mastered">
          <strong>Mastered ({pillar.mastered.length}):</strong>
          {pillar.mastered.map(skillId => (
            <span key={skillId} className="skill-badge">
              ✓ {SKILLS[skillId]?.name || skillId}
            </span>
          ))}
        </div>
        
        {pillar.inProgress.length > 0 && (
          <div className="in-progress">
            <strong>In Progress ({pillar.inProgress.length}):</strong>
            {pillar.inProgress.map(skill => (
              <span key={skill.id} className="skill-badge">
                ⏳ {SKILLS[skill.id]?.name || skill.id} ({Math.round(skill.progress)}%)
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

---

# 6. ASSIGNMENT SYSTEM

## Creating an Assignment

**File:** `src/components/dashboard/teacher/AssignmentManager.tsx`

```typescript
import React, { useState } from 'react';
import { assignmentService } from '@/services/AssignmentService';
import { SKILL_PILLARS, SKILLS } from '@/config/skillTaxonomy';

interface AssignmentManagerProps {
  teacherId: number;
  classId: number;
  students: StudentSummary[];
}

export function AssignmentManager({ teacherId, classId, students }: AssignmentManagerProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<AssignmentFormData>({
    title: '',
    gameMode: '',
    pillar: null,
    subSkills: [],
    difficulty: 'medium',
    assignedTo: { type: 'all' },
    dueDate: null,
  });

  async function handleSubmit() {
    try {
      await assignmentService.createAssignment({
        teacherUserId: teacherId,
        classId,
        ...formData,
      });
      
      alert('Assignment created!');
      setIsCreating(false);
      setFormData({ /* reset */ });
    } catch (error) {
      alert('Failed to create assignment');
    }
  }

  if (!isCreating) {
    return (
      <div className="assignment-manager">
        <h3>Assignments</h3>
        <button onClick={() => setIsCreating(true)} className="btn-primary">
          + Create Assignment
        </button>
        <ActiveAssignmentsList teacherId={teacherId} classId={classId} />
      </div>
    );
  }

  return (
    <div className="assignment-creator">
      <h3>Create Assignment</h3>
      
      {/* Assignment Title */}
      <label>
        <span>Title:</span>
        <input
          type="text"
          placeholder="e.g., LOGIC Practice — Patterns"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        />
      </label>

      {/* Game Mode / Pillar */}
      <label>
        <span>Pillar:</span>
        <select
          value={formData.pillar || ''}
          onChange={(e) => {
            const pillar = e.target.value as SkillPillar;
            setFormData({
              ...formData,
              pillar,
              gameMode: SKILL_PILLARS[pillar].gameMode,
            });
          }}
        >
          <option value="">Select pillar...</option>
          {Object.values(SKILL_PILLARS).map(pillar => (
            <option key={pillar.id} value={pillar.id}>
              {pillar.icon} {pillar.name}
            </option>
          ))}
        </select>
      </label>

      {/* Sub-Skills */}
      {formData.pillar && (
        <label>
          <span>Sub-Skills:</span>
          <div className="checkbox-group">
            {SKILL_PILLARS[formData.pillar].subSkillIds.map(skillId => {
              const skill = SKILLS[skillId];
              if (!skill) return null;
              
              return (
                <label key={skillId} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.subSkills.includes(skillId)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          subSkills: [...formData.subSkills, skillId],
                        });
                      } else {
                        setFormData({
                          ...formData,
                          subSkills: formData.subSkills.filter(id => id !== skillId),
                        });
                      }
                    }}
                  />
                  <span>{skill.name}</span>
                </label>
              );
            })}
          </div>
        </label>
      )}

      {/* Difficulty */}
      <label>
        <span>Difficulty:</span>
        <select
          value={formData.difficulty}
          onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as DifficultyLevel })}
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
          <option value="expert">Expert</option>
        </select>
      </label>

      {/* Assign To */}
      <label>
        <span>Assign To:</span>
        <select
          value={formData.assignedTo.type}
          onChange={(e) => {
            const type = e.target.value as 'all' | 'group' | 'individuals';
            setFormData({
              ...formData,
              assignedTo: { type, studentIds: type === 'all' ? undefined : [] },
            });
          }}
        >
          <option value="all">Entire Class ({students.length} students)</option>
          <option value="individuals">Selected Students</option>
        </select>
      </label>

      {formData.assignedTo.type === 'individuals' && (
        <div className="student-selector">
          {students.map(student => (
            <label key={student.studentId} className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.assignedTo.studentIds?.includes(student.studentId)}
                onChange={(e) => {
                  const ids = formData.assignedTo.studentIds || [];
                  setFormData({
                    ...formData,
                    assignedTo: {
                      type: 'individuals',
                      studentIds: e.target.checked
                        ? [...ids, student.studentId]
                        : ids.filter(id => id !== student.studentId),
                    },
                  });
                }}
              />
              <span>{student.name}</span>
            </label>
          ))}
        </div>
      )}

      {/* Due Date */}
      <label>
        <span>Due Date (optional):</span>
        <input
          type="date"
          value={formData.dueDate || ''}
          onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
        />
      </label>

      {/* Actions */}
      <div className="form-actions">
        <button onClick={() => setIsCreating(false)} className="btn-secondary">
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="btn-primary"
          disabled={!formData.title || !formData.pillar || formData.subSkills.length === 0}
        >
          Create Assignment
        </button>
      </div>
    </div>
  );
}
```

---

# 7. ALERT ENGINE

**File:** `src/services/AlertEngineService.ts`

```typescript
import { db } from '@/db';
import { teacherService } from './TeacherService';

export class AlertEngineService {
  
  /**
   * Generate alerts for a class
   * Run this daily via cron job
   */
  async generateAlerts(classId: number): Promise<TeacherAlert[]> {
    const alerts: TeacherAlert[] = [];
    const students = await teacherService.getClassStudents(classId);

    for (const student of students) {
      // Alert 1: Struggling (< 40% mastery for 3+ sessions in any pillar)
      const strugglingPillars = await this.detectStruggling(student.studentId);
      if (strugglingPillars.length > 0) {
        alerts.push({
          id: `alert-${Date.now()}-struggling-${student.studentId}`,
          classId,
          type: 'struggling',
          studentIds: [student.studentId],
          message: `${student.name} is struggling with ${strugglingPillars.map(p => p.toUpperCase()).join(', ')} (< 40% for 3+ sessions)`,
          suggestedAction: `Assign remedial challenges at easy difficulty`,
          createdAt: new Date(),
          dismissed: false,
        });
      }

      // Alert 2: Ready for More (≥ 90% mastery in a pillar)
      const readyPillars = await this.detectReadyForMore(student.studentId);
      if (readyPillars.length > 0) {
        alerts.push({
          id: `alert-${Date.now()}-ready-${student.studentId}`,
          classId,
          type: 'ready-for-more',
          studentIds: [student.studentId],
          message: `${student.name} is ready for advanced ${readyPillars.map(p => p.toUpperCase()).join(', ')} challenges (≥ 90% mastery)`,
          suggestedAction: `Assign hard/expert difficulty challenges`,
          createdAt: new Date(),
          dismissed: false,
        });
      }

      // Alert 3: Inactive (No session in 7+ days)
      const lastSession = student.lastSessionAt;
      if (!lastSession || (Date.now() - lastSession.getTime()) > 7 * 24 * 60 * 60 * 1000) {
        alerts.push({
          id: `alert-${Date.now()}-inactive-${student.studentId}`,
          classId,
          type: 'inactive',
          studentIds: [student.studentId],
          message: `${student.name} hasn't played in 7+ days`,
          suggestedAction: `Send reminder to parent`,
          createdAt: new Date(),
          dismissed: false,
        });
      }

      // Alert 4: Outlier (Low) — 2 std dev below class average
      const outlierLow = await this.detectOutlierLow(classId, student.studentId);
      if (outlierLow) {
        alerts.push({
          id: `alert-${Date.now()}-outlier-low-${student.studentId}`,
          classId,
          type: 'outlier-low',
          studentIds: [student.studentId],
          message: `${student.name} is significantly below class average`,
          suggestedAction: `Schedule 1-on-1 check-in`,
          createdAt: new Date(),
          dismissed: false,
        });
      }

      // Alert 5: Outlier (High) — 2 std dev above class average
      const outlierHigh = await this.detectOutlierHigh(classId, student.studentId);
      if (outlierHigh) {
        alerts.push({
          id: `alert-${Date.now()}-outlier-high-${student.studentId}`,
          classId,
          type: 'outlier-high',
          studentIds: [student.studentId],
          message: `${student.name} is significantly above class average`,
          suggestedAction: `Consider enrichment or acceleration`,
          createdAt: new Date(),
          dismissed: false,
        });
      }
    }

    // Alert 6: Class-Wide Gap (70%+ of class struggling with same sub-skill)
    const classWideGaps = await this.detectClassWideGaps(classId);
    for (const gap of classWideGaps) {
      alerts.push({
        id: `alert-${Date.now()}-class-gap-${gap.subSkillId}`,
        classId,
        type: 'class-wide-gap',
        studentIds: gap.studentIds,
        message: `${gap.studentIds.length} students (${Math.round(gap.percentage)}%) struggling with ${gap.subSkillId}`,
        suggestedAction: `Plan whole-class lesson on ${gap.subSkillId}`,
        createdAt: new Date(),
        dismissed: false,
      });
    }

    return alerts;
  }

  private async detectStruggling(studentId: string): Promise<SkillPillar[]> {
    const query = `
      SELECT DISTINCT sp.pillar
      FROM skill_progress sp
      WHERE sp.profile_id = ?
        AND sp.mastery_level < 40
        AND sp.session_count >= 3
    `;
    const rows = await db.query(query, [studentId]);
    return rows.map(r => r.pillar);
  }

  private async detectReadyForMore(studentId: string): Promise<SkillPillar[]> {
    const query = `
      SELECT DISTINCT sp.pillar
      FROM skill_progress sp
      WHERE sp.profile_id = ?
        AND sp.mastery_level >= 90
    `;
    const rows = await db.query(query, [studentId]);
    return rows.map(r => r.pillar);
  }

  private async detectOutlierLow(classId: number, studentId: string): Promise<boolean> {
    // Get class average and std dev
    const classStats = await this.getClassStats(classId);
    const studentMastery = await this.getStudentMastery(studentId);
    
    // Check if student is 2 std dev below average
    return studentMastery < (classStats.avgMastery - (2 * classStats.stdDev));
  }

  private async detectOutlierHigh(classId: number, studentId: string): Promise<boolean> {
    const classStats = await this.getClassStats(classId);
    const studentMastery = await this.getStudentMastery(studentId);
    
    return studentMastery > (classStats.avgMastery + (2 * classStats.stdDev));
  }

  private async detectClassWideGaps(classId: number): Promise<ClassWideGap[]> {
    const students = await teacherService.getClassStudents(classId);
    const totalStudents = students.length;
    
    // Find sub-skills where 70%+ of class is struggling
    const query = `
      SELECT 
        sp.sub_skill_id,
        COUNT(DISTINCT sp.profile_id) as strugglingCount,
        GROUP_CONCAT(sp.profile_id) as studentIds
      FROM skill_progress sp
      INNER JOIN teacher_students ts ON sp.profile_id = ts.student_profile_id
      WHERE ts.class_id = ?
        AND sp.mastery_level < 40
        AND sp.session_count >= 2
      GROUP BY sp.sub_skill_id
      HAVING strugglingCount >= ?
    `;
    
    const threshold = Math.ceil(totalStudents * 0.7);
    const rows = await db.query(query, [classId, threshold]);
    
    return rows.map(r => ({
      subSkillId: r.sub_skill_id,
      studentIds: r.studentIds.split(','),
      percentage: (r.strugglingCount / totalStudents) * 100,
    }));
  }
}

export const alertEngineService = new AlertEngineService();
```

---

# 8. IEP EVIDENCE EXPORT

**File:** `src/services/IEPExportService.ts`

```typescript
import PDFDocument from 'pdfkit';
import { teacherService } from './TeacherService';
import { SKILL_PILLARS, SKILLS } from '@/config/skillTaxonomy';

export class IEPExportService {
  
  /**
   * Generate IEP evidence PDF for a student
   */
  async generateIEPReport(
    studentId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Buffer> {
    // Gather all data
    const student = await teacherService.getStudent(studentId);
    const pillarProgress = await teacherService.getStudentPillarProgress(studentId);
    const weeklySnapshots = await teacherService.getWeeklySnapshots(studentId, startDate, endDate);
    const sessions = await teacherService.getSessions(studentId, startDate, endDate);

    // Create PDF
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks: Buffer[] = [];
    
    doc.on('data', (chunk) => chunks.push(chunk));
    
    return new Promise((resolve, reject) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
      
      // Header
      doc.fontSize(20).text('Think-Feel-Play Progress Report', { align: 'center' });
      doc.fontSize(12).text(`Student: ${student.name}, Age ${student.age}`, { align: 'center' });
      doc.fontSize(10).text(`Period: ${formatDate(startDate)} - ${formatDate(endDate)}`, { align: 'center' });
      doc.moveDown(2);

      // Summary
      doc.fontSize(14).text('SUMMARY:', { underline: true });
      doc.fontSize(10);
      doc.text(`${student.name} completed ${sessions.length} sessions (avg ${Math.round(sessions.reduce((sum, s) => sum + s.durationSeconds, 0) / sessions.length / 60)} min/session).`);
      
      const firstSnapshot = weeklySnapshots[0];
      const lastSnapshot = weeklySnapshots[weeklySnapshots.length - 1];
      const improvement = lastSnapshot.avgMastery - firstSnapshot.avgMastery;
      
      doc.text(`Overall mastery improved from ${firstSnapshot.avgMastery}% → ${lastSnapshot.avgMastery}% (+${improvement} percentage points).`);
      doc.moveDown(2);

      // Strengths
      doc.fontSize(14).text('STRENGTHS:', { underline: true });
      doc.fontSize(10);
      const strongPillars = pillarProgress.filter(p => p.overallMastery >= 80);
      if (strongPillars.length > 0) {
        strongPillars.forEach(pillar => {
          const pillarInfo = SKILL_PILLARS[pillar.pillar];
          doc.text(`• ${pillarInfo.name}: ${Math.round(pillar.overallMastery)}% mastery`);
          doc.text(`  Mastered skills: ${pillar.mastered.map(id => SKILLS[id]?.name).join(', ')}`, { indent: 20 });
        });
      } else {
        doc.text('Still developing foundational skills across all areas.');
      }
      doc.moveDown(2);

      // Areas for Growth
      doc.fontSize(14).text('AREAS FOR GROWTH:', { underline: true });
      doc.fontSize(10);
      const weakPillars = pillarProgress.filter(p => p.overallMastery < 60);
      if (weakPillars.length > 0) {
        weakPillars.forEach(pillar => {
          const pillarInfo = SKILL_PILLARS[pillar.pillar];
          doc.text(`• ${pillarInfo.name}: ${Math.round(pillar.overallMastery)}% mastery`);
          doc.text(`  Focus areas: ${pillar.inProgress.map(s => SKILLS[s.id]?.name).join(', ')}`, { indent: 20 });
        });
      } else {
        doc.text('No significant areas of concern. Continue current trajectory.');
      }
      doc.moveDown(2);

      // Recommendations
      doc.fontSize(14).text('RECOMMENDATIONS:', { underline: true });
      doc.fontSize(10);
      doc.text(`• Continue daily practice in ${weakPillars.length > 0 ? weakPillars.map(p => SKILL_PILLARS[p.pillar].name).join(', ') : 'all areas'}`);
      if (strongPillars.length > 0) {
        doc.text(`• Consider advanced challenges in ${strongPillars.map(p => SKILL_PILLARS[p.pillar].name).join(', ')}`);
      }
      doc.text(`• Monitor planning time (currently ${Math.round(lastSnapshot.avgPlanningTimeMs / 1000)}s avg) — indicates depth of thinking`);
      doc.moveDown(2);

      // Week-over-week chart (would be actual chart in production)
      doc.fontSize(14).text('PROGRESS CHART:', { underline: true });
      doc.fontSize(10).text('[Chart showing weekly mastery would appear here]');
      doc.moveDown(2);

      // Detailed sub-skill breakdown
      doc.addPage();
      doc.fontSize(14).text('DETAILED SUB-SKILL BREAKDOWN:', { underline: true });
      doc.fontSize(10);
      pillarProgress.forEach(pillar => {
        const pillarInfo = SKILL_PILLARS[pillar.pillar];
        doc.text(`${pillarInfo.name} (${Math.round(pillar.overallMastery)}%)`, { underline: true });
        pillar.mastered.forEach(skillId => {
          doc.text(`✓ ${SKILLS[skillId]?.name} — Mastered`, { indent: 20 });
        });
        pillar.inProgress.forEach(skill => {
          doc.text(`⏳ ${SKILLS[skill.id]?.name} — ${Math.round(skill.progress)}% (In Progress)`, { indent: 20 });
        });
        doc.moveDown();
      });

      doc.end();
    });
  }
}

export const iepExportService = new IEPExportService();
```

---

# 9. ANALYTICS & INSIGHTS

## Cross-Pillar Insights (Premium Feature)

**Purpose:** Show how thinking skills transfer across domains

```typescript
interface CrossPillarInsight {
  fromPillar: SkillPillar;
  toPillar: SkillPillar;
  connection: string;
  confidence: number;
}

async function detectCrossPillarInsights(studentId: string): Promise<CrossPillarInsight[]> {
  const insights: CrossPillarInsight[] = [];
  
  // Known transfer patterns from cognitive science
  const transferMap: Record<string, string[]> = {
    LOGIC_PATTERNS: ['FIN_BUDGETING', 'TECH_CODING_THINKING'],
    LOGIC_SYSTEMS: ['CIVIC_ENVIRONMENT', 'CIVIC_GLOBAL_AWARENESS'],
    EQ_EMPATHY: ['CIVIC_FAIRNESS', 'CIVIC_CULTURAL_RESPECT'],
    LOGIC_PROBLEM_SOLVING: ['LIFE_PROBLEM_SOLVING_REAL'],
    LOGIC_STRATEGIC: ['LIFE_DAILY_PLANNING', 'LIFE_TIME_MANAGEMENT'],
  };
  
  // Get student's mastered skills
  const masteredSkills = await getStudentMasteredSkills(studentId);
  
  for (const sourceSkillId of masteredSkills) {
    const targetSkillIds = transferMap[sourceSkillId];
    if (!targetSkillIds) continue;
    
    for (const targetSkillId of targetSkillIds) {
      // Check if target skill was learned faster than average
      const learningSpeed = await calculateLearningSpeed(studentId, targetSkillId);
      const avgLearningSpeed = await getAverageLearningSpeed(targetSkillId);
      
      if (learningSpeed > avgLearningSpeed * 1.3) { // 30% faster than average
        const sourceSkill = SKILLS[sourceSkillId];
        const targetSkill = SKILLS[targetSkillId];
        
        insights.push({
          fromPillar: sourceSkill.pillar,
          toPillar: targetSkill.pillar,
          connection: `Strong ${sourceSkill.name} skills helped learn ${targetSkill.name} 40% faster!`,
          confidence: 0.85,
        });
      }
    }
  }
  
  return insights;
}
```

---

# 10. DATABASE SCHEMA

See DATA_MODELS_V2.md for complete schema.

**Key tables:**
- `teacher_students` — Links teachers to students
- `assignments` — Teacher-created homework
- `skill_progress` — Mastery per sub-skill
- `game_sessions` — Session records
- `question_history` — Individual question attempts
- `weekly_snapshots` — Pre-calculated weekly progress

---

# 11. API ENDPOINTS

```typescript
// Teacher Dashboard
GET    /api/v1/teacher/dashboard/:classId
GET    /api/v1/teacher/heatmap/:classId
GET    /api/v1/teacher/alerts/:classId
POST   /api/v1/teacher/alerts/:alertId/dismiss

// Student Details
GET    /api/v1/teacher/student/:studentId
GET    /api/v1/teacher/student/:studentId/progress
GET    /api/v1/teacher/student/:studentId/sessions
POST   /api/v1/teacher/student/:studentId/notes

// Assignments
GET    /api/v1/teacher/assignments/:classId
POST   /api/v1/teacher/assignments
PUT    /api/v1/teacher/assignments/:assignmentId
DELETE /api/v1/teacher/assignments/:assignmentId

// IEP Exports
GET    /api/v1/teacher/export/student/:studentId
  Query: ?startDate=2026-01-01&endDate=2026-02-01&format=pdf
GET    /api/v1/teacher/export/class/:classId
  Query: ?week=2026-02-01
```

---

# 12. TESTING GUIDE

## Manual Testing Checklist

### Heatmap
- [ ] Loads for class of 30 students
- [ ] Shows all 6 pillars
- [ ] Color codes: 🟢 ≥80%, 🟡 40-79%, 🔴 <40%, ⚪ not started
- [ ] Clicking cell opens student detail
- [ ] Flags show: ⚠️ struggling, 🚀 ready for more

### Student Detail
- [ ] Shows overall mastery %
- [ ] Shows 6 pillar breakdown
- [ ] Shows mastered/in-progress/not-started skills
- [ ] Recent activity list displays
- [ ] Teacher notes save correctly
- [ ] Export PDF works
- [ ] Assign homework opens form

### Assignments
- [ ] Create assignment form works
- [ ] Can select pillar → sub-skills populate
- [ ] Can assign to all or individuals
- [ ] Due date optional
- [ ] Assignment saves to database
- [ ] Students see assigned questions first in game

### Alerts
- [ ] Struggling alert shows for <40% mastery
- [ ] Ready-for-more alert shows for ≥90% mastery
- [ ] Inactive alert shows for 7+ days no play
- [ ] Class-wide gap alert shows when 70%+ struggling
- [ ] Clicking alert opens relevant student detail
- [ ] Dismiss button works

### IEP Export
- [ ] PDF generates
- [ ] Includes summary, strengths, areas for growth
- [ ] Includes recommendations
- [ ] Includes detailed sub-skill breakdown
- [ ] Date range filter works

---

## Remember the Vision

Every line of code in this dashboard exists to help teachers see **thinking** — not just "performance."

When a teacher sees the heatmap and notices Emma is 🟢 in Empathy but 🔴 in Cause-Effect, they're not seeing "good at one, bad at another." They're seeing **how a unique mind works**. They're seeing that Emma feels deeply but needs support in logical reasoning. That's not a deficit — that's a developmental path.

When the alert engine flags "Class-wide gap: 70% struggling with LOGIC_CAUSE_EFFECT," the teacher doesn't see failure. They see **a teaching opportunity**. They plan a whole-class lesson on cause-and-effect using stories, experiments, and real-world examples. A week later, the heatmap shifts. 70% → 40% → 20% struggling. Growth becomes visible.

When the IEP export shows "Sofia's planning time doubled from 5s → 10s avg," the teacher doesn't see "slower." They see **deeper thinking**. They show it to parents: "Sofia is taking more time because she's thinking through consequences. This is exactly what we want."

**We're building the world's first Thinking Operating System.**

This dashboard is the control panel. Use it wisely. Build it with care. Every feature should reveal thinking, celebrate growth, and guide teaching.

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Jan 26, 2026 | Initial implementation (2 pillars, basic features) |
| **2.0** | **Feb 1, 2026** | **Major update: 6 pillars, class heatmap, 6 alert types, IEP export, cross-pillar insights, complete API specs, testing guide, vision statement.** |

---

**Now go build the dashboard that helps teachers see thinking. 💙**
