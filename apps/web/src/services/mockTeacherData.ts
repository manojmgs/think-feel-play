/**
 * Mock Teacher Data Service
 *
 * Provides realistic demo data for Teacher Dashboard.
 * This data simulates what would come from Firebase in production.
 */

import { GameResult } from './ruleEngine';
import { MOCK_STUDENTS, type RealisticStudent } from './realisticMockData';
import { generateGameResultsFromStudent } from './mockDataConverter';

// Types
export interface TeacherProfile {
  id: string;
  name: string;
  email: string;
  institutionName: string;
  institutionId: string;
  classes: ClassInfo[];
  aiCredits: number;
  plan: 'free' | 'basic' | 'premium';
}

export interface ClassInfo {
  id: string;
  name: string;
  grade: string;
  studentCount: number;
  createdAt: Date;
}

export interface StudentProfile {
  id: string;
  name: string;
  avatar: string;
  age: number;
  grade: string;
  group?: string;
  parentEmail?: string;
  parentConsentGiven: boolean;
  dataSharedWithTeacher: boolean;
  enrolledAt: Date;
  lastActivity: Date;
}

export interface StudentWithMetrics extends StudentProfile {
  gameResults: GameResult[];
  metrics: {
    cognitiveScore: number;
    eqScore: number;
    logicScore: number;
    behavioralScore: number;
    overallScore: number;
    trend: 'improving' | 'stable' | 'declining';
    sessionsThisWeek: number;
    avgTimePerSession: number; // minutes
    streakDays: number;
  };
  status: 'on-track' | 'needs-help' | 'expert' | 'at-risk';
  assignments: AssignmentProgress[];
}

export interface AssignmentProgress {
  assignmentId: string;
  assignmentTitle: string;
  completed: boolean;
  completedAt?: Date;
  score?: number;
  attempts: number;
}

export interface Assignment {
  id: string;
  title: string;
  description?: string;
  gameId: string;
  gameName: string;
  gameType: 'logic' | 'eq' | 'cognitive' | 'creative';
  createdAt: Date;
  dueDate: Date;
  assignedTo: {
    type: 'all' | 'group' | 'individuals';
    groupName?: string;
    studentIds?: string[];
  };
  status: 'draft' | 'active' | 'completed' | 'overdue';
  completions: CompletionRecord[];
  isRecitationTask?: boolean; // For poem/video tasks
}

export interface CompletionRecord {
  studentId: string;
  studentName: string;
  completedAt: Date;
  score: number;
  timeSpent: number; // seconds
  attempts: number;
  videoSubmission?: VideoSubmission;
}

export interface VideoSubmission {
  id: string;
  studentId: string;
  assignmentId: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: number; // seconds
  submittedAt: Date;
  status: 'pending' | 'reviewed' | 'feedback-given';
  teacherFeedback?: string;
  aiAnalysis?: AIVideoAnalysis;
}

export interface AIVideoAnalysis {
  pronunciation: number; // 0-100
  fluency: number;
  expression: number;
  confidence: number;
  suggestions: string[];
}

// ============ MOCK DATA GENERATORS ============

const FIRST_NAMES = [
  'Aarav', 'Aanya', 'Arjun', 'Diya', 'Ishaan', 'Kavya', 'Reyansh', 'Saanvi',
  'Vihaan', 'Ananya', 'Advait', 'Aisha', 'Kabir', 'Myra', 'Shaurya', 'Pari',
  'Ayaan', 'Navya', 'Vivaan', 'Amaira', 'Atharv', 'Kiara', 'Rudra', 'Sara',
  'Mohammed', 'Fatima', 'Omar', 'Layla', 'Hassan', 'Zara', 'Ali', 'Noor',
  'Emma', 'Liam', 'Olivia', 'Noah', 'Sophia', 'Lucas', 'Mia', 'Oliver'
];

const AVATARS = ['👦', '👧', '👦🏻', '👧🏻', '👦🏼', '👧🏼', '👦🏽', '👧🏽', '👦🏾', '👧🏾', '👦🏿', '👧🏿'];

const GROUPS = ['Advanced Learners', 'Visual Learners', 'Needs Support', 'Kinesthetic Group', 'Independent'];

const GAME_TYPES: GameResult['gameType'][] = ['tower-of-hanoi', 'logic-puzzle', 'eq-scenario', 'pattern-recognition'];

function randomFromArray<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateGameResults(studentId: string, count: number, skillLevel: 'low' | 'medium' | 'high'): GameResult[] {
  const scoreRanges = {
    low: [25, 55] as [number, number],
    medium: [50, 80] as [number, number],
    high: [75, 98] as [number, number],
  };

  const range = scoreRanges[skillLevel];
  const results: GameResult[] = [];

  for (let i = 0; i < count; i++) {
    const daysAgo = count - i;
    const score = randomBetween(range[0], range[1]);

    results.push({
      id: `${studentId}-result-${i}`,
      childId: studentId,
      timestamp: Date.now() - daysAgo * 24 * 60 * 60 * 1000,
      environment: Math.random() > 0.6 ? 'classroom' : 'home',
      gameType: randomFromArray(GAME_TYPES),
      gameId: `game-${randomBetween(1, 10)}`,
      difficulty: randomFromArray(['easy', 'medium', 'hard']),
      score,
      accuracy: score / 100,
      timeSpentSeconds: randomBetween(60, 300),
      totalAttempts: randomBetween(1, 5),
      correctAttempts: randomBetween(1, 4),
      hintsUsed: randomBetween(0, 3),
      completedSession: Math.random() > 0.15,
    });
  }

  return results;
}

function determineStatus(metrics: StudentWithMetrics['metrics']): StudentWithMetrics['status'] {
  const score = metrics.overallScore;
  const trend = metrics.trend;

  if (score >= 80 && trend !== 'declining') return 'expert';
  if (score >= 60 && trend !== 'declining') return 'on-track';
  if (score >= 40 || trend === 'improving') return 'needs-help';
  return 'at-risk';
}

function generateStudentMetrics(gameResults: GameResult[]): StudentWithMetrics['metrics'] {
  if (gameResults.length === 0) {
    return {
      cognitiveScore: 0,
      eqScore: 0,
      logicScore: 0,
      behavioralScore: 0,
      overallScore: 0,
      trend: 'stable',
      sessionsThisWeek: 0,
      avgTimePerSession: 0,
      streakDays: 0,
    };
  }

  const avgScore = Math.round(
    gameResults.reduce((sum, r) => sum + r.score, 0) / gameResults.length
  );

  // Calculate trend from last 7 games
  const recentGames = gameResults.slice(-7);
  const olderGames = gameResults.slice(-14, -7);

  let trend: 'improving' | 'stable' | 'declining' = 'stable';
  if (olderGames.length > 0) {
    const recentAvg = recentGames.reduce((s, r) => s + r.score, 0) / recentGames.length;
    const olderAvg = olderGames.reduce((s, r) => s + r.score, 0) / olderGames.length;
    const diff = recentAvg - olderAvg;
    if (diff > 5) trend = 'improving';
    else if (diff < -5) trend = 'declining';
  }

  // Sessions this week
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const sessionsThisWeek = gameResults.filter(r => r.timestamp > weekAgo).length;

  // Average time
  const avgTimePerSession = Math.round(
    gameResults.reduce((sum, r) => sum + r.timeSpentSeconds, 0) / gameResults.length / 60
  );

  // Streak (simplified)
  const streakDays = randomBetween(0, 14);

  // Score variations
  const cognitiveScore = Math.min(100, Math.max(0, avgScore + randomBetween(-10, 10)));
  const eqScore = Math.min(100, Math.max(0, avgScore + randomBetween(-15, 15)));
  const logicScore = Math.min(100, Math.max(0, avgScore + randomBetween(-8, 12)));
  const behavioralScore = Math.min(100, Math.max(0, avgScore + randomBetween(-5, 10)));

  return {
    cognitiveScore,
    eqScore,
    logicScore,
    behavioralScore,
    overallScore: Math.round((cognitiveScore + eqScore + logicScore + behavioralScore) / 4),
    trend,
    sessionsThisWeek,
    avgTimePerSession,
    streakDays,
  };
}

// ============ MOCK DATA INSTANCES ============

/**
 * Convert RealisticStudent to StudentWithMetrics format
 */
function convertRealisticStudentToTeacherFormat(student: RealisticStudent): StudentWithMetrics {
  const gameResults = generateGameResultsFromStudent(student);
  
  return {
    id: student.id,
    name: student.name,
    avatar: student.avatar,
    age: student.age,
    grade: student.grade,
    group: student.group,
    parentEmail: student.parentEmail,
    parentConsentGiven: student.consentStatus === 'granted',
    dataSharedWithTeacher: student.consentStatus === 'granted',
    enrolledAt: student.enrolledAt,
    lastActivity: student.lastActivity,
    gameResults,
    metrics: {
      cognitiveScore: student.cognitiveScore,
      eqScore: student.eqScore,
      logicScore: student.logicScore,
      behavioralScore: student.behavioralScore,
      overallScore: student.overallScore,
      trend: student.trend,
      sessionsThisWeek: student.sessionsThisWeek,
      avgTimePerSession: student.avgTimePerSession,
      streakDays: student.streakDays,
    },
    status: student.status,
    assignments: [], // Will be populated based on assignments
  };
}

export function generateMockStudents(count: number = 25): StudentWithMetrics[] {
  // Use the first 'count' students from MOCK_STUDENTS
  return MOCK_STUDENTS.slice(0, count).map(convertRealisticStudentToTeacherFormat);
}

export function generateMockAssignments(students: StudentWithMetrics[]): Assignment[] {
  const games = [
    { id: 'hanoi-1', name: 'Tower of Hanoi - Level 1', type: 'logic' as const },
    { id: 'hanoi-2', name: 'Tower of Hanoi - Level 2', type: 'logic' as const },
    { id: 'hanoi-3', name: 'Tower of Hanoi - Level 3', type: 'logic' as const },
    { id: 'santa-easy', name: "Santa's Delivery - Easy", type: 'logic' as const },
    { id: 'santa-medium', name: "Santa's Delivery - Medium", type: 'logic' as const },
    { id: 'eq-explorer', name: 'Emotion Explorer', type: 'eq' as const },
    { id: 'eq-empathy', name: 'Empathy Challenge', type: 'eq' as const },
    { id: 'pattern-1', name: 'Pattern Master', type: 'cognitive' as const },
    { id: 'poem-twinkle', name: 'Poem: Twinkle Twinkle', type: 'creative' as const, isRecitation: true },
    { id: 'poem-rainbow', name: 'Poem: Rainbow Colors', type: 'creative' as const, isRecitation: true },
  ];

  const assignments: Assignment[] = [];

  // Create 6-8 assignments with varying statuses
  const assignmentConfigs = [
    { daysAgo: 15, dueDaysAgo: 5, status: 'completed' as const },
    { daysAgo: 10, dueDaysAgo: 0, status: 'active' as const },
    { daysAgo: 7, dueDaysFromNow: 3, status: 'active' as const },
    { daysAgo: 5, dueDaysFromNow: 5, status: 'active' as const },
    { daysAgo: 3, dueDaysFromNow: 7, status: 'active' as const },
    { daysAgo: 1, dueDaysFromNow: 10, status: 'active' as const },
  ];

  assignmentConfigs.forEach((config, index) => {
    const game = games[index % games.length];
    const dueDate = config.dueDaysFromNow
      ? new Date(Date.now() + config.dueDaysFromNow * 24 * 60 * 60 * 1000)
      : new Date(Date.now() - (config.dueDaysAgo || 0) * 24 * 60 * 60 * 1000);

    const assignedType = randomFromArray(['all', 'all', 'group', 'individuals']) as 'all' | 'group' | 'individuals';
    let assignedTo: Assignment['assignedTo'];

    if (assignedType === 'all') {
      assignedTo = { type: 'all' };
    } else if (assignedType === 'group') {
      assignedTo = { type: 'group', groupName: randomFromArray(GROUPS) };
    } else {
      const selectedIds = students.slice(0, randomBetween(3, 8)).map(s => s.id);
      assignedTo = { type: 'individuals', studentIds: selectedIds };
    }

    // Generate completions
    const completions: CompletionRecord[] = [];
    const targetStudents = assignedTo.type === 'all'
      ? students
      : assignedTo.type === 'group'
        ? students.filter(s => s.group === assignedTo.groupName)
        : students.filter(s => assignedTo.studentIds?.includes(s.id));

    const completionRate = config.status === 'completed' ? 0.9 : randomBetween(30, 70) / 100;
    const studentsToComplete = Math.floor(targetStudents.length * completionRate);

    targetStudents.slice(0, studentsToComplete).forEach(student => {
      completions.push({
        studentId: student.id,
        studentName: student.name,
        completedAt: new Date(Date.now() - randomBetween(0, config.daysAgo) * 24 * 60 * 60 * 1000),
        score: student.metrics.overallScore + randomBetween(-10, 10),
        timeSpent: randomBetween(120, 600),
        attempts: randomBetween(1, 3),
        videoSubmission: game.type === 'creative' ? {
          id: `video-${student.id}-${index}`,
          studentId: student.id,
          assignmentId: `assignment-${index + 1}`,
          videoUrl: `https://example.com/videos/${student.id}/${index}.mp4`,
          duration: randomBetween(30, 120),
          submittedAt: new Date(Date.now() - randomBetween(0, 3) * 24 * 60 * 60 * 1000),
          status: randomFromArray(['pending', 'reviewed', 'feedback-given']),
        } : undefined,
      });
    });

    assignments.push({
      id: `assignment-${index + 1}`,
      title: `${game.name} - Week ${Math.ceil((index + 1) / 2)}`,
      description: `Complete the ${game.name} challenge and demonstrate your ${game.type} skills.`,
      gameId: game.id,
      gameName: game.name,
      gameType: game.type,
      createdAt: new Date(Date.now() - config.daysAgo * 24 * 60 * 60 * 1000),
      dueDate,
      assignedTo,
      status: config.status,
      completions,
      isRecitationTask: game.type === 'creative',
    });
  });

  return assignments;
}

export function generateMockTeacherData(): {
  teacher: TeacherProfile;
  students: StudentWithMetrics[];
  assignments: Assignment[];
  classPulse: { struggling: number; excelling: number; avgTimeMinutes: number };
} {
  const students = generateMockStudents(25);
  const assignments = generateMockAssignments(students);

  // Link assignments to students
  students.forEach(student => {
    student.assignments = assignments
      .filter(a => {
        if (a.assignedTo.type === 'all') return true;
        if (a.assignedTo.type === 'group') return student.group === a.assignedTo.groupName;
        return a.assignedTo.studentIds?.includes(student.id);
      })
      .map(a => ({
        assignmentId: a.id,
        assignmentTitle: a.title,
        completed: a.completions.some(c => c.studentId === student.id),
        completedAt: a.completions.find(c => c.studentId === student.id)?.completedAt,
        score: a.completions.find(c => c.studentId === student.id)?.score,
        attempts: a.completions.find(c => c.studentId === student.id)?.attempts || 0,
      }));
  });

  const classPulse = {
    struggling: students.filter(s => s.status === 'at-risk' || s.status === 'needs-help').length,
    excelling: students.filter(s => s.status === 'expert').length,
    avgTimeMinutes: Math.round(
      students.reduce((sum, s) => sum + s.metrics.avgTimePerSession, 0) / students.length
    ),
  };

  return {
    teacher: {
      id: 'teacher-001',
      name: 'Ms. Priya Sharma',
      email: 'priya.sharma@stmarys.edu',
      institutionName: "St. Mary's International School",
      institutionId: 'inst-001',
      classes: [
        { id: 'class-1', name: 'Grade 5-B', grade: '5', studentCount: students.length, createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
        { id: 'class-2', name: 'Grade 4-A', grade: '4', studentCount: 22, createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
      ],
      aiCredits: 150,
      plan: 'basic',
    },
    students,
    assignments,
    classPulse,
  };
}

// Singleton instance for consistent data across components
let mockDataInstance: ReturnType<typeof generateMockTeacherData> | null = null;

export function getMockTeacherData() {
  if (!mockDataInstance) {
    mockDataInstance = generateMockTeacherData();
  }
  return mockDataInstance;
}

export function refreshMockData() {
  mockDataInstance = generateMockTeacherData();
  return mockDataInstance;
}
