type DemoRole = 'parent' | 'teacher' | 'kid';
type TeacherStudentStatus = 'at-risk' | 'expert' | 'needs-help' | 'on-track';
type TeacherStudentTrend = 'improving' | 'stable' | 'declining';

interface ParentDemoProfile {
  id: string;
  name: string;
  email: string;
  children: string[];
  settings?: {
    screenTimeLimits?: Record<string, number>;
  };
}

interface ParentDemoInsight {
  summary: string;
  recommendations: string[];
}

interface ParentDemoConnection {
  parentId: string;
  teacherId: string;
  childIds: string[];
  status: string;
}

interface ParentDemoData {
  profiles: ParentDemoProfile[];
  teacherConnections: ParentDemoConnection[];
  insights: Record<string, ParentDemoInsight>;
}

interface KidDemoProfile {
  id: string;
  name: string;
  age: number;
  ageGroup: string;
  avatar: string;
  parentId: string;
  parentEmail: string;
  teachers: string[];
  progress: {
    gamesPlayed: number;
    skills: {
      emotion: number;
      empathy: number;
      logic: number;
      problemSolving: number;
    };
    thinkingPatterns: string[];
    lastPlayed: string;
  };
}

interface KidDemoGame {
  id: string;
  title: string;
}

interface KidDemoSession {
  id: string;
  kidId: string;
  gameId: string;
  difficulty: string;
  score: number;
  duration: number;
  completedAt: string;
}

interface KidDemoData {
  profiles: KidDemoProfile[];
  games: KidDemoGame[];
  gameSessions: KidDemoSession[];
}

interface TeacherDemoProfile {
  id: string;
  name: string;
  email: string;
  institution: string;
  class: string;
  subject: string;
  students: string[];
}

interface TeacherDemoAssignment {
  id: string;
  teacherId: string;
  assignedTo: string[];
}

interface TeacherDemoSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  score: number;
  completedAt: string;
  answers?: Array<{ timeSpent?: number }>;
}

interface TeacherDemoData {
  profiles: TeacherDemoProfile[];
  assignments: TeacherDemoAssignment[];
  submissions: TeacherDemoSubmission[];
}

export interface DemoProfileIdentity {
  demoProfileId: string;
  demoEmail?: string;
  demoDisplayName?: string;
}

export interface ParentDemoChildSummary {
  id: string;
  name: string;
  avatar: string;
  age: number;
  ageGroup: string;
  eqProgress: number;
  logicProgress: number;
}

export interface ParentDemoRecentSession {
  id: string;
  date: string;
  gameType: string;
  score: number;
  duration: number;
  skillsPracticed: string[];
}

export interface ParentDemoGameProgress {
  gameId: string;
  name: string;
  emoji: string;
  sessionsPlayed: number;
  avgScore: number;
  bestScore: number;
  skillsTargeted: string[];
  trend: 'up' | 'down' | 'stable';
  lastPlayedAt?: string;
}

export interface ParentDashboardDemoData {
  parent: ParentDemoProfile;
  selectedChildId: string | null;
  children: ParentDemoChildSummary[];
  recentSessionsByChild: Record<string, ParentDemoRecentSession[]>;
  gameProgressByChild: Record<string, ParentDemoGameProgress[]>;
  conversationStartersByChild: Record<string, string[]>;
}

export interface TeacherDashboardDemoStudent {
  id: string;
  name: string;
  avatar: string;
  group: string;
  parentEmail: string;
  consentStatus: 'granted';
  homeDataAvailable: boolean;
  classroomDataAvailable: boolean;
  lastActivity: Date;
  status: TeacherStudentStatus;
  metrics: {
    cognitiveScore: number;
    eqScore: number;
    logicScore: number;
    behavioralScore: number;
    overallScore: number;
    trend: TeacherStudentTrend;
  };
}

export interface TeacherDashboardDemoData {
  profile: {
    id: string;
    name: string;
    email: string;
    institutionName: string;
    className: string;
    subject: string;
  };
  classPulse: {
    struggling: number;
    excelling: number;
    avgTimeMinutes: number;
  };
  students: TeacherDashboardDemoStudent[];
}

const DEFAULT_DEMO_PROFILE_IDS: Record<DemoRole, string> = {
  parent: 'parent-sarah-001',
  teacher: 'teacher-anderson-001',
  kid: 'kid-emma-001',
};

const GAME_EMOJI_BY_ID: Record<string, string> = {
  'think-feel': '❤️',
  'logic-detectives': '🔍',
  'clock-quest': '🕒',
};

const GAME_SKILLS_BY_ID: Record<string, string[]> = {
  'think-feel': ['Emotion', 'Empathy'],
  'logic-detectives': ['Logic', 'Problem Solving'],
  'clock-quest': ['Time Sense', 'Problem Solving'],
};

/** Loads the raw demo JSON bundle for the requested persona. */
export async function getDemoData(role: DemoRole = 'kid') {
  if (role === 'parent') {
    return (await import('@/data/demo/parentDemo.json')).default;
  }
  if (role === 'teacher') {
    return (await import('@/data/demo/teacherDemo.json')).default;
  }
  return (await import('@/data/demo/kidDemo.json')).default;
}

/** Resolves the canonical demo identity used for parent, teacher, and kid demo sessions. */
export async function getDemoProfileIdentity(role: DemoRole): Promise<DemoProfileIdentity> {
  const defaultProfileId = DEFAULT_DEMO_PROFILE_IDS[role];

  if (role === 'parent') {
    const data = (await getDemoData('parent')) as ParentDemoData;
    const profile = data.profiles.find((entry) => entry.id === defaultProfileId) || data.profiles[0];
    return {
      demoProfileId: profile.id,
      demoEmail: profile.email,
      demoDisplayName: profile.name,
    };
  }

  if (role === 'teacher') {
    const data = (await getDemoData('teacher')) as TeacherDemoData;
    const profile = data.profiles.find((entry) => entry.id === defaultProfileId) || data.profiles[0];
    return {
      demoProfileId: profile.id,
      demoEmail: profile.email,
      demoDisplayName: profile.name,
    };
  }

  const data = (await getDemoData('kid')) as KidDemoData;
  const profile = data.profiles.find((entry) => entry.id === defaultProfileId) || data.profiles[0];
  return {
    demoProfileId: profile.id,
    demoEmail: profile.parentEmail,
    demoDisplayName: profile.name,
  };
}

/** Builds parent-dashboard demo data by joining parent, child, and session fixtures. */
export async function getParentDashboardDemoData(profileId?: string): Promise<ParentDashboardDemoData> {
  const [parentData, kidData] = await Promise.all([
    getDemoData('parent') as Promise<ParentDemoData>,
    getDemoData('kid') as Promise<KidDemoData>,
  ]);

  const parent = parentData.profiles.find((entry) => entry.id === profileId)
    || parentData.profiles.find((entry) => entry.id === DEFAULT_DEMO_PROFILE_IDS.parent)
    || parentData.profiles[0];

  const kidsById = new Map(kidData.profiles.map((kid) => [kid.id, kid]));
  const gamesById = new Map(kidData.games.map((game) => [game.id, game]));
  const children = parent.children
    .map((childId) => kidsById.get(childId))
    .filter((child): child is KidDemoProfile => Boolean(child))
    .map((child) => ({
      id: child.id,
      name: child.name,
      avatar: child.avatar,
      age: child.age,
      ageGroup: child.ageGroup,
      eqProgress: Math.round((child.progress.skills.emotion + child.progress.skills.empathy) / 2),
      logicProgress: Math.round((child.progress.skills.logic + child.progress.skills.problemSolving) / 2),
    }));

  const recentSessionsByChild: Record<string, ParentDemoRecentSession[]> = {};
  const gameProgressByChild: Record<string, ParentDemoGameProgress[]> = {};
  const conversationStartersByChild: Record<string, string[]> = {};
  const parentInsight = parentData.insights[parent.id];

  for (const child of children) {
    const childSessions = kidData.gameSessions
      .filter((session) => session.kidId === child.id)
      .sort((left, right) => new Date(right.completedAt).getTime() - new Date(left.completedAt).getTime());

    recentSessionsByChild[child.id] = childSessions.map((session) => ({
      id: session.id,
      date: session.completedAt,
      gameType: session.gameId,
      score: session.score,
      duration: session.duration,
      skillsPracticed: GAME_SKILLS_BY_ID[session.gameId] || [],
    }));

    const groupedByGame = new Map<string, KidDemoSession[]>();
    childSessions.forEach((session) => {
      const bucket = groupedByGame.get(session.gameId) || [];
      bucket.push(session);
      groupedByGame.set(session.gameId, bucket);
    });

    gameProgressByChild[child.id] = Array.from(groupedByGame.entries()).map(([gameId, sessions]) => {
      const scores = sessions.map((session) => session.score);
      const firstScore = scores[0] ?? 0;
      const lastScore = scores[scores.length - 1] ?? firstScore;
      const trend = lastScore > firstScore ? 'up' : lastScore < firstScore ? 'down' : 'stable';
      return {
        gameId,
        name: gamesById.get(gameId)?.title || gameId,
        emoji: GAME_EMOJI_BY_ID[gameId] || '🎮',
        sessionsPlayed: sessions.length,
        avgScore: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
        bestScore: Math.max(...scores),
        skillsTargeted: GAME_SKILLS_BY_ID[gameId] || [],
        trend,
        lastPlayedAt: sessions[0]?.completedAt,
      };
    });

    const screenTime = parent.settings?.screenTimeLimits?.[child.id];
    const linkedTeacherCount = parentData.teacherConnections.filter((connection) => (
      connection.parentId === parent.id
      && connection.status === 'approved'
      && connection.childIds.includes(child.id)
    )).length;

    recentSessionsByChild[child.id] = recentSessionsByChild[child.id].slice(0, 10);
    gameProgressByChild[child.id] = gameProgressByChild[child.id].slice(0, 3);
    conversationStartersByChild[child.id] = [
      parentInsight?.summary || `${child.name} is exploring new thinking patterns in this demo.`,
      `${child.name}'s strongest thinking pattern right now is ${kidsById.get(child.id)?.progress.thinkingPatterns[0] || 'careful reflection'}.`,
      typeof screenTime === 'number'
        ? `${child.name}'s demo daily playtime is set to ${screenTime} minutes.`
        : `Ask ${child.name} which part of today's activity felt calm and focused.`,
      linkedTeacherCount > 0
        ? `${linkedTeacherCount} teacher connection${linkedTeacherCount > 1 ? 's are' : ' is'} visible for ${child.name}.`
        : `Teacher updates will appear here when school connections are linked.`,
      ...(parentInsight?.recommendations || []),
    ].slice(0, 4);
  }

  return {
    parent,
    selectedChildId: children[0]?.id || null,
    children,
    recentSessionsByChild,
    gameProgressByChild,
    conversationStartersByChild,
  };
}

/** Builds teacher-dashboard demo data from teacher, child, and submission fixtures. */
export async function getTeacherDashboardDemoData(profileId?: string): Promise<TeacherDashboardDemoData> {
  const [teacherData, kidData] = await Promise.all([
    getDemoData('teacher') as Promise<TeacherDemoData>,
    getDemoData('kid') as Promise<KidDemoData>,
  ]);

  const teacher = teacherData.profiles.find((entry) => entry.id === profileId)
    || teacherData.profiles.find((entry) => entry.id === DEFAULT_DEMO_PROFILE_IDS.teacher)
    || teacherData.profiles[0];
  const assignments = teacherData.assignments.filter((assignment) => assignment.teacherId === teacher.id);
  const assignmentIds = new Set(assignments.map((assignment) => assignment.id));
  const submissions = teacherData.submissions.filter((submission) => assignmentIds.has(submission.assignmentId));
  const kidsById = new Map(kidData.profiles.map((kid) => [kid.id, kid]));

  const students = teacher.students
    .map((studentId) => kidsById.get(studentId))
    .filter((student): student is KidDemoProfile => Boolean(student))
    .map((student) => {
      const eqScore = Math.round((student.progress.skills.emotion + student.progress.skills.empathy) / 2);
      const logicScore = Math.round((student.progress.skills.logic + student.progress.skills.problemSolving) / 2);
      const cognitiveScore = logicScore;
      const behavioralScore = Math.round((eqScore + logicScore) / 2);
      const overallScore = Math.round((cognitiveScore + eqScore + logicScore + behavioralScore) / 4);
      const studentSubmissions = submissions.filter((submission) => submission.studentId === student.id);
      const latestSubmission = studentSubmissions
        .slice()
        .sort((left, right) => new Date(right.completedAt).getTime() - new Date(left.completedAt).getTime())[0];
      const trend: TeacherStudentTrend = overallScore >= 85 ? 'improving' : overallScore <= 55 ? 'declining' : 'stable';
      const status: TeacherStudentStatus = overallScore >= 85
        ? 'expert'
        : overallScore >= 70
          ? 'on-track'
          : overallScore >= 55
            ? 'needs-help'
            : 'at-risk';

      return {
        id: student.id,
        name: student.name,
        avatar: student.avatar,
        group: teacher.class,
        parentEmail: student.parentEmail,
        consentStatus: 'granted' as const,
        homeDataAvailable: true,
        classroomDataAvailable: true,
        lastActivity: new Date(latestSubmission?.completedAt || student.progress.lastPlayed),
        status,
        metrics: {
          cognitiveScore,
          eqScore,
          logicScore,
          behavioralScore,
          overallScore,
          trend,
        },
      };
    });

  const avgSubmissionSeconds = submissions.length > 0
    ? Math.round(submissions.reduce((sum, submission) => {
      const submissionSeconds = (submission.answers || []).reduce((answerSum, answer) => answerSum + (answer.timeSpent || 0), 0);
      return sum + submissionSeconds;
    }, 0) / submissions.length)
    : 0;

  return {
    profile: {
      id: teacher.id,
      name: teacher.name,
      email: teacher.email,
      institutionName: teacher.institution,
      className: teacher.class,
      subject: teacher.subject,
    },
    classPulse: {
      struggling: students.filter((student) => student.status === 'at-risk' || student.status === 'needs-help').length,
      excelling: students.filter((student) => student.status === 'expert').length,
      avgTimeMinutes: Math.max(1, Math.round(avgSubmissionSeconds / 60)),
    },
    students,
  };
}

