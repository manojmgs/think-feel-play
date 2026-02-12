/**
 * DataViewsPanel - Home vs Classroom Data Separation
 *
 * Features:
 * - View home data (if parent consented)
 * - View classroom data
 * - Combined data view
 * - Consent status indicators
 * - Request data access from parents
 *
 * Part of Phase 7: Data Views
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, School, Layers, Lock, Unlock, Eye, EyeOff,
  Send, CheckCircle, Clock, AlertCircle, X, Users,
  TrendingUp, TrendingDown, BarChart3, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

// Import realistic mock data
import { MOCK_STUDENTS, getStudentsWithConsent } from '@/services/realisticMockData';

// Types
export type ConsentStatus = 'granted' | 'pending' | 'denied' | 'not-requested';
export type DataEnvironment = 'home' | 'classroom' | 'combined';

export interface StudentDataAccess {
  studentId: string;
  studentName: string;
  avatar: string;
  parentEmail: string;
  consentStatus: ConsentStatus;
  consentRequestedAt?: Date;
  consentGrantedAt?: Date;
  homeDataAvailable: boolean;
  classroomDataAvailable: boolean;
}

export interface EnvironmentMetrics {
  environment: DataEnvironment;
  gamesPlayed: number;
  totalTime: number; // minutes
  averageScore: number;
  cognitiveScore: number;
  eqScore: number;
  behavioralScore: number;
  lastActivity?: Date;
}

export interface StudentDataComparison {
  studentId: string;
  studentName: string;
  avatar: string;
  homeMetrics?: EnvironmentMetrics;
  classroomMetrics?: EnvironmentMetrics;
  combinedMetrics?: EnvironmentMetrics;
  insights: string[];
}

interface DataViewsPanelProps {
  teacherId: string;
  students: StudentDataAccess[];
  onRequestAccess?: (studentId: string) => void;
}

// Sample data
const SAMPLE_STUDENTS: StudentDataAccess[] = [
  {
    studentId: '1',
    studentName: 'Aarav',
    avatar: '👦',
    parentEmail: 'parent1@email.com',
    consentStatus: 'granted',
    consentGrantedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    homeDataAvailable: true,
    classroomDataAvailable: true,
  },
  {
    studentId: '2',
    studentName: 'Sarah',
    avatar: '👧',
    parentEmail: 'parent2@email.com',
    consentStatus: 'pending',
    consentRequestedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    homeDataAvailable: false,
    classroomDataAvailable: true,
  },
  {
    studentId: '3',
    studentName: 'Mike',
    avatar: '👦',
    parentEmail: 'parent3@email.com',
    consentStatus: 'denied',
    homeDataAvailable: false,
    classroomDataAvailable: true,
  },
  {
    studentId: '4',
    studentName: 'Emma',
    avatar: '👧',
    parentEmail: 'parent4@email.com',
    consentStatus: 'not-requested',
    homeDataAvailable: false,
    classroomDataAvailable: true,
  },
  {
    studentId: '5',
    studentName: 'Lily',
    avatar: '👧',
    parentEmail: 'parent5@email.com',
    consentStatus: 'granted',
    consentGrantedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    homeDataAvailable: true,
    classroomDataAvailable: true,
  },
];

// Generate comparison data from realistic mock data
const generateRealisticComparisons = (): StudentDataComparison[] => {
  return getStudentsWithConsent().slice(0, 12).map(student => {
    const homeMetrics = student.homeMetrics;
    const classroomMetrics = student.classroomMetrics;

    // Generate insights based on data
    const insights: string[] = [];
    if (homeMetrics && classroomMetrics) {
      const scoreDiff = classroomMetrics.avgScore - homeMetrics.avgScore;
      if (scoreDiff > 5) {
        insights.push(`Performs better in classroom environment (+${scoreDiff}%)`);
      } else if (scoreDiff < -5) {
        insights.push(`Performs better in home environment (${Math.abs(scoreDiff)}% higher)`);
      } else {
        insights.push('Consistent performance across environments');
      }

      if (homeMetrics.gamesPlayed > classroomMetrics.gamesPlayed * 1.5) {
        insights.push('High self-motivation - plays more games at home');
      }

      if (student.streakDays > 7) {
        insights.push(`Strong consistency - ${student.streakDays} day streak`);
      }

      if (student.trend === 'improving') {
        insights.push('Showing improvement trend recently');
      }
    }

    return {
      studentId: student.id,
      studentName: student.name,
      avatar: student.avatar,
      homeMetrics: homeMetrics ? {
        environment: 'home' as const,
        gamesPlayed: homeMetrics.gamesPlayed,
        totalTime: homeMetrics.totalTime,
        averageScore: homeMetrics.avgScore,
        cognitiveScore: student.cognitiveScore - 5 + Math.floor(Math.random() * 10),
        eqScore: student.eqScore - 5 + Math.floor(Math.random() * 10),
        behavioralScore: student.behavioralScore - 5 + Math.floor(Math.random() * 10),
        lastActivity: student.lastActivity,
      } : undefined,
      classroomMetrics: classroomMetrics ? {
        environment: 'classroom' as const,
        gamesPlayed: classroomMetrics.gamesPlayed,
        totalTime: classroomMetrics.totalTime,
        averageScore: classroomMetrics.avgScore,
        cognitiveScore: student.cognitiveScore,
        eqScore: student.eqScore,
        behavioralScore: student.behavioralScore,
        lastActivity: new Date(),
      } : undefined,
      combinedMetrics: {
        environment: 'combined' as const,
        gamesPlayed: student.totalGamesPlayed,
        totalTime: (homeMetrics?.totalTime || 0) + (classroomMetrics?.totalTime || 0),
        averageScore: student.overallScore,
        cognitiveScore: student.cognitiveScore,
        eqScore: student.eqScore,
        behavioralScore: student.behavioralScore,
      },
      insights,
    };
  });
};

const SAMPLE_COMPARISONS: StudentDataComparison[] = generateRealisticComparisons();

export function DataViewsPanel({
  teacherId,
  students = SAMPLE_STUDENTS,
  onRequestAccess,
}: DataViewsPanelProps) {
  const [activeView, setActiveView] = useState<'consent' | 'comparison'>('consent');
  const [selectedStudent, setSelectedStudent] = useState<StudentDataComparison | null>(null);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [studentToRequest, setStudentToRequest] = useState<StudentDataAccess | null>(null);

  // Generate comparisons from students with consent
  const comparisons = useMemo(() => {
    return students
      .filter(s => s.consentStatus === 'granted' && s.homeDataAvailable)
      .map(student => {
        // Find matching realistic student data
        const realisticStudent = MOCK_STUDENTS.find(m => m.id === student.studentId);
        if (!realisticStudent) return null;

        const homeMetrics = realisticStudent.homeMetrics;
        const classroomMetrics = realisticStudent.classroomMetrics;

        const insights: string[] = [];
        if (homeMetrics && classroomMetrics) {
          const scoreDiff = classroomMetrics.avgScore - homeMetrics.avgScore;
          if (scoreDiff > 5) {
            insights.push(`Performs better in classroom (+${scoreDiff}%)`);
          } else if (scoreDiff < -5) {
            insights.push(`Performs better at home (+${Math.abs(scoreDiff)}%)`);
          } else {
            insights.push('Consistent across environments');
          }

          if (realisticStudent.streakDays > 7) {
            insights.push(`${realisticStudent.streakDays} day learning streak`);
          }

          if (realisticStudent.trend === 'improving') {
            insights.push('Showing improvement trend');
          }
        }

        return {
          studentId: student.studentId,
          studentName: student.studentName,
          avatar: student.avatar,
          homeMetrics: homeMetrics ? {
            environment: 'home' as const,
            gamesPlayed: homeMetrics.gamesPlayed,
            totalTime: homeMetrics.totalTime,
            averageScore: homeMetrics.avgScore,
            cognitiveScore: realisticStudent.cognitiveScore - 3,
            eqScore: realisticStudent.eqScore - 2,
            behavioralScore: realisticStudent.behavioralScore - 2,
            lastActivity: realisticStudent.lastActivity,
          } : undefined,
          classroomMetrics: classroomMetrics ? {
            environment: 'classroom' as const,
            gamesPlayed: classroomMetrics.gamesPlayed,
            totalTime: classroomMetrics.totalTime,
            averageScore: classroomMetrics.avgScore,
            cognitiveScore: realisticStudent.cognitiveScore,
            eqScore: realisticStudent.eqScore,
            behavioralScore: realisticStudent.behavioralScore,
            lastActivity: new Date(),
          } : undefined,
          combinedMetrics: {
            environment: 'combined' as const,
            gamesPlayed: realisticStudent.totalGamesPlayed,
            totalTime: (homeMetrics?.totalTime || 0) + (classroomMetrics?.totalTime || 0),
            averageScore: realisticStudent.overallScore,
            cognitiveScore: realisticStudent.cognitiveScore,
            eqScore: realisticStudent.eqScore,
            behavioralScore: realisticStudent.behavioralScore,
          },
          insights,
        } as StudentDataComparison;
      })
      .filter(Boolean) as StudentDataComparison[];
  }, [students]);

  // Consent statistics
  const consentStats = useMemo(() => {
    const granted = students.filter(s => s.consentStatus === 'granted').length;
    const pending = students.filter(s => s.consentStatus === 'pending').length;
    const denied = students.filter(s => s.consentStatus === 'denied').length;
    const notRequested = students.filter(s => s.consentStatus === 'not-requested').length;

    return { granted, pending, denied, notRequested, total: students.length };
  }, [students]);

  const getConsentBadge = (status: ConsentStatus) => {
    switch (status) {
      case 'granted':
        return <Badge className="bg-green-100 text-green-700 border-green-200">✓ Shared</Badge>;
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-700 border-amber-200">⏳ Pending</Badge>;
      case 'denied':
        return <Badge className="bg-red-100 text-red-700 border-red-200">✗ Denied</Badge>;
      case 'not-requested':
        return <Badge className="bg-gray-100 text-gray-600 border-gray-200">Not Requested</Badge>;
    }
  };

  const handleRequestAccess = (student: StudentDataAccess) => {
    setStudentToRequest(student);
    setRequestDialogOpen(true);
  };

  const confirmRequestAccess = () => {
    if (studentToRequest) {
      onRequestAccess?.(studentToRequest.studentId);
      // In real app, this would send a request to the parent
    }
    setRequestDialogOpen(false);
    setStudentToRequest(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            Data Views
          </h2>
          <p className="text-sm text-muted-foreground">
            View home and classroom data (with parent consent)
          </p>
        </div>
      </div>

      {/* Consent Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4 text-center">
            <Unlock className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-700">{consentStats.granted}</p>
            <p className="text-xs text-green-600">Data Shared</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4 text-center">
            <Clock className="w-6 h-6 text-amber-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-amber-700">{consentStats.pending}</p>
            <p className="text-xs text-amber-600">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4 text-center">
            <Lock className="w-6 h-6 text-red-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-red-700">{consentStats.denied}</p>
            <p className="text-xs text-red-600">Denied</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4 text-center">
            <EyeOff className="w-6 h-6 text-gray-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-700">{consentStats.notRequested}</p>
            <p className="text-xs text-gray-600">Not Requested</p>
          </CardContent>
        </Card>
      </div>

      {/* View Tabs */}
      <Tabs value={activeView} onValueChange={(v) => setActiveView(v as any)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="consent" className="gap-2">
            <Users className="w-4 h-4" />
            Consent Status
          </TabsTrigger>
          <TabsTrigger value="comparison" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Environment Comparison
          </TabsTrigger>
        </TabsList>

        {/* Consent Status Tab */}
        <TabsContent value="consent" className="space-y-3 mt-4">
          {students.map((student) => (
            <Card key={student.studentId} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{student.avatar}</span>
                    <div>
                      <p className="font-medium text-foreground">{student.studentName}</p>
                      <p className="text-xs text-muted-foreground">{student.parentEmail}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Data availability icons */}
                    <div className="flex gap-1">
                      <div className={`p-1.5 rounded ${student.homeDataAvailable ? 'bg-green-100' : 'bg-gray-100'}`}>
                        <Home className={`w-4 h-4 ${student.homeDataAvailable ? 'text-green-600' : 'text-gray-400'}`} />
                      </div>
                      <div className={`p-1.5 rounded ${student.classroomDataAvailable ? 'bg-blue-100' : 'bg-gray-100'}`}>
                        <School className={`w-4 h-4 ${student.classroomDataAvailable ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                    </div>

                    {getConsentBadge(student.consentStatus)}

                    {/* Actions */}
                    {student.consentStatus === 'not-requested' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRequestAccess(student)}
                        className="gap-1"
                      >
                        <Send className="w-3 h-3" />
                        Request
                      </Button>
                    )}

                    {student.consentStatus === 'granted' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const comparison = comparisons.find(c => c.studentId === student.studentId);
                          if (comparison) {
                            setSelectedStudent(comparison);
                            setActiveView('comparison');
                          }
                        }}
                        className="gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </Button>
                    )}
                  </div>
                </div>

                {/* Consent timestamps */}
                {student.consentRequestedAt && student.consentStatus === 'pending' && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Requested {student.consentRequestedAt.toLocaleDateString()}
                  </p>
                )}
                {student.consentGrantedAt && student.consentStatus === 'granted' && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Consent granted {student.consentGrantedAt.toLocaleDateString()}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Environment Comparison Tab */}
        <TabsContent value="comparison" className="space-y-4 mt-4">
          {/* Info Banner */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800">
                    Home vs Classroom Comparison
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Compare student performance in different environments. Only available for students whose parents have shared home data.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comparison Cards */}
          {comparisons.map((comparison) => (
            <Card
              key={comparison.studentId}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedStudent(comparison)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{comparison.avatar}</span>
                    <div>
                      <p className="font-bold text-foreground">{comparison.studentName}</p>
                      <p className="text-xs text-muted-foreground">
                        {comparison.combinedMetrics?.gamesPlayed} total games played
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>

                {/* Mini comparison */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-orange-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Home className="w-4 h-4 text-orange-600" />
                      <span className="text-xs font-medium text-orange-700">Home</span>
                    </div>
                    <p className="text-xl font-bold text-orange-700">
                      {comparison.homeMetrics?.averageScore}%
                    </p>
                    <p className="text-xs text-orange-600">
                      {comparison.homeMetrics?.gamesPlayed} games
                    </p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <School className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-medium text-blue-700">Classroom</span>
                    </div>
                    <p className="text-xl font-bold text-blue-700">
                      {comparison.classroomMetrics?.averageScore}%
                    </p>
                    <p className="text-xs text-blue-600">
                      {comparison.classroomMetrics?.gamesPlayed} games
                    </p>
                  </div>
                </div>

                {/* Key insight */}
                {comparison.insights[0] && (
                  <div className="mt-3 p-2 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      💡 {comparison.insights[0]}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {comparisons.length === 0 && (
            <Card className="py-12 text-center">
              <Lock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">
                No home data available. Request consent from parents to see comparisons.
              </p>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Request Access Dialog */}
      <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Home Data Access</DialogTitle>
            <DialogDescription>
              Send a request to {studentToRequest?.studentName}'s parent to share home learning data.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <p className="text-sm text-foreground mb-2">
                  <strong>What will be shared:</strong>
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Games played at home</li>
                  <li>• Performance scores and progress</li>
                  <li>• Time spent learning</li>
                  <li>• Skill development trends</li>
                </ul>
              </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground mt-4">
              The parent will receive an email at <strong>{studentToRequest?.parentEmail}</strong> and can approve or deny this request.
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRequestDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmRequestAccess} className="gap-2">
              <Send className="w-4 h-4" />
              Send Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Student Detail Dialog */}
      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedStudent && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <span className="text-2xl">{selectedStudent.avatar}</span>
                  {selectedStudent.studentName} - Environment Comparison
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Metrics Comparison */}
                <div className="grid grid-cols-3 gap-4">
                  {/* Home */}
                  <Card className="bg-orange-50 border-orange-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Home className="w-4 h-4 text-orange-600" />
                        Home
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <p className="text-xs text-orange-600">Cognitive</p>
                        <Progress value={selectedStudent.homeMetrics?.cognitiveScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.homeMetrics?.cognitiveScore}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-orange-600">EQ</p>
                        <Progress value={selectedStudent.homeMetrics?.eqScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.homeMetrics?.eqScore}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-orange-600">Behavioral</p>
                        <Progress value={selectedStudent.homeMetrics?.behavioralScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.homeMetrics?.behavioralScore}%</p>
                      </div>
                      <div className="pt-2 border-t">
                        <p className="text-xs text-muted-foreground">
                          {selectedStudent.homeMetrics?.gamesPlayed} games • {selectedStudent.homeMetrics?.totalTime}min
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Classroom */}
                  <Card className="bg-blue-50 border-blue-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <School className="w-4 h-4 text-blue-600" />
                        Classroom
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <p className="text-xs text-blue-600">Cognitive</p>
                        <Progress value={selectedStudent.classroomMetrics?.cognitiveScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.classroomMetrics?.cognitiveScore}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-600">EQ</p>
                        <Progress value={selectedStudent.classroomMetrics?.eqScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.classroomMetrics?.eqScore}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-600">Behavioral</p>
                        <Progress value={selectedStudent.classroomMetrics?.behavioralScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.classroomMetrics?.behavioralScore}%</p>
                      </div>
                      <div className="pt-2 border-t">
                        <p className="text-xs text-muted-foreground">
                          {selectedStudent.classroomMetrics?.gamesPlayed} games • {selectedStudent.classroomMetrics?.totalTime}min
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Combined */}
                  <Card className="bg-purple-50 border-purple-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Layers className="w-4 h-4 text-purple-600" />
                        Combined
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <p className="text-xs text-purple-600">Cognitive</p>
                        <Progress value={selectedStudent.combinedMetrics?.cognitiveScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.combinedMetrics?.cognitiveScore}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-purple-600">EQ</p>
                        <Progress value={selectedStudent.combinedMetrics?.eqScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.combinedMetrics?.eqScore}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-purple-600">Behavioral</p>
                        <Progress value={selectedStudent.combinedMetrics?.behavioralScore} className="h-2" />
                        <p className="text-xs font-medium text-right">{selectedStudent.combinedMetrics?.behavioralScore}%</p>
                      </div>
                      <div className="pt-2 border-t">
                        <p className="text-xs text-muted-foreground">
                          {selectedStudent.combinedMetrics?.gamesPlayed} games • {selectedStudent.combinedMetrics?.totalTime}min
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Insights */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">💡 Insights</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {selectedStudent.insights.map((insight, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default DataViewsPanel;
