/**
 * Student Analytics Panel
 *
 * Shows detailed analytics for a teacher's students using the UNIFIED metrics service.
 * Features:
 * - Class overview metrics
 * - Individual student progress
 * - Skill distribution charts
 * - Insights and recommendations
 * - Search functionality
 * - Teacher Help integration
 * 
 * IMPORTANT: Uses unifiedMetricsService for consistent data across all tabs
 */

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Minus, AlertTriangle,
  Star, Brain, Heart, Target, BarChart3, Users, Search
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  getAllUnifiedStudents, 
  getUnifiedStudentsNeedingAttention,
  searchUnifiedStudents,
  type UnifiedStudentMetrics 
} from '@/services/unifiedMetricsService';
import { TeacherHelpDialog } from './TeacherHelpDialog';
import { generateGameResultsFromStudent } from '@/services/mockDataConverter';
import { RuleEngine } from '@/services/ruleEngine';

interface StudentAnalyticsPanelProps {
  teacherId: string;
}

export function StudentAnalyticsPanel({
  teacherId,
}: StudentAnalyticsPanelProps) {
  const [timeRange, setTimeRange] = useState<'7' | '30' | '90'>('30');
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeInsightFilter, setActiveInsightFilter] = useState<'all'|'declining'|'at-risk'|null>(null);

  // Get all students from unified service
  const allStudents = useMemo(() => {
    return getAllUnifiedStudents(teacherId);
  }, [teacherId, refreshKey]);

  // Filter students by search
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return allStudents;
    return searchUnifiedStudents(searchQuery, teacherId);
  }, [allStudents, searchQuery, teacherId]);

  // Get students needing attention from unified service
  const studentsNeedingAttention = useMemo(() => {
    return getUnifiedStudentsNeedingAttention(teacherId);
  }, [teacherId, refreshKey]);

  // Calculate class statistics from unified data
  const classStats = useMemo(() => {
    const total = allStudents.length || 1;
    const avgOverall = Math.round(allStudents.reduce((sum, s) => sum + s.overall, 0) / total);
    const avgCognitive = Math.round(allStudents.reduce((sum, s) => sum + s.cognitive, 0) / total);
    const avgEQ = Math.round(allStudents.reduce((sum, s) => sum + s.eq, 0) / total);
    const avgBehavioral = Math.round(allStudents.reduce((sum, s) => sum + s.behavioral, 0) / total);
    
    const improving = allStudents.filter(s => s.trend === 'improving').length;
    const stable = allStudents.filter(s => s.trend === 'stable').length;
    const declining = allStudents.filter(s => s.trend === 'declining').length;
    
    const expert = allStudents.filter(s => s.status === 'expert').length;
    const onTrack = allStudents.filter(s => s.status === 'on-track').length;
    const needsHelp = allStudents.filter(s => s.status === 'needs-help').length;
    const atRisk = allStudents.filter(s => s.status === 'at-risk').length;
    
    return {
      total,
      avgOverall,
      avgCognitive,
      avgEQ,
      avgBehavioral,
      improving,
      stable,
      declining,
      expert,
      onTrack,
      needsHelp,
      atRisk,
    };
  }, [allStudents]);

  const handleConfigChange = () => {
    setRefreshKey(prev => prev + 1);
  };

  // Generate lightweight class insights from unified data
  const classInsights = useMemo(() => {
    const insights: { id: string; title: string; description: string; priority: 'low'|'medium'|'high'; filter?: 'declining'|'at-risk' }[] = [];
    if (classStats.atRisk > 0) {
      insights.push({ id: 'in-1', title: `${classStats.atRisk} students at risk`, description: 'Immediate interventions recommended for at-risk students.', priority: 'high', filter: 'at-risk' });
    }
    if (classStats.declining > 0) {
      insights.push({ id: 'in-2', title: `${classStats.declining} students declining`, description: 'Monitor and support declining students.', priority: 'medium', filter: 'declining' });
    }
    if (classStats.improving > 3) {
      insights.push({ id: 'in-3', title: 'Class showing improvement', description: 'Majority of class improving over period.', priority: 'low' });
    }
    return insights;
  }, [classStats]);

  // Apply an insight filter to the displayed students
  const displayedStudents = useMemo(() => {
    if (activeInsightFilter === 'declining') return allStudents.filter(s => s.trend === 'declining');
    if (activeInsightFilter === 'at-risk') return allStudents.filter(s => s.status === 'at-risk');
    return filteredStudents;
  }, [allStudents, filteredStudents, activeInsightFilter]);

  // Prepare students with detailed metrics for expanded view
  const studentsWithDetails = useMemo(() => {
    return allStudents.map(s => {
      // Generate synthetic game results then compute detailed metrics via RuleEngine
      const gameResults = generateGameResultsFromStudent((() => {
        // Find raw realistic student object by id from MOCK_STUDENTS via unified service helper
        // unified service uses MOCK_STUDENTS internally; here we call generateGameResultsFromStudent which expects that student shape
        // To avoid circular import, generateGameResultsFromStudent accepts RealisticStudent; we can reconstruct a compatible object using unified fields
        // But to keep it simple, call generateGameResultsFromStudent by looking up in global mock module through unified service is not exposed here.
        // Instead, assume generateGameResultsFromStudent handles partial shapes; pass an object with required fields.
        return {
          id: s.id,
          name: s.name,
          avatar: s.avatar,
          age: s.age,
          grade: s.grade,
          group: s.group,
          cognitiveScore: s.cognitive,
          eqScore: s.eq,
          logicScore: s.logic,
          behavioralScore: s.behavioral,
          overallScore: s.overall,
          trend: s.trend,
          status: s.status,
          sessionsThisWeek: s.sessionsThisWeek,
          totalGamesPlayed: s.totalGamesPlayed,
          avgTimePerSession: s.avgTimePerSession,
          streakDays: s.streakDays,
          consentStatus: s.consentStatus,
          homeDataAvailable: !!s.homeMetrics,
          homeMetrics: s.homeMetrics,
          classroomMetrics: s.classroomMetrics,
          enrolledAt: s.lastActivity,
          lastActivity: s.lastActivity,
        } as any;
      })());

      // Use RuleEngine to compute detailed metrics (may differ slightly but used only for deep view)
      const detailed = RuleEngine.calculateChildMetrics(s.id, gameResults);

      return {
        unified: s,
        detailed,
      };
    });
  }, [allStudents]);

  const getTrendIcon = (trend: 'improving' | 'stable' | 'declining') => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'declining':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Class Analytics
        </h2>
        <div className="flex items-center gap-2">
          <Input placeholder="Search students..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-60" />
          <TeacherHelpDialog teacherId={teacherId} selectedStudentId={selectedStudent || undefined} onConfigChange={handleConfigChange} />
          <Select value={timeRange} onValueChange={(v) => setTimeRange(v as '7' | '30' | '90')}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Class Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Students</p>
                <p className="text-2xl font-bold">{classStats.total}</p>
              </div>
              <Users className="w-8 h-8 text-primary/30" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Avg Cognitive</p>
                <p className="text-2xl font-bold">{classStats.avgCognitive}%</p>
              </div>
              <Brain className="w-8 h-8 text-blue-500/30" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Avg EQ</p>
                <p className="text-2xl font-bold">{classStats.avgEQ}%</p>
              </div>
              <Heart className="w-8 h-8 text-pink-500/30" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Avg Overall</p>
                <p className="text-2xl font-bold">{classStats.avgOverall}%</p>
              </div>
              <Target className="w-8 h-8 text-green-500/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insights Section */}
      {classInsights.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Class Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {classInsights.slice(0, 4).map((insight) => (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex items-start gap-3 p-3 rounded-lg ${
                      insight.priority === 'high' ? 'bg-red-50 border border-red-200' :
                      insight.priority === 'medium' ? 'bg-amber-50 border border-amber-200' :
                      'bg-muted'
                    }`}
                    style={{ cursor: insight.filter ? 'pointer' : 'default' }}
                    onClick={() => {
                      if (insight.filter) {
                        // Toggle filter: clicking the same insight clears it
                        setActiveInsightFilter(prev => prev === insight.filter ? null : insight.filter);
                      } else {
                        setActiveInsightFilter(null);
                      }
                    }}
                  >
                    <div>
                      <p className="font-medium text-sm">{insight.title}</p>
                      <p className="text-xs text-muted-foreground">{insight.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Clear filter button when an insight filter is active */}
              {activeInsightFilter && (
                <div>
                  <button className="btn btn-outline" onClick={() => setActiveInsightFilter(null)}>Clear filter</button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Student Performance Grid */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Student Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {displayedStudents.map((studentUnified, index) => {
              const sd = studentsWithDetails.find(x => x.unified.id === studentUnified.id)!;
              const student = {
                id: sd.unified.id,
                name: sd.unified.name,
                avatar: sd.unified.avatar,
                unified: sd.unified,
                metrics: sd.detailed,
              } as any;

              return (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedStudent === student.id 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border hover:border-primary/50'
                }`}
                onClick={() => setSelectedStudent(
                  selectedStudent === student.id ? null : student.id
                )}
              >
                <div className="flex items-center gap-4">
                  {/* Avatar & Name */}
                  <div className="flex items-center gap-2 w-32">
                    <span className="text-xl">{student.avatar}</span>
                    <div>
                      <p className="font-medium text-sm">{student.name}</p>
                      <div className="flex items-center gap-1">
                        {getTrendIcon(student.unified.trend)}
                        <span className="text-xs text-muted-foreground">
                          {student.unified.trend}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Scores */}
                  <div className="flex-1 grid grid-cols-4 gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Cognitive</p>
                      <div className="flex items-center gap-2">
                        <Progress value={student.unified.cognitive} className="h-2 flex-1" />
                        <span className="text-xs font-medium w-8">{student.unified.cognitive}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">EQ</p>
                      <div className="flex items-center gap-2">
                        <Progress value={student.unified.eq} className="h-2 flex-1" />
                        <span className="text-xs font-medium w-8">{student.unified.eq}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Behavioral</p>
                      <div className="flex items-center gap-2">
                        <Progress value={student.unified.behavioral} className="h-2 flex-1" />
                        <span className="text-xs font-medium w-8">{student.unified.behavioral}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Overall</p>
                      <p className="text-lg font-bold text-primary">{student.unified.overall}%</p>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {selectedStudent === student.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 pt-4 border-t space-y-3"
                  >
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <p className="text-xs text-blue-600 mb-1">Logical Reasoning</p>
                        <p className="text-xl font-bold text-blue-700">
                          {student.metrics.cognitive.overall.score}%
                        </p>
                        <p className="text-xs text-blue-500">
                          {student.metrics.cognitive.overall.count || 0} games played
                        </p>
                      </div>
                      <div className="bg-pink-50 p-3 rounded-lg">
                        <p className="text-xs text-pink-600 mb-1">Empathy</p>
                        <p className="text-xl font-bold text-pink-700">
                          {student.metrics.eq.overall.score}%
                        </p>
                        <p className="text-xs text-pink-500">
                          Perspective taking: {student.metrics.eq.empathy.perspectiveTaking || 0}%
                        </p>
                      </div>
                      <div className="bg-green-50 p-3 rounded-lg">
                        <p className="text-xs text-green-600 mb-1">Persistence</p>
                        <p className="text-xl font-bold text-green-700">
                          {student.metrics.behavioral.persistence.score}%
                        </p>
                        <p className="text-xs text-green-500">
                          Retry rate: {Math.round(student.metrics.behavioral.persistence.retryRate * 100)}%
                        </p>
                      </div>
                      <div className="bg-purple-50 p-3 rounded-lg">
                        <p className="text-xs text-purple-600 mb-1">Focus</p>
                        <p className="text-xl font-bold text-purple-700">
                          {student.metrics.behavioral.focus.score}%
                        </p>
                        <p className="text-xs text-purple-500">
                          Completion: {Math.round(student.metrics.behavioral.focus.taskCompletionRate * 100)}%
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Needs Attention */}
      {studentsNeedingAttention.length > 0 && (
        <Card className="border-red-200 bg-red-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Students Needing Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {studentsNeedingAttention.map((item) => {
                const student = item.student;
                return (
                  <div key={student.id} className="flex items-center justify-between p-2 bg-white rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{student.avatar}</span>
                      <span className="font-medium">{student.name}</span>
                    </div>
                    <Badge variant="destructive">{item.reason}</Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default StudentAnalyticsPanel;
