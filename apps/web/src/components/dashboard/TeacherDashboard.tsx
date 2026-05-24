/**
 * TeacherDashboard - Enhanced Institutional Command Center
 *
 * Features:
 * - Tabbed interface (Students, Assignments, Analytics, Reports)
 * - Class Pulse metrics (struggling, excelling, avg time)
 * - Student management with 100 student limit (free tier)
 * - Bulk assignment functionality with date picker
 * - Advanced analytics using Rule Engine
 * - PDF/CSV export using jsPDF
 *
 * Part of Institutional Architecture (PART 7)
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ModeSwitch } from '@/components/auth/ModeSwitch';
import {
  Menu, Download, Search, Filter, Users, Clock,
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  ChevronDown, MoreVertical, UserPlus, FileText,
  Zap, Target, BookOpen, BarChart3, Settings, Eye,
  Video, MessageSquare, Trophy, Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Import new teacher components
import { StudentAnalyticsPanel } from './teacher/StudentAnalyticsPanel';
import { AssignmentManager } from './teacher/AssignmentManager';
import { ReportsPanel } from './teacher/ReportsPanel';
import { CompetitionBuilder } from './teacher/CompetitionBuilder';
import { TaskPusher } from './teacher/TaskPusher';
import { DataViewsPanel } from './teacher/DataViewsPanel';
import { ThemeSwitcher } from '@/modules/kid-theme';
import { LanguageSwitcherFloat } from '@/components/game/LanguageSwitcherFloat';
import { useClassRealtime } from '@/hooks/useClassRealtime';
import { getTeacherDashboardDemoData, type TeacherDashboardDemoData } from '@/services/demoLoader';
import { readTeacherOnboardingProfile } from '@/services/storage/teacherOnboardingStore';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

// Import mock data services
import { getMockTeacherData, StudentWithMetrics } from '@/services/mockTeacherData';
import { MOCK_STUDENTS, MOCK_ASSIGNMENTS, CLASS_ANALYTICS } from '@/services/realisticMockData';
import { getAllUnifiedStudents } from '@/services/unifiedMetricsService';

interface TeacherDashboardProps {
  institutionName?: string;
  className?: string;
  classId?: string;
  teacherName?: string;
  teacherId?: string;
  onExport?: () => void;
  onOpenMenu?: () => void;
}

const MAX_FREE_STUDENTS = 100;

type FilterType = 'all' | 'at-risk' | 'expert' | 'needs-help' | 'on-track';
type SortType = 'name' | 'overallScore' | 'lastActivity' | 'status';
type DashboardStudent = {
  id: string;
  name: string;
  avatar: string;
  group?: string;
  parentEmail?: string;
  consentStatus?: 'granted' | 'pending' | 'denied';
  homeDataAvailable?: boolean;
  classroomDataAvailable?: boolean;
  lastActivity: Date;
  metrics: {
    cognitiveScore: number;
    eqScore: number;
    logicScore: number;
    behavioralScore: number;
    overallScore: number;
    trend: StudentWithMetrics['metrics']['trend'];
  };
  status: StudentWithMetrics['status'];
};

function readClassIdFromLocation(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return new URLSearchParams(window.location.search).get('classId');
}

export function TeacherDashboard({
  institutionName: propInstitutionName,
  className: propClassName,
  classId: propClassId,
  teacherName: propTeacherName,
  teacherId: propTeacherId,
  onExport,
  onOpenMenu,
}: TeacherDashboardProps) {
  const navigate = useNavigate();
  const [demoData, setDemoData] = useState<TeacherDashboardDemoData | null>(null);
  const [latestRealtimeAt, setLatestRealtimeAt] = useState<string | null>(null);
  const teacherOnboardingProfile = useMemo(() => readTeacherOnboardingProfile(), []);
  const isDemoTeacherSession = useMemo(() => {
    try {
      const raw = browserStorage.getItem('pequemente_demo_metadata');
      if (!raw) return false;
      const meta = JSON.parse(raw) as { isDemo?: boolean; role?: string; demoProfileId?: string };
      return meta.isDemo === true && meta.role === 'teacher';
    } catch {
      return false;
    }
  }, []);

  // Get mock data (consistent across re-renders)
  const mockData = useMemo(() => getMockTeacherData(), []);

  useEffect(() => {
    if (!isDemoTeacherSession) {
      setDemoData(null);
      return;
    }

    let cancelled = false;

    const loadDemoData = async () => {
      try {
        const raw = browserStorage.getItem('pequemente_demo_metadata');
        const meta = raw ? JSON.parse(raw) as { demoProfileId?: string } : null;
        const resolvedDemoData = await getTeacherDashboardDemoData(meta?.demoProfileId);
        if (!cancelled) {
          setDemoData(resolvedDemoData);
        }
      } catch (error) {
        console.warn('Failed to load teacher demo dashboard data', error);
      }
    };

    void loadDemoData();

    return () => {
      cancelled = true;
    };
  }, [isDemoTeacherSession]);

  // Use props or fall back to mock data
  const institutionName = propInstitutionName
    || demoData?.profile.institutionName
    || teacherOnboardingProfile?.institutionName
    || mockData.teacher.institutionName;
  const className = propClassName
    || demoData?.profile.className
    || teacherOnboardingProfile?.className
    || mockData.teacher.classes[0].name;
  const classId = propClassId
    || readClassIdFromLocation()
    || mockData.teacher.classes[0]?.id
    || null;
  const teacherName = propTeacherName
    || demoData?.profile.name
    || teacherOnboardingProfile?.name
    || mockData.teacher.name;
  const teacherId = propTeacherId
    || demoData?.profile.id
    || teacherOnboardingProfile?.email
    || mockData.teacher.id;

  const [activeTab, setActiveTab] = useState('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('name');

  const handleClassRealtimeUpdate = useCallback(() => {
    setLatestRealtimeAt(new Date().toLocaleTimeString());
  }, []);

  useClassRealtime(classId, handleClassRealtimeUpdate);

  // const students = mockData.students;
  const students: DashboardStudent[] = demoData?.students || (() => {
    // Use unified rule-engine-backed students as single source of truth
    try {
      const unified = getAllUnifiedStudents(teacherId);
      return unified.map(u => ({
        id: u.id,
        name: u.name,
        avatar: u.avatar,
        group: u.group,
        lastActivity: u.lastActivity,
        // metrics shape expected by existing UI
        metrics: {
          cognitiveScore: u.cognitive,
          eqScore: u.eq,
          logicScore: u.logic,
          behavioralScore: u.behavioral,
          overallScore: u.overall,
          trend: u.trend,
        },
        status: u.status,
      })) as DashboardStudent[];
    } catch (e) {
      // Fallback to mock data in case of issues
      // eslint-disable-next-line no-console
      console.error('Unified metrics service error, falling back to mock data', e);
      return mockData.students as DashboardStudent[];
    }
  })();

  const classPulse = demoData?.classPulse || mockData.classPulse;

  const studentCount = students.length;
  const isNearLimit = studentCount >= MAX_FREE_STUDENTS * 0.8;
  const isAtLimit = studentCount >= MAX_FREE_STUDENTS;

  const filteredStudents = useMemo(() => {
    let filtered = [...students];

    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.group?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(s => s.status === filterStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'overallScore':
          return b.metrics.overallScore - a.metrics.overallScore;
        case 'lastActivity':
          return b.lastActivity.getTime() - a.lastActivity.getTime();
        case 'status': {
          const statusOrder = { 'at-risk': 0, 'needs-help': 1, 'on-track': 2, 'expert': 3 };
          return statusOrder[a.status] - statusOrder[b.status];
        }
        default:
          return 0;
      }
    });

    return filtered;
  }, [students, searchQuery, filterStatus, sortBy]);

  // Calculate activity status from date
  const getActivityStatus = (lastActivity: Date): { label: string; daysAgo: number } => {
    const now = new Date();
    const diffMs = now.getTime() - lastActivity.getTime();
    const daysAgo = Math.floor(diffMs / (24 * 60 * 60 * 1000));

    if (daysAgo === 0) return { label: 'Today', daysAgo: 0 };
    if (daysAgo === 1) return { label: '1d', daysAgo: 1 };
    return { label: `${daysAgo}d`, daysAgo };
  };

  const getActivityIndicator = (student: { lastActivity: Date } | StudentWithMetrics) => {
    const activity = getActivityStatus(student.lastActivity);

    if (activity.daysAgo === 0) {
      return <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" title="Active today" />;
    } else if (activity.daysAgo === 1) {
      return <span className="w-2 h-2 rounded-full bg-green-400" title="Active yesterday" />;
    } else if (activity.daysAgo <= 3) {
      return <span className="w-2 h-2 rounded-full bg-yellow-400" title={`${activity.daysAgo}d ago`} />;
    } else {
      return <span className="w-2 h-2 rounded-full bg-red-400" title={`${activity.daysAgo}d ago`} />;
    }
  };

  const getStatusBadge = (status: StudentWithMetrics['status']) => {
    switch (status) {
      case 'on-track':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">On Track</Badge>;
      case 'needs-help':
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">Needs Help</Badge>;
      case 'expert':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">Expert</Badge>;
      case 'at-risk':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">At Risk</Badge>;
    }
  };

  const getTrendIcon = (trend: 'improving' | 'stable' | 'declining') => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-3 h-3 text-green-500" />;
      case 'declining':
        return <TrendingDown className="w-3 h-3 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Language Switcher - Available on all dashboard screens */}
      <LanguageSwitcherFloat />

      {/* Header - Mobile First Design */}
      <header className="bg-card/95 backdrop-blur-sm border-b border-border px-3 sm:px-4 py-3 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-muted rounded-lg transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Back to home"
              title="Back to Home"
            >
              <Menu className="w-5 h-5 text-foreground" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground truncate">{institutionName}</p>
              <h1 className="font-bold text-foreground text-sm sm:text-base truncate">{className}</h1>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <ModeSwitch />
            {latestRealtimeAt ? (
              <Badge variant="outline" className="hidden md:inline-flex text-xs px-2 py-1 bg-emerald-50 text-emerald-700 border-emerald-200">
                Live • {latestRealtimeAt}
              </Badge>
            ) : null}
            {/* Teacher name */}
            <span className="hidden md:block text-sm text-muted-foreground mr-2">
              👋 {teacherName}
            </span>
            <Badge variant="outline" className="text-xs px-2 py-1 bg-muted/50">
              <span className="sm:hidden">{studentCount}</span>
              <span className="hidden sm:inline">{studentCount}/{MAX_FREE_STUDENTS}</span>
            </Badge>
            <ThemeSwitcher variant="dropdown" />
            <Button variant="ghost" size="icon" className="min-h-[44px] min-w-[44px]" title="Settings">
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="p-4 max-w-6xl mx-auto pb-20">
        {classId ? (
          <button
            type="button"
            onClick={() => navigate(`/teacher/class/${classId}`)}
            className="mb-4 w-full rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary/60"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Class card</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-bold text-foreground">{className}</p>
                <p className="text-sm text-muted-foreground">Open the live class view and heatmap</p>
              </div>
              <span className="text-sm font-semibold text-primary">Open →</span>
            </div>
          </button>
        ) : null}

        {/* Student Limit Warning */}
        {isNearLimit && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-4 p-3 rounded-lg flex items-center justify-between ${
              isAtLimit ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className={`w-5 h-5 ${isAtLimit ? 'text-red-500' : 'text-amber-500'}`} />
              <span className={`text-sm ${isAtLimit ? 'text-red-700' : 'text-amber-700'}`}>
                {isAtLimit
                  ? `Student limit reached (${MAX_FREE_STUDENTS}). Upgrade to add more.`
                  : `Approaching student limit (${studentCount}/${MAX_FREE_STUDENTS}).`}
              </span>
            </div>
            <Button size="sm" variant={isAtLimit ? 'default' : 'outline'}>
              Upgrade
            </Button>
          </motion.div>
        )}

        {/* Class Pulse - Always visible */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="grid grid-cols-3 gap-3">
            <Card className="text-center border-red-200 bg-gradient-to-br from-red-50 to-white">
              <CardContent className="pt-4 pb-3">
                <TrendingDown className="w-6 h-6 text-red-500 mx-auto mb-1" />
                <p className="text-2xl font-black text-red-700">{classPulse.struggling}</p>
                <p className="text-xs text-red-600">Struggling</p>
              </CardContent>
            </Card>
            <Card className="text-center border-green-200 bg-gradient-to-br from-green-50 to-white">
              <CardContent className="pt-4 pb-3">
                <TrendingUp className="w-6 h-6 text-green-500 mx-auto mb-1" />
                <p className="text-2xl font-black text-green-700">{classPulse.excelling}</p>
                <p className="text-xs text-green-600">Excelling</p>
              </CardContent>
            </Card>
            <Card className="text-center border-blue-200 bg-gradient-to-br from-blue-50 to-white">
              <CardContent className="pt-4 pb-3">
                <Clock className="w-6 h-6 text-blue-500 mx-auto mb-1" />
                <p className="text-2xl font-black text-blue-700">{classPulse.avgTimeMinutes}m</p>
                <p className="text-xs text-blue-600">Avg Time</p>
              </CardContent>
            </Card>
          </div>
        </motion.section>

        {/* Tabbed Interface - Mobile First */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-6 h-auto p-1 bg-muted/80">
            <TabsTrigger
              value="students"
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 py-2 px-0.5 sm:px-2 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm min-h-[48px]"
            >
              <Users className="w-4 h-4 flex-shrink-0" />
              <span className="truncate hidden sm:inline">Students</span>
            </TabsTrigger>
            <TabsTrigger
              value="assignments"
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 py-2 px-0.5 sm:px-2 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm min-h-[48px]"
            >
              <BookOpen className="w-4 h-4 flex-shrink-0" />
              <span className="truncate hidden sm:inline">Assign</span>
            </TabsTrigger>
            <TabsTrigger
              value="compete"
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 py-2 px-0.5 sm:px-2 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm min-h-[48px]"
            >
              <Trophy className="w-4 h-4 flex-shrink-0" />
              <span className="truncate hidden sm:inline">Compete</span>
            </TabsTrigger>
            <TabsTrigger
              value="data"
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 py-2 px-0.5 sm:px-2 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm min-h-[48px]"
            >
              <Layers className="w-4 h-4 flex-shrink-0" />
              <span className="truncate hidden sm:inline">Data</span>
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 py-2 px-0.5 sm:px-2 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm min-h-[48px]"
            >
              <BarChart3 className="w-4 h-4 flex-shrink-0" />
              <span className="truncate hidden sm:inline">Stats</span>
            </TabsTrigger>
            <TabsTrigger
              value="reports"
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 py-2 px-0.5 sm:px-2 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm min-h-[48px]"
            >
              <FileText className="w-4 h-4 flex-shrink-0" />
              <span className="truncate hidden sm:inline">Reports</span>
            </TabsTrigger>
          </TabsList>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Student Grid ({students.length} Students)
                  </CardTitle>

                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 h-9 w-40"
                      />
                    </div>
                    <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as FilterType)}>
                      <SelectTrigger className="w-32 h-9">
                        <Filter className="w-4 h-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="expert">Expert</SelectItem>
                        <SelectItem value="on-track">On Track</SelectItem>
                        <SelectItem value="needs-help">Needs Help</SelectItem>
                        <SelectItem value="at-risk">At Risk</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Table Header */}
                <div className="hidden sm:grid grid-cols-12 gap-2 px-3 py-2 bg-muted rounded-lg text-xs font-medium text-muted-foreground mb-2">
                  <div className="col-span-3">Name</div>
                  <div className="col-span-1 text-center">Activity</div>
                  <div className="col-span-2 text-center">Cognitive</div>
                  <div className="col-span-2 text-center">EQ</div>
                  <div className="col-span-2 text-center">Overall</div>
                  <div className="col-span-1 text-center">Status</div>
                  <div className="col-span-1"></div>
                </div>

                {/* Student Rows */}
                <div className="space-y-2">
                  {filteredStudents.map((student, index) => {
                    const activity = getActivityStatus(student.lastActivity);
                    return (
                    <motion.div
                      key={student.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.02 * Math.min(index, 10) }}
                      className="grid grid-cols-12 gap-2 items-center p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      {/* Name */}
                      <div className="col-span-6 sm:col-span-3 flex items-center gap-2">
                        <span className="text-xl">{student.avatar}</span>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{student.name}</p>
                          {student.group && (
                            <p className="text-xs text-muted-foreground truncate">{student.group}</p>
                          )}
                        </div>
                      </div>

                      {/* Activity */}
                      <div className="col-span-3 sm:col-span-1 flex items-center justify-center gap-1">
                        {getActivityIndicator(student)}
                        <span className="text-xs text-muted-foreground hidden sm:inline">
                          {activity.label}
                        </span>
                      </div>

                      {/* Cognitive Skill */}
                      <div className="col-span-6 sm:col-span-2">
                        <div className="flex items-center gap-1">
                          <Progress value={student.metrics.cognitiveScore} className="h-2 flex-1" />
                          <span className="text-xs font-medium w-8">{student.metrics.cognitiveScore}%</span>
                        </div>
                      </div>

                      {/* EQ Skill */}
                      <div className="col-span-6 sm:col-span-2">
                        <div className="flex items-center gap-1">
                          <Progress value={student.metrics.eqScore} className="h-2 flex-1" />
                          <span className="text-xs font-medium w-8">{student.metrics.eqScore}%</span>
                        </div>
                      </div>

                      {/* Overall Score with Trend */}
                      <div className="col-span-4 sm:col-span-2">
                        <div className="flex items-center justify-center gap-1">
                          <span className="text-sm font-bold">{student.metrics.overallScore}%</span>
                          {getTrendIcon(student.metrics.trend)}
                        </div>
                      </div>

                      {/* Status */}
                      <div className="col-span-4 sm:col-span-1 flex justify-center">
                        {getStatusBadge(student.status as StudentWithMetrics['status'])}
                      </div>

                      {/* Actions */}
                      <div className="col-span-2 sm:col-span-1 flex justify-end gap-1">
                        <button className="p-1.5 hover:bg-muted rounded" title="View details">
                          <Eye className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button className="p-1.5 hover:bg-muted rounded" title="More options">
                          <MoreVertical className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                    </motion.div>
                  )})}
                </div>

                {filteredStudents.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No students found matching your criteria.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" className="flex-1 min-w-[140px]" disabled={isAtLimit}>
                <UserPlus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
              <Button variant="outline" className="flex-1 min-w-[140px]">
                <Users className="w-4 h-4 mr-2" />
                Manage Groups
              </Button>
              <Button variant="outline" className="flex-1 min-w-[140px]">
                <Download className="w-4 h-4 mr-2" />
                Export List
              </Button>
            </div>
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-8">
            {/* Game Assignments */}
            <AssignmentManager teacherId={teacherId} maxStudents={MAX_FREE_STUDENTS} />

            {/* Content Presenter (Poems, Stories, Tasks) */}
            <div className="border-t border-border pt-8">
              <TaskPusher
                teacherId={teacherId}
                students={students.map(s => ({
                  id: s.id,
                  name: s.name,
                  avatar: s.avatar,
                  group: s.group,
                }))}
              />
            </div>
          </TabsContent>

          {/* Competitions Tab */}
          <TabsContent value="compete">
            <CompetitionBuilder
              teacherId={teacherId}
              classAgeRange={{ min: 6, max: 12 }}
            />
          </TabsContent>

          {/* Data Views Tab */}
          <TabsContent value="data">
            <DataViewsPanel
              teacherId={teacherId}
              students={(demoData?.students || MOCK_STUDENTS).map(s => ({
                studentId: s.id,
                studentName: s.name,
                avatar: s.avatar,
                parentEmail: 'parentEmail' in s ? s.parentEmail : s.parentEmail,
                consentStatus: 'consentStatus' in s ? s.consentStatus : 'granted',
                homeDataAvailable: 'homeDataAvailable' in s ? s.homeDataAvailable : true,
                classroomDataAvailable: true,
                consentGrantedAt: ('consentStatus' in s ? s.consentStatus : 'granted') === 'granted'
                  ? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                  : undefined,
                consentRequestedAt: ('consentStatus' in s ? s.consentStatus : 'granted') === 'pending'
                  ? new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
                  : undefined,
              }))}
            />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <StudentAnalyticsPanel
              teacherId={teacherId}
            />
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports">
            <ReportsPanel
              teacherId={teacherId}
              teacherName={teacherName}
              className={className}
              institutionName={institutionName}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default TeacherDashboard;
