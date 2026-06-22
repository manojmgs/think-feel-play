/**
 * Comprehensive Mock Data for Teacher Dashboard Demo
 *
 * Provides realistic, consistent data across all 6 tabs:
 * 1. Students - 25 realistic students with varied metrics
 * 2. Assign - 10+ assignments with completion data
 * 3. Compete - 5 competitions with results
 * 4. Data - Home vs Classroom data with consent statuses
 * 5. Stats - Analytics data
 * 6. Reports - Export-ready data
 *
 * This data simulates a real Grade 5-B class at St. Mary's International School
 */

// ============ STUDENT DATA ============

export interface RealisticStudent {
  id: string;
  name: string;
  avatar: string;
  age: number;
  grade: string;
  group: string;
  parentEmail: string;
  parentName: string;
  enrolledAt: Date;
  lastActivity: Date;

  // Metrics
  cognitiveScore: number;
  eqScore: number;
  logicScore: number;
  behavioralScore: number;
  overallScore: number;
  trend: 'improving' | 'stable' | 'declining';
  status: 'on-track' | 'needs-help' | 'expert' | 'at-risk';

  // Activity
  sessionsThisWeek: number;
  totalGamesPlayed: number;
  avgTimePerSession: number;
  streakDays: number;

  // Consent
  consentStatus: 'granted' | 'pending' | 'denied' | 'not-requested';
  homeDataAvailable: boolean;

  // Home vs Classroom metrics
  homeMetrics?: {
    gamesPlayed: number;
    avgScore: number;
    totalTime: number;
  };
  classroomMetrics?: {
    gamesPlayed: number;
    avgScore: number;
    totalTime: number;
  };
}

export const MOCK_STUDENTS: RealisticStudent[] = [
  {
    id: 'student-001',
    name: 'Aarav Sharma',
    avatar: '👦🏽',
    age: 10,
    grade: '5-B',
    group: 'Advanced Learners',
    parentEmail: 'sharma.parents@email.com',
    parentName: 'Priya Sharma',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    cognitiveScore: 88,
    eqScore: 75,
    logicScore: 92,
    behavioralScore: 85,
    overallScore: 85,
    trend: 'improving',
    status: 'expert',
    sessionsThisWeek: 8,
    totalGamesPlayed: 145,
    avgTimePerSession: 22,
    streakDays: 12,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 95, avgScore: 82, totalTime: 1240 },
    classroomMetrics: { gamesPlayed: 50, avgScore: 90, totalTime: 680 },
  },
  {
    id: 'student-002',
    name: 'Emma Wilson',
    avatar: '👧🏼',
    age: 10,
    grade: '5-B',
    group: 'Visual Learners',
    parentEmail: 'wilson.family@email.com',
    parentName: 'Sarah Wilson',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
    cognitiveScore: 72,
    eqScore: 88,
    logicScore: 68,
    behavioralScore: 90,
    overallScore: 80,
    trend: 'stable',
    status: 'on-track',
    sessionsThisWeek: 5,
    totalGamesPlayed: 98,
    avgTimePerSession: 18,
    streakDays: 5,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 62, avgScore: 78, totalTime: 890 },
    classroomMetrics: { gamesPlayed: 36, avgScore: 82, totalTime: 520 },
  },
  {
    id: 'student-003',
    name: 'Mohammed Ali',
    avatar: '👦🏽',
    age: 11,
    grade: '5-B',
    group: 'Independent',
    parentEmail: 'ali.family@email.com',
    parentName: 'Fatima Ali',
    enrolledAt: new Date('2025-09-01'),
    lastActivity: new Date(), // Today
    cognitiveScore: 78,
    eqScore: 82,
    logicScore: 75,
    behavioralScore: 88,
    overallScore: 81,
    trend: 'improving',
    status: 'on-track',
    sessionsThisWeek: 6,
    totalGamesPlayed: 112,
    avgTimePerSession: 20,
    streakDays: 8,
    consentStatus: 'pending',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 42, avgScore: 79, totalTime: 610 },
  },
  {
    id: 'student-004',
    name: 'Sophia Chen',
    avatar: '👧🏻',
    age: 10,
    grade: '5-B',
    group: 'Advanced Learners',
    parentEmail: 'chen.family@email.com',
    parentName: 'Mei Chen',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    cognitiveScore: 95,
    eqScore: 90,
    logicScore: 98,
    behavioralScore: 92,
    overallScore: 94,
    trend: 'stable',
    status: 'expert',
    sessionsThisWeek: 10,
    totalGamesPlayed: 189,
    avgTimePerSession: 25,
    streakDays: 21,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 120, avgScore: 94, totalTime: 1680 },
    classroomMetrics: { gamesPlayed: 69, avgScore: 96, totalTime: 890 },
  },
  {
    id: 'student-005',
    name: 'Arjun Patel',
    avatar: '👦🏽',
    age: 10,
    grade: '5-B',
    group: 'Needs Support',
    parentEmail: 'patel.home@email.com',
    parentName: 'Raj Patel',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    cognitiveScore: 45,
    eqScore: 52,
    logicScore: 38,
    behavioralScore: 55,
    overallScore: 48,
    trend: 'declining',
    status: 'at-risk',
    sessionsThisWeek: 2,
    totalGamesPlayed: 34,
    avgTimePerSession: 12,
    streakDays: 0,
    consentStatus: 'denied',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 28, avgScore: 45, totalTime: 280 },
  },
  {
    id: 'student-006',
    name: 'Olivia Brown',
    avatar: '👧🏼',
    age: 10,
    grade: '5-B',
    group: 'Visual Learners',
    parentEmail: 'brown.home@email.com',
    parentName: 'Michael Brown',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    cognitiveScore: 65,
    eqScore: 78,
    logicScore: 62,
    behavioralScore: 72,
    overallScore: 69,
    trend: 'improving',
    status: 'on-track',
    sessionsThisWeek: 4,
    totalGamesPlayed: 76,
    avgTimePerSession: 16,
    streakDays: 3,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 45, avgScore: 66, totalTime: 540 },
    classroomMetrics: { gamesPlayed: 31, avgScore: 72, totalTime: 420 },
  },
  {
    id: 'student-007',
    name: 'Kabir Singh',
    avatar: '👦🏽',
    age: 11,
    grade: '5-B',
    group: 'Kinesthetic Group',
    parentEmail: 'singh.family@email.com',
    parentName: 'Anika Singh',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    cognitiveScore: 70,
    eqScore: 65,
    logicScore: 72,
    behavioralScore: 60,
    overallScore: 67,
    trend: 'stable',
    status: 'on-track',
    sessionsThisWeek: 5,
    totalGamesPlayed: 89,
    avgTimePerSession: 15,
    streakDays: 4,
    consentStatus: 'not-requested',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 35, avgScore: 68, totalTime: 480 },
  },
  {
    id: 'student-008',
    name: 'Zara Ahmed',
    avatar: '👧🏽',
    age: 10,
    grade: '5-B',
    group: 'Advanced Learners',
    parentEmail: 'ahmed.home@email.com',
    parentName: 'Hassan Ahmed',
    enrolledAt: new Date('2025-09-10'),
    lastActivity: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    cognitiveScore: 85,
    eqScore: 92,
    logicScore: 80,
    behavioralScore: 95,
    overallScore: 88,
    trend: 'improving',
    status: 'expert',
    sessionsThisWeek: 7,
    totalGamesPlayed: 134,
    avgTimePerSession: 20,
    streakDays: 14,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 88, avgScore: 86, totalTime: 1120 },
    classroomMetrics: { gamesPlayed: 46, avgScore: 91, totalTime: 620 },
  },
  {
    id: 'student-009',
    name: 'Lucas Martinez',
    avatar: '👦🏽',
    age: 10,
    grade: '5-B',
    group: 'Needs Support',
    parentEmail: 'martinez.family@email.com',
    parentName: 'Maria Martinez',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    cognitiveScore: 52,
    eqScore: 48,
    logicScore: 55,
    behavioralScore: 45,
    overallScore: 50,
    trend: 'declining',
    status: 'needs-help',
    sessionsThisWeek: 3,
    totalGamesPlayed: 45,
    avgTimePerSession: 14,
    streakDays: 1,
    consentStatus: 'pending',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 32, avgScore: 50, totalTime: 340 },
  },
  {
    id: 'student-010',
    name: 'Aisha Khan',
    avatar: '👧🏽',
    age: 10,
    grade: '5-B',
    group: 'Visual Learners',
    parentEmail: 'khan.home@email.com',
    parentName: 'Imran Khan',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(), // Today
    cognitiveScore: 75,
    eqScore: 80,
    logicScore: 70,
    behavioralScore: 82,
    overallScore: 77,
    trend: 'improving',
    status: 'on-track',
    sessionsThisWeek: 6,
    totalGamesPlayed: 102,
    avgTimePerSession: 18,
    streakDays: 7,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 65, avgScore: 74, totalTime: 780 },
    classroomMetrics: { gamesPlayed: 37, avgScore: 80, totalTime: 490 },
  },
  {
    id: 'student-011',
    name: 'Noah Johnson',
    avatar: '👦🏼',
    age: 11,
    grade: '5-B',
    group: 'Independent',
    parentEmail: 'johnson.family@email.com',
    parentName: 'David Johnson',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    cognitiveScore: 82,
    eqScore: 76,
    logicScore: 85,
    behavioralScore: 78,
    overallScore: 80,
    trend: 'stable',
    status: 'on-track',
    sessionsThisWeek: 5,
    totalGamesPlayed: 95,
    avgTimePerSession: 19,
    streakDays: 6,
    consentStatus: 'not-requested',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 40, avgScore: 81, totalTime: 560 },
  },
  {
    id: 'student-012',
    name: 'Myra Gupta',
    avatar: '👧🏽',
    age: 10,
    grade: '5-B',
    group: 'Advanced Learners',
    parentEmail: 'gupta.home@email.com',
    parentName: 'Sunita Gupta',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 30 * 60 * 1000), // 30 mins ago
    cognitiveScore: 90,
    eqScore: 85,
    logicScore: 88,
    behavioralScore: 90,
    overallScore: 88,
    trend: 'improving',
    status: 'expert',
    sessionsThisWeek: 9,
    totalGamesPlayed: 156,
    avgTimePerSession: 23,
    streakDays: 18,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 100, avgScore: 88, totalTime: 1340 },
    classroomMetrics: { gamesPlayed: 56, avgScore: 92, totalTime: 720 },
  },
  {
    id: 'student-013',
    name: 'Ethan Williams',
    avatar: '👦🏼',
    age: 10,
    grade: '5-B',
    group: 'Kinesthetic Group',
    parentEmail: 'williams.home@email.com',
    parentName: 'Jennifer Williams',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    cognitiveScore: 68,
    eqScore: 72,
    logicScore: 65,
    behavioralScore: 70,
    overallScore: 69,
    trend: 'stable',
    status: 'on-track',
    sessionsThisWeek: 4,
    totalGamesPlayed: 78,
    avgTimePerSession: 17,
    streakDays: 3,
    consentStatus: 'pending',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 34, avgScore: 67, totalTime: 460 },
  },
  {
    id: 'student-014',
    name: 'Diya Reddy',
    avatar: '👧🏽',
    age: 10,
    grade: '5-B',
    group: 'Visual Learners',
    parentEmail: 'reddy.family@email.com',
    parentName: 'Lakshmi Reddy',
    enrolledAt: new Date('2025-09-05'),
    lastActivity: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    cognitiveScore: 78,
    eqScore: 85,
    logicScore: 72,
    behavioralScore: 88,
    overallScore: 81,
    trend: 'improving',
    status: 'on-track',
    sessionsThisWeek: 6,
    totalGamesPlayed: 108,
    avgTimePerSession: 19,
    streakDays: 9,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 70, avgScore: 79, totalTime: 920 },
    classroomMetrics: { gamesPlayed: 38, avgScore: 84, totalTime: 520 },
  },
  {
    id: 'student-015',
    name: 'Ryan Lee',
    avatar: '👦🏻',
    age: 11,
    grade: '5-B',
    group: 'Needs Support',
    parentEmail: 'lee.home@email.com',
    parentName: 'James Lee',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
    cognitiveScore: 42,
    eqScore: 55,
    logicScore: 40,
    behavioralScore: 48,
    overallScore: 46,
    trend: 'declining',
    status: 'at-risk',
    sessionsThisWeek: 1,
    totalGamesPlayed: 28,
    avgTimePerSession: 10,
    streakDays: 0,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 15, avgScore: 42, totalTime: 180 },
    classroomMetrics: { gamesPlayed: 13, avgScore: 50, totalTime: 150 },
  },
  {
    id: 'student-016',
    name: 'Ananya Iyer',
    avatar: '👧🏽',
    age: 10,
    grade: '5-B',
    group: 'Independent',
    parentEmail: 'iyer.family@email.com',
    parentName: 'Venkat Iyer',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(), // Today
    cognitiveScore: 80,
    eqScore: 82,
    logicScore: 78,
    behavioralScore: 84,
    overallScore: 81,
    trend: 'stable',
    status: 'on-track',
    sessionsThisWeek: 5,
    totalGamesPlayed: 112,
    avgTimePerSession: 18,
    streakDays: 6,
    consentStatus: 'not-requested',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 45, avgScore: 80, totalTime: 590 },
  },
  {
    id: 'student-017',
    name: 'Omar Hassan',
    avatar: '👦🏽',
    age: 10,
    grade: '5-B',
    group: 'Kinesthetic Group',
    parentEmail: 'hassan.home@email.com',
    parentName: 'Layla Hassan',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    cognitiveScore: 72,
    eqScore: 68,
    logicScore: 75,
    behavioralScore: 70,
    overallScore: 71,
    trend: 'improving',
    status: 'on-track',
    sessionsThisWeek: 5,
    totalGamesPlayed: 88,
    avgTimePerSession: 16,
    streakDays: 5,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 55, avgScore: 70, totalTime: 680 },
    classroomMetrics: { gamesPlayed: 33, avgScore: 74, totalTime: 440 },
  },
  {
    id: 'student-018',
    name: 'Isabella Garcia',
    avatar: '👧🏽',
    age: 10,
    grade: '5-B',
    group: 'Visual Learners',
    parentEmail: 'garcia.family@email.com',
    parentName: 'Carlos Garcia',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    cognitiveScore: 76,
    eqScore: 88,
    logicScore: 70,
    behavioralScore: 85,
    overallScore: 80,
    trend: 'stable',
    status: 'on-track',
    sessionsThisWeek: 4,
    totalGamesPlayed: 92,
    avgTimePerSession: 17,
    streakDays: 4,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 58, avgScore: 78, totalTime: 720 },
    classroomMetrics: { gamesPlayed: 34, avgScore: 83, totalTime: 480 },
  },
  {
    id: 'student-019',
    name: 'Vihaan Kapoor',
    avatar: '👦🏽',
    age: 11,
    grade: '5-B',
    group: 'Advanced Learners',
    parentEmail: 'kapoor.home@email.com',
    parentName: 'Neha Kapoor',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    cognitiveScore: 88,
    eqScore: 82,
    logicScore: 90,
    behavioralScore: 85,
    overallScore: 86,
    trend: 'improving',
    status: 'expert',
    sessionsThisWeek: 8,
    totalGamesPlayed: 142,
    avgTimePerSession: 21,
    streakDays: 15,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 92, avgScore: 85, totalTime: 1180 },
    classroomMetrics: { gamesPlayed: 50, avgScore: 89, totalTime: 680 },
  },
  {
    id: 'student-020',
    name: 'Mia Thompson',
    avatar: '👧🏼',
    age: 10,
    grade: '5-B',
    group: 'Needs Support',
    parentEmail: 'thompson.family@email.com',
    parentName: 'Emily Thompson',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
    cognitiveScore: 55,
    eqScore: 62,
    logicScore: 50,
    behavioralScore: 58,
    overallScore: 56,
    trend: 'improving',
    status: 'needs-help',
    sessionsThisWeek: 3,
    totalGamesPlayed: 52,
    avgTimePerSession: 14,
    streakDays: 2,
    consentStatus: 'pending',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 30, avgScore: 55, totalTime: 360 },
  },
  {
    id: 'student-021',
    name: 'Advait Nair',
    avatar: '👦🏽',
    age: 10,
    grade: '5-B',
    group: 'Independent',
    parentEmail: 'nair.home@email.com',
    parentName: 'Sreeja Nair',
    enrolledAt: new Date('2025-09-15'),
    lastActivity: new Date(), // Today
    cognitiveScore: 75,
    eqScore: 78,
    logicScore: 72,
    behavioralScore: 80,
    overallScore: 76,
    trend: 'stable',
    status: 'on-track',
    sessionsThisWeek: 5,
    totalGamesPlayed: 85,
    avgTimePerSession: 17,
    streakDays: 5,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 52, avgScore: 73, totalTime: 640 },
    classroomMetrics: { gamesPlayed: 33, avgScore: 79, totalTime: 460 },
  },
  {
    id: 'student-022',
    name: 'Lily White',
    avatar: '👧🏼',
    age: 10,
    grade: '5-B',
    group: 'Kinesthetic Group',
    parentEmail: 'white.family@email.com',
    parentName: 'Robert White',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    cognitiveScore: 58,
    eqScore: 62,
    logicScore: 52,
    behavioralScore: 55,
    overallScore: 57,
    trend: 'declining',
    status: 'needs-help',
    sessionsThisWeek: 2,
    totalGamesPlayed: 42,
    avgTimePerSession: 12,
    streakDays: 0,
    consentStatus: 'not-requested',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 28, avgScore: 55, totalTime: 320 },
  },
  {
    id: 'student-023',
    name: 'Shaurya Verma',
    avatar: '👦🏽',
    age: 10,
    grade: '5-B',
    group: 'Visual Learners',
    parentEmail: 'verma.home@email.com',
    parentName: 'Amit Verma',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    cognitiveScore: 78,
    eqScore: 80,
    logicScore: 75,
    behavioralScore: 82,
    overallScore: 79,
    trend: 'improving',
    status: 'on-track',
    sessionsThisWeek: 5,
    totalGamesPlayed: 98,
    avgTimePerSession: 18,
    streakDays: 6,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 62, avgScore: 76, totalTime: 780 },
    classroomMetrics: { gamesPlayed: 36, avgScore: 82, totalTime: 510 },
  },
  {
    id: 'student-024',
    name: 'Noor Malik',
    avatar: '👧🏽',
    age: 10,
    grade: '5-B',
    group: 'Advanced Learners',
    parentEmail: 'malik.family@email.com',
    parentName: 'Farhan Malik',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 45 * 60 * 1000), // 45 mins ago
    cognitiveScore: 85,
    eqScore: 88,
    logicScore: 82,
    behavioralScore: 90,
    overallScore: 86,
    trend: 'stable',
    status: 'expert',
    sessionsThisWeek: 7,
    totalGamesPlayed: 128,
    avgTimePerSession: 20,
    streakDays: 11,
    consentStatus: 'granted',
    homeDataAvailable: true,
    homeMetrics: { gamesPlayed: 82, avgScore: 84, totalTime: 1040 },
    classroomMetrics: { gamesPlayed: 46, avgScore: 89, totalTime: 620 },
  },
  {
    id: 'student-025',
    name: 'James Miller',
    avatar: '👦🏼',
    age: 11,
    grade: '5-B',
    group: 'Needs Support',
    parentEmail: 'miller.home@email.com',
    parentName: 'Lisa Miller',
    enrolledAt: new Date('2025-08-15'),
    lastActivity: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    cognitiveScore: 48,
    eqScore: 58,
    logicScore: 45,
    behavioralScore: 52,
    overallScore: 51,
    trend: 'stable',
    status: 'needs-help',
    sessionsThisWeek: 2,
    totalGamesPlayed: 38,
    avgTimePerSession: 12,
    streakDays: 0,
    consentStatus: 'denied',
    homeDataAvailable: false,
    classroomMetrics: { gamesPlayed: 25, avgScore: 48, totalTime: 280 },
  },
];

// ============ ASSIGNMENT DATA ============

export interface MockAssignment {
  id: string;
  title: string;
  description: string;
  type: 'game' | 'poem' | 'task';
  gameId?: string;
  gameName?: string;
  content?: string;
  instructions?: string;
  responseType: 'completion' | 'video' | 'audio' | 'none';
  createdAt: Date;
  dueDate: Date;
  assignedTo: 'all' | string[];
  completions: {
    studentId: string;
    completedAt: Date;
    score: number;
    timeSpent: number;
    attempts: number;
  }[];
}

export const MOCK_ASSIGNMENTS: MockAssignment[] = [
  {
    id: 'assign-001',
    title: 'Tower of Hanoi - Level 3',
    description: 'Complete the 3-disk Tower of Hanoi puzzle to practice logical sequencing.',
    type: 'game',
    gameId: 'tower-of-hanoi',
    gameName: 'Tower of Hanoi',
    responseType: 'completion',
    createdAt: new Date('2026-01-10'),
    dueDate: new Date('2026-01-20'),
    assignedTo: 'all',
    completions: [
      { studentId: 'student-001', completedAt: new Date('2026-01-12'), score: 95, timeSpent: 180, attempts: 1 },
      { studentId: 'student-002', completedAt: new Date('2026-01-14'), score: 78, timeSpent: 240, attempts: 2 },
      { studentId: 'student-004', completedAt: new Date('2026-01-11'), score: 98, timeSpent: 120, attempts: 1 },
      { studentId: 'student-008', completedAt: new Date('2026-01-13'), score: 88, timeSpent: 200, attempts: 1 },
      { studentId: 'student-012', completedAt: new Date('2026-01-12'), score: 92, timeSpent: 160, attempts: 1 },
      { studentId: 'student-019', completedAt: new Date('2026-01-15'), score: 90, timeSpent: 175, attempts: 1 },
    ],
  },
  {
    id: 'assign-002',
    title: 'Twinkle Twinkle Little Star',
    description: 'Recite the poem with expression and record your video.',
    type: 'poem',
    content: `Twinkle, twinkle, little star,
How I wonder what you are!
Up above the world so high,
Like a diamond in the sky.

When the blazing sun is gone,
When he nothing shines upon,
Then you show your little light,
Twinkle, twinkle, all the night.`,
    instructions: 'Read the poem aloud with expression. Try to show the wonder!',
    responseType: 'video',
    createdAt: new Date('2026-01-08'),
    dueDate: new Date('2026-01-22'),
    assignedTo: 'all',
    completions: [
      { studentId: 'student-001', completedAt: new Date('2026-01-10'), score: 85, timeSpent: 120, attempts: 2 },
      { studentId: 'student-004', completedAt: new Date('2026-01-09'), score: 95, timeSpent: 90, attempts: 1 },
      { studentId: 'student-008', completedAt: new Date('2026-01-11'), score: 90, timeSpent: 100, attempts: 1 },
      { studentId: 'student-012', completedAt: new Date('2026-01-12'), score: 92, timeSpent: 95, attempts: 1 },
    ],
  },
  {
    id: 'assign-003',
    title: 'Empathy Scenarios - Part 1',
    description: 'Complete 5 empathy scenario questions to build emotional intelligence.',
    type: 'game',
    gameId: 'eq-scenario',
    gameName: 'EQ Scenarios',
    responseType: 'completion',
    createdAt: new Date('2026-01-12'),
    dueDate: new Date('2026-01-19'),
    assignedTo: 'all',
    completions: [
      { studentId: 'student-002', completedAt: new Date('2026-01-14'), score: 88, timeSpent: 300, attempts: 1 },
      { studentId: 'student-004', completedAt: new Date('2026-01-13'), score: 92, timeSpent: 280, attempts: 1 },
      { studentId: 'student-006', completedAt: new Date('2026-01-15'), score: 80, timeSpent: 320, attempts: 1 },
      { studentId: 'student-008', completedAt: new Date('2026-01-14'), score: 95, timeSpent: 260, attempts: 1 },
      { studentId: 'student-010', completedAt: new Date('2026-01-16'), score: 82, timeSpent: 340, attempts: 1 },
      { studentId: 'student-014', completedAt: new Date('2026-01-15'), score: 86, timeSpent: 310, attempts: 1 },
      { studentId: 'student-018', completedAt: new Date('2026-01-16'), score: 90, timeSpent: 290, attempts: 1 },
      { studentId: 'student-024', completedAt: new Date('2026-01-14'), score: 94, timeSpent: 270, attempts: 1 },
    ],
  },
  {
    id: 'assign-004',
    title: 'Pattern Recognition Challenge',
    description: 'Complete the pattern recognition game to improve cognitive skills.',
    type: 'game',
    gameId: 'pattern-recognition',
    gameName: 'Pattern Master',
    responseType: 'completion',
    createdAt: new Date('2026-01-15'),
    dueDate: new Date('2026-01-25'),
    assignedTo: ['student-005', 'student-009', 'student-015', 'student-020', 'student-025'],
    completions: [
      { studentId: 'student-020', completedAt: new Date('2026-01-17'), score: 62, timeSpent: 400, attempts: 3 },
    ],
  },
  {
    id: 'assign-005',
    title: 'My Favorite Animal',
    description: 'Tell us about your favorite animal!',
    type: 'task',
    content: 'Tell us about your favorite animal! What does it look like? What sounds does it make? Why do you like it?',
    instructions: 'Record yourself talking about your favorite animal for at least 30 seconds.',
    responseType: 'audio',
    createdAt: new Date('2026-01-16'),
    dueDate: new Date('2026-01-23'),
    assignedTo: 'all',
    completions: [
      { studentId: 'student-001', completedAt: new Date('2026-01-17'), score: 88, timeSpent: 60, attempts: 1 },
      { studentId: 'student-004', completedAt: new Date('2026-01-17'), score: 92, timeSpent: 45, attempts: 1 },
      { studentId: 'student-008', completedAt: new Date('2026-01-18'), score: 90, timeSpent: 55, attempts: 1 },
    ],
  },
];

// ============ COMPETITION DATA ============

export interface MockCompetition {
  id: string;
  title: string;
  description: string;
  type: 'EQ' | 'Logic' | 'Mixed';
  format: 'individual' | 'team';
  games: string[];
  startDate: Date;
  endDate: Date;
  status: 'draft' | 'active' | 'completed';
  participants: {
    studentId: string;
    studentName: string;
    score: number;
    gamesCompleted: number;
    lastActivity: Date;
  }[];
}

export const MOCK_COMPETITIONS: MockCompetition[] = [
  {
    id: 'comp-001',
    title: 'Logic Olympics Week',
    description: 'A week-long competition to find the top logical thinkers!',
    type: 'Logic',
    format: 'individual',
    games: ['tower-of-hanoi', 'pattern-recognition', 'logic-puzzle'],
    startDate: new Date('2026-01-13'),
    endDate: new Date('2026-01-20'),
    status: 'active',
    participants: [
      { studentId: 'student-004', studentName: 'Sophia Chen', score: 285, gamesCompleted: 12, lastActivity: new Date() },
      { studentId: 'student-001', studentName: 'Aarav Sharma', score: 268, gamesCompleted: 10, lastActivity: new Date() },
      { studentId: 'student-019', studentName: 'Vihaan Kapoor', score: 255, gamesCompleted: 9, lastActivity: new Date() },
      { studentId: 'student-012', studentName: 'Myra Gupta', score: 248, gamesCompleted: 8, lastActivity: new Date() },
      { studentId: 'student-008', studentName: 'Zara Ahmed', score: 235, gamesCompleted: 8, lastActivity: new Date() },
      { studentId: 'student-011', studentName: 'Noah Johnson', score: 220, gamesCompleted: 7, lastActivity: new Date() },
    ],
  },
  {
    id: 'comp-002',
    title: 'EQ Champions',
    description: 'Show your emotional intelligence!',
    type: 'EQ',
    format: 'individual',
    games: ['eq-scenario', 'empathy-game'],
    startDate: new Date('2026-01-06'),
    endDate: new Date('2026-01-13'),
    status: 'completed',
    participants: [
      { studentId: 'student-008', studentName: 'Zara Ahmed', score: 182, gamesCompleted: 6, lastActivity: new Date('2026-01-12') },
      { studentId: 'student-002', studentName: 'Emma Wilson', score: 175, gamesCompleted: 6, lastActivity: new Date('2026-01-12') },
      { studentId: 'student-004', studentName: 'Sophia Chen', score: 168, gamesCompleted: 5, lastActivity: new Date('2026-01-11') },
      { studentId: 'student-018', studentName: 'Isabella Garcia', score: 162, gamesCompleted: 5, lastActivity: new Date('2026-01-11') },
      { studentId: 'student-024', studentName: 'Noor Malik', score: 155, gamesCompleted: 5, lastActivity: new Date('2026-01-10') },
    ],
  },
  {
    id: 'comp-003',
    title: 'Team Thinking Challenge',
    description: 'Work together to solve puzzles!',
    type: 'Mixed',
    format: 'team',
    games: ['tower-of-hanoi', 'eq-scenario', 'pattern-recognition'],
    startDate: new Date('2026-01-20'),
    endDate: new Date('2026-01-27'),
    status: 'draft',
    participants: [],
  },
];

// ============ CLASS ANALYTICS ============

export const CLASS_ANALYTICS = {
  totalStudents: 25,
  activeToday: 18,
  averageScore: 72,
  scoreChange: 5, // % change from last week

  statusBreakdown: {
    expert: 6,
    onTrack: 11,
    needsHelp: 6,
    atRisk: 2,
  },

  trendBreakdown: {
    improving: 11,
    stable: 10,
    declining: 4,
  },

  avgSessionsPerWeek: 5.2,
  avgTimePerSession: 18, // minutes

  topPerformers: ['student-004', 'student-012', 'student-008', 'student-019', 'student-024'],
  needsAttention: ['student-005', 'student-015', 'student-009', 'student-022', 'student-025'],

  skillDistribution: {
    cognitive: { avg: 71, min: 42, max: 95 },
    eq: { avg: 74, min: 48, max: 92 },
    logic: { avg: 69, min: 38, max: 98 },
    behavioral: { avg: 75, min: 45, max: 95 },
  },

  weeklyProgress: [
    { week: 'W1', avgScore: 68 },
    { week: 'W2', avgScore: 70 },
    { week: 'W3', avgScore: 72 },
    { week: 'W4', avgScore: 72 },
  ],
};

// ============ CONSENT DATA ============

export const getConsentSummary = () => {
  const students = MOCK_STUDENTS;
  return {
    granted: students.filter(s => s.consentStatus === 'granted').length,
    pending: students.filter(s => s.consentStatus === 'pending').length,
    denied: students.filter(s => s.consentStatus === 'denied').length,
    notRequested: students.filter(s => s.consentStatus === 'not-requested').length,
  };
};

// ============ VIDEO/AUDIO SUBMISSIONS DATA ============

export interface MockSubmission {
  id: string;
  taskId: string;
  taskTitle: string;
  studentId: string;
  studentName: string;
  mediaType: 'video' | 'audio';
  mediaUrl: string;
  thumbnailUrl?: string;
  duration: number; // seconds
  submittedAt: Date;
  status: 'pending' | 'evaluated' | 'needs-revision';
  
  manualEvaluation?: {
    score: number; // 0-100
    feedback: string;
    rubricScores?: {
      clarity: number;
      content: number;
      expression: number;
      confidence: number;
    };
    evaluatedBy: string; // teacher ID
    evaluatedAt: Date;
  };
  
  aiAnalysis?: {
    speechClarity: number;
    pronunciation: number;
    fluency: number;
    confidence: number;
    emotionalEngagement: number;
    creditsUsed: number;
    analyzedAt: Date;
  };
}

export const MOCK_TASKS = [
  {
    id: 'task-001',
    title: 'Recite "The Road Not Taken" by Robert Frost',
    description: 'Record yourself reciting this beautiful poem with expression.',
    type: 'video' as const,
    assignedTo: ['student-003', 'student-007', 'student-012', 'student-015', 'student-019'],
    dueDate: new Date('2026-01-25'),
    createdAt: new Date('2026-01-18'),
  },
  {
    id: 'task-002',
    title: 'Explain Your Favorite Book',
    description: 'Tell us about a book you love and why. Be enthusiastic!',
    type: 'video' as const,
    assignedTo: ['student-004', 'student-008', 'student-011', 'student-016', 'student-021'],
    dueDate: new Date('2026-01-26'),
    createdAt: new Date('2026-01-18'),
  },
  {
    id: 'task-003',
    title: 'Practice Multiplication Tables (Audio)',
    description: 'Record yourself saying the 7 times table from 1 to 12.',
    type: 'audio' as const,
    assignedTo: ['student-002', 'student-006', 'student-010', 'student-014', 'student-018'],
    dueDate: new Date('2026-01-24'),
    createdAt: new Date('2026-01-17'),
  },
];

export const MOCK_SUBMISSIONS: MockSubmission[] = [
  {
    id: 'sub-001',
    taskId: 'task-001',
    taskTitle: 'Recite "The Road Not Taken"',
    studentId: 'student-003',
    studentName: 'Emma Wilson',
    mediaType: 'video',
    mediaUrl: '/mock/video-placeholder.mp4',
    thumbnailUrl: '/placeholder.svg',
    duration: 52,
    submittedAt: new Date('2026-01-19T10:30:00'),
    status: 'evaluated',
    manualEvaluation: {
      score: 92,
      feedback: 'Excellent expression and pacing! Your pronunciation was clear, and you captured the emotion beautifully. Great work!',
      rubricScores: {
        clarity: 95,
        content: 90,
        expression: 94,
        confidence: 88,
      },
      evaluatedBy: 'teacher-001',
      evaluatedAt: new Date('2026-01-19T14:20:00'),
    },
  },
  {
    id: 'sub-002',
    taskId: 'task-001',
    taskTitle: 'Recite "The Road Not Taken"',
    studentId: 'student-007',
    studentName: 'Marcus Johnson',
    mediaType: 'video',
    mediaUrl: '/mock/video-placeholder.mp4',
    thumbnailUrl: '/placeholder.svg',
    duration: 48,
    submittedAt: new Date('2026-01-19T11:15:00'),
    status: 'pending',
  },
  {
    id: 'sub-003',
    taskId: 'task-001',
    taskTitle: 'Recite "The Road Not Taken"',
    studentId: 'student-012',
    studentName: 'Olivia Martinez',
    mediaType: 'video',
    mediaUrl: '/mock/video-placeholder.mp4',
    thumbnailUrl: '/placeholder.svg',
    duration: 55,
    submittedAt: new Date('2026-01-19T15:45:00'),
    status: 'evaluated',
    manualEvaluation: {
      score: 88,
      feedback: 'Very good! Clear voice and good memory. Try to add a bit more emotion next time.',
      rubricScores: {
        clarity: 90,
        content: 92,
        expression: 82,
        confidence: 88,
      },
      evaluatedBy: 'teacher-001',
      evaluatedAt: new Date('2026-01-19T16:30:00'),
    },
  },
  {
    id: 'sub-004',
    taskId: 'task-002',
    taskTitle: 'Explain Your Favorite Book',
    studentId: 'student-004',
    studentName: 'Aisha Patel',
    mediaType: 'video',
    mediaUrl: '/mock/video-placeholder.mp4',
    thumbnailUrl: '/placeholder.svg',
    duration: 78,
    submittedAt: new Date('2026-01-19T09:20:00'),
    status: 'evaluated',
    manualEvaluation: {
      score: 95,
      feedback: 'Outstanding! Your passion for the book shines through. Great eye contact and enthusiasm!',
      rubricScores: {
        clarity: 96,
        content: 95,
        expression: 94,
        confidence: 95,
      },
      evaluatedBy: 'teacher-001',
      evaluatedAt: new Date('2026-01-19T13:10:00'),
    },
    aiAnalysis: {
      speechClarity: 94,
      pronunciation: 96,
      fluency: 93,
      confidence: 92,
      emotionalEngagement: 95,
      creditsUsed: 10,
      analyzedAt: new Date('2026-01-19T13:00:00'),
    },
  },
  {
    id: 'sub-005',
    taskId: 'task-002',
    taskTitle: 'Explain Your Favorite Book',
    studentId: 'student-008',
    studentName: 'Noah Thompson',
    mediaType: 'video',
    mediaUrl: '/mock/video-placeholder.mp4',
    thumbnailUrl: '/placeholder.svg',
    duration: 62,
    submittedAt: new Date('2026-01-19T14:00:00'),
    status: 'pending',
  },
  {
    id: 'sub-006',
    taskId: 'task-003',
    taskTitle: 'Practice Multiplication Tables',
    studentId: 'student-002',
    studentName: 'Liam Chen',
    mediaType: 'audio',
    mediaUrl: '/mock/audio-placeholder.mp3',
    duration: 35,
    submittedAt: new Date('2026-01-18T16:30:00'),
    status: 'evaluated',
    manualEvaluation: {
      score: 100,
      feedback: 'Perfect! All correct and very clear pronunciation.',
      rubricScores: {
        clarity: 100,
        content: 100,
        expression: 95,
        confidence: 98,
      },
      evaluatedBy: 'teacher-001',
      evaluatedAt: new Date('2026-01-18T17:00:00'),
    },
  },
  {
    id: 'sub-007',
    taskId: 'task-003',
    taskTitle: 'Practice Multiplication Tables',
    studentId: 'student-006',
    studentName: 'Zara Ali',
    mediaType: 'audio',
    mediaUrl: '/mock/audio-placeholder.mp3',
    duration: 38,
    submittedAt: new Date('2026-01-18T17:15:00'),
    status: 'evaluated',
    manualEvaluation: {
      score: 85,
      feedback: 'Good effort! You got most right. Review 7x8 and 7x9.',
      rubricScores: {
        clarity: 88,
        content: 82,
        expression: 85,
        confidence: 85,
      },
      evaluatedBy: 'teacher-001',
      evaluatedAt: new Date('2026-01-18T18:00:00'),
    },
  },
  {
    id: 'sub-008',
    taskId: 'task-001',
    taskTitle: 'Recite "The Road Not Taken"',
    studentId: 'student-019',
    studentName: 'Elena Rodriguez',
    mediaType: 'video',
    mediaUrl: '/mock/video-placeholder.mp4',
    thumbnailUrl: '/placeholder.svg',
    duration: 50,
    submittedAt: new Date('2026-01-20T08:30:00'),
    status: 'pending',
  },
];

// ============ TEACHER ANNOTATIONS DATA ============

export interface MockAnnotation {
  id: string;
  studentId: string;
  teacherId: string;
  createdAt: Date;
  note: string;
  tags: string[];
  priority: 'low' | 'medium' | 'high';
  visibility: 'teacher-only' | 'share-with-parent';
  overrideMetric?: {
    metric: string;
    originalValue: number;
    overrideValue: number;
    reason: string;
  };
}

export const MOCK_ANNOTATIONS: MockAnnotation[] = [
  {
    id: 'ann-001',
    studentId: 'student-005',
    teacherId: 'teacher-001',
    createdAt: new Date('2026-01-15T14:30:00'),
    note: 'Alex has been showing signs of frustration during logic puzzles. Needs more encouragement and simpler starting levels.',
    tags: ['needs-attention', 'emotional-support'],
    priority: 'high',
    visibility: 'share-with-parent',
  },
  {
    id: 'ann-002',
    studentId: 'student-004',
    teacherId: 'teacher-001',
    createdAt: new Date('2026-01-17T10:00:00'),
    note: 'Exceptional progress in empathy scenarios. Consider advanced EQ challenges.',
    tags: ['exceptional-progress', 'advanced-ready'],
    priority: 'medium',
    visibility: 'share-with-parent',
  },
  {
    id: 'ann-003',
    studentId: 'student-015',
    teacherId: 'teacher-001',
    createdAt: new Date('2026-01-18T11:20:00'),
    note: 'Michael struggles with pattern recognition but excels in creative tasks. May have different learning style.',
    tags: ['needs-attention', 'learning-style'],
    priority: 'medium',
    visibility: 'teacher-only',
  },
  {
    id: 'ann-004',
    studentId: 'student-025',
    teacherId: 'teacher-001',
    createdAt: new Date('2026-01-19T09:15:00'),
    note: 'Ethan has not logged in for 5 days. Parent contacted, waiting for response.',
    tags: ['at-risk', 'parent-contact'],
    priority: 'high',
    visibility: 'teacher-only',
    overrideMetric: {
      metric: 'focusScore',
      originalValue: 45,
      overrideValue: 55,
      reason: 'Known family circumstances affecting participation',
    },
  },
  {
    id: 'ann-005',
    studentId: 'student-012',
    teacherId: 'teacher-001',
    createdAt: new Date('2026-01-20T08:00:00'),
    note: 'Olivia\'s video submission shows great improvement in confidence. Encourage more public speaking tasks.',
    tags: ['exceptional-progress', 'confidence-building'],
    priority: 'low',
    visibility: 'share-with-parent',
  },
];

// ============ HELPER FUNCTIONS ============

export const getStudentById = (id: string): RealisticStudent | undefined => {
  return MOCK_STUDENTS.find(s => s.id === id);
};

export const getStudentsByGroup = (group: string): RealisticStudent[] => {
  return MOCK_STUDENTS.filter(s => s.group === group);
};

export const getStudentsByStatus = (status: RealisticStudent['status']): RealisticStudent[] => {
  return MOCK_STUDENTS.filter(s => s.status === status);
};

export const getStudentsWithConsent = (): RealisticStudent[] => {
  return MOCK_STUDENTS.filter(s => s.consentStatus === 'granted');
};

export const getAssignmentCompletionRate = (assignmentId: string): number => {
  const assignment = MOCK_ASSIGNMENTS.find(a => a.id === assignmentId);
  if (!assignment) return 0;

  const totalAssigned = assignment.assignedTo === 'all'
    ? MOCK_STUDENTS.length
    : assignment.assignedTo.length;

  return Math.round((assignment.completions.length / totalAssigned) * 100);
};

export const getClassAverage = (): number => {
  return Math.round(
    MOCK_STUDENTS.reduce((sum, s) => sum + s.overallScore, 0) / MOCK_STUDENTS.length
  );
};

export const getSubmissionsByTaskId = (taskId: string): MockSubmission[] => {
  return MOCK_SUBMISSIONS.filter(s => s.taskId === taskId);
};

export const getSubmissionsByStudentId = (studentId: string): MockSubmission[] => {
  return MOCK_SUBMISSIONS.filter(s => s.studentId === studentId);
};

export const getPendingSubmissions = (): MockSubmission[] => {
  return MOCK_SUBMISSIONS.filter(s => s.status === 'pending');
};

export const getAnnotationsByStudentId = (studentId: string): MockAnnotation[] => {
  return MOCK_ANNOTATIONS.filter(a => a.studentId === studentId);
};

export const getHighPriorityAnnotations = (): MockAnnotation[] => {
  return MOCK_ANNOTATIONS.filter(a => a.priority === 'high');
};

export default {
  students: MOCK_STUDENTS,
  assignments: MOCK_ASSIGNMENTS,
  competitions: MOCK_COMPETITIONS,
  tasks: MOCK_TASKS,
  submissions: MOCK_SUBMISSIONS,
  annotations: MOCK_ANNOTATIONS,
  analytics: CLASS_ANALYTICS,
  getConsentSummary,
  getStudentById,
  getStudentsByGroup,
  getStudentsByStatus,
  getStudentsWithConsent,
  getAssignmentCompletionRate,
  getClassAverage,
  getSubmissionsByTaskId,
  getSubmissionsByStudentId,
  getPendingSubmissions,
  getAnnotationsByStudentId,
  getHighPriorityAnnotations,
};
