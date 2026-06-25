/**
 * Teacher Question Manager
 *
 * Allows teachers to:
 * - Browse system question banks
 * - Create custom questions from templates
 * - Assign questions to students/groups
 * - Track question effectiveness
 * - Manage question library
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  BookOpen,
  Users,
  TrendingUp,
  Edit,
  Trash2,
  Copy,
  Calendar,
  Target,
  BarChart3,
  Eye,
  FileText,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

import type {
  TeacherQuestion,
  QuestionAssignment,
  QuestionCategory,
} from '@pequemente/shared/types/teacherQuestions';
import type { DifficultyLevel } from '@/data/contentTemplates';
import { questionAnalyticsService } from '@/services/QuestionAnalyticsService';
import {
  CONSEQUENCE_QUESTION_TEMPLATE,
  SCENARIO_QUESTION_TEMPLATE,
  AGE_SPECIFIC_RULES,
  DIFFICULTY_GUIDELINES,
  questionValidator,
} from '@/services/QuestionTemplates';
import ConsequenceQuestionsAPI from '@/api/consequenceQuestions';
import ScenarioQuestionsAPI from '@/api/scenarioQuestions';

interface TeacherQuestionManagerProps {
  teacherId: string;
  teacherName: string;
  students: {
    id: string;
    name: string;
    age: number;
    group?: string;
  }[];
}

export function TeacherQuestionManager({
  teacherId,
  teacherName,
  students,
}: TeacherQuestionManagerProps) {
  // State management
  const [activeTab, setActiveTab] = useState<'browse' | 'custom' | 'assignments' | 'analytics' | 'templates'>('browse');
  const [teacherQuestions, setTeacherQuestions] = useState<TeacherQuestion[]>([]);
  const [assignments, setAssignments] = useState<QuestionAssignment[]>([]);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<QuestionCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [ageGroupFilter, setAgeGroupFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Template viewing
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [selectedQuestionType, setSelectedQuestionType] = useState<'consequence' | 'scenario'>('consequence');

  // System questions viewing
  const [viewingSystemQuestion, setViewingSystemQuestion] = useState<any>(null);

  // Load data
  useEffect(() => {
    loadTeacherQuestions();
    loadAssignments();
  }, [teacherId]);

  const loadTeacherQuestions = () => {
    // In production, load from Firebase
    // For now, load from localStorage
    try {
      const stored = localStorage.getItem(`teacher_questions_${teacherId}`);
      if (stored) {
        setTeacherQuestions(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load teacher questions', e);
    }
  };

  const saveTeacherQuestions = (questions: TeacherQuestion[]) => {
    try {
      localStorage.setItem(`teacher_questions_${teacherId}`, JSON.stringify(questions));
      setTeacherQuestions(questions);
    } catch (e) {
      console.error('Failed to save teacher questions', e);
    }
  };

  const loadAssignments = () => {
    try {
      const stored = localStorage.getItem(`question_assignments_${teacherId}`);
      if (stored) {
        setAssignments(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load assignments', e);
    }
  };

  const saveAssignments = (newAssignments: QuestionAssignment[]) => {
    try {
      localStorage.setItem(`question_assignments_${teacherId}`, JSON.stringify(newAssignments));
      setAssignments(newAssignments);
    } catch (e) {
      console.error('Failed to save assignments', e);
    }
  };

  // Analytics data
  const analyticsStats = questionAnalyticsService.getSummaryStats();
  const questionsNeedingAttention = questionAnalyticsService.getQuestionsNeedingAttention();

  // System question counts
  const systemQuestionCounts = {
    consequence: ConsequenceQuestionsAPI.counts.total(),
    scenario: ScenarioQuestionsAPI.list({}).length,
  };

  const getCategoryBadgeColor = (category: QuestionCategory): string => {
    const colors: Record<QuestionCategory, string> = {
      'think-feel': 'bg-purple-500/10 text-purple-600',
      'logic-detectives': 'bg-blue-500/10 text-blue-600',
      'language-games': 'bg-green-500/10 text-green-600',
      'spanish-sudoku': 'bg-yellow-500/10 text-yellow-600',
      'math-challenges': 'bg-red-500/10 text-red-600',
      'creative-thinking': 'bg-pink-500/10 text-pink-600',
      'custom': 'bg-gray-500/10 text-gray-600',
    };
    return colors[category] || 'bg-gray-500/10 text-gray-600';
  };

  const getDifficultyColor = (difficulty: DifficultyLevel): string => {
    const colors: Record<DifficultyLevel, string> = {
      easy: 'text-green-600',
      medium: 'text-yellow-600',
      hard: 'text-orange-600',
      expert: 'text-red-600',
    };
    return colors[difficulty];
  };

  const handleCreateQuestion = () => {
    toast.info('Question creation wizard coming soon!');
    // TODO: Open question creation dialog
  };

  const handleDuplicateQuestion = (questionId: string) => {
    const question = teacherQuestions.find(q => q.id === questionId);
    if (!question) return;

    const duplicate: TeacherQuestion = {
      ...question,
      id: `tq_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      version: 1,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      timesUsed: 0,
    };

    saveTeacherQuestions([...teacherQuestions, duplicate]);
    toast.success('Question duplicated!');
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;

    const updated = teacherQuestions.filter(q => q.id !== questionId);
    saveTeacherQuestions(updated);
    toast.success('Question deleted');
  };

  const handleCreateAssignment = () => {
    toast.info('Assignment creation coming soon!');
    // TODO: Open assignment creation dialog
  };

  const handleViewTemplate = (type: 'consequence' | 'scenario') => {
    setSelectedQuestionType(type);
    setShowTemplateDialog(true);
  };

  const handleDownloadTemplate = (type: 'consequence' | 'scenario') => {
    const template = type === 'consequence'
      ? CONSEQUENCE_QUESTION_TEMPLATE
      : SCENARIO_QUESTION_TEMPLATE;

    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}_question_template.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Template downloaded!');
  };

  // Get filtered system questions
  const getFilteredSystemQuestions = () => {
    let questions: any[] = [];

    if (categoryFilter === 'think-feel' || categoryFilter === 'all') {
      const ageGroup = ageGroupFilter === 'all' ? undefined : ageGroupFilter;
      const difficulty = difficultyFilter === 'all' ? undefined : difficultyFilter;
      const consequenceQs = ConsequenceQuestionsAPI.list({ ageGroup, difficulty });
      questions = [...questions, ...consequenceQs.map(q => ({ ...q, type: 'consequence' }))];
    }

    if (categoryFilter === 'logic-detectives' || categoryFilter === 'all') {
      const ageBand = ageGroupFilter === '8-10' || ageGroupFilter === '11-13' ? '8-12' : '12-15';
      const difficulty = difficultyFilter === 'all' ? undefined : difficultyFilter;
      const scenarioQs = ScenarioQuestionsAPI.list({ ageBand, difficulty });
      questions = [...questions, ...scenarioQs.map(q => ({ ...q, type: 'scenario' }))];
    }

    // Apply search filter
    if (searchQuery) {
      questions = questions.filter(q =>
        q.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (q.scenario?.setup || q.scenario?.text || '').toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return questions;
  };

  const systemQuestions = getFilteredSystemQuestions();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            Question Manager
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Browse, create, and assign questions to your students
          </p>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleCreateQuestion}>
            <Plus className="w-4 h-4 mr-2" />
            Create Question
          </Button>
          <Button variant="outline" onClick={handleCreateAssignment}>
            <Calendar className="w-4 h-4 mr-2" />
            New Assignment
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">System Questions</p>
                <p className="text-2xl font-bold">
                  {systemQuestionCounts.consequence + systemQuestionCounts.scenario}
                </p>
              </div>
              <BookOpen className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Your Questions</p>
                <p className="text-2xl font-bold text-primary">{teacherQuestions.length}</p>
              </div>
              <Edit className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Assignments</p>
                <p className="text-2xl font-bold text-blue-600">
                  {assignments.filter(a => a.status === 'active').length}
                </p>
              </div>
              <Target className="w-8 h-8 text-blue-600/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Need Attention</p>
                <p className="text-2xl font-bold text-orange-600">
                  {questionsNeedingAttention.length}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-600/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="browse">
            <Search className="w-4 h-4 mr-2" />
            Browse
          </TabsTrigger>
          <TabsTrigger value="templates">
            <FileText className="w-4 h-4 mr-2" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="custom">
            <Edit className="w-4 h-4 mr-2" />
            My Questions
          </TabsTrigger>
          <TabsTrigger value="assignments">
            <Users className="w-4 h-4 mr-2" />
            Assignments
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Browse System Questions Tab */}
        <TabsContent value="browse" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>System Question Bank ({systemQuestions.length} questions)</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search questions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Select value={categoryFilter} onValueChange={(v: any) => setCategoryFilter(v)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="think-feel">Think & Feel</SelectItem>
                    <SelectItem value="logic-detectives">Logic Detectives</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={difficultyFilter} onValueChange={(v: any) => setDifficultyFilter(v)}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                    <SelectItem value="expert">Expert</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={ageGroupFilter} onValueChange={setAgeGroupFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Age Group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ages</SelectItem>
                    <SelectItem value="3-5">Ages 3-5</SelectItem>
                    <SelectItem value="6-7">Ages 5-7</SelectItem>
                    <SelectItem value="8-10">Ages 8-10</SelectItem>
                    <SelectItem value="11-13">Ages 11-13</SelectItem>
                    <SelectItem value="14-18">Ages 14-17</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* System Questions List */}
              {systemQuestions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No questions match your filters</p>
                  <Button variant="outline" className="mt-4" onClick={() => {
                    setCategoryFilter('all');
                    setDifficultyFilter('all');
                    setAgeGroupFilter('all');
                    setSearchQuery('');
                  }}>
                    Clear Filters
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {systemQuestions.map((question) => (
                    <Card key={question.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getCategoryBadgeColor(question.type === 'consequence' ? 'think-feel' : 'logic-detectives')}>
                                {question.type === 'consequence' ? 'Think & Feel' : 'Logic Detectives'}
                              </Badge>
                              <Badge variant="outline">{question.ageGroup || question.ageBand}</Badge>
                              <span className={`text-sm font-medium ${getDifficultyColor(question.difficulty)}`}>
                                {question.difficulty}
                              </span>
                            </div>

                            <p className="font-mono text-sm text-muted-foreground mb-2">
                              ID: {question.id}
                            </p>

                            <p className="text-sm mb-2">
                              {question.scenario?.setup || question.scenario?.text || 'No description'}
                            </p>

                            {question.skill && (
                              <Badge variant="secondary" className="text-xs">
                                {question.skill}
                              </Badge>
                            )}
                          </div>

                          <div className="flex gap-2 ml-4">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setViewingSystemQuestion(question)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                // TODO: Add to assignment
                                toast.info('Add to assignment coming soon!');
                              }}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Use
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Question Templates & Guidelines</CardTitle>
              <p className="text-sm text-muted-foreground">
                Learn how to create questions that match our framework
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Question Type Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => handleViewTemplate('consequence')}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-purple-500/10 rounded-lg">
                        <BookOpen className="w-6 h-6 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2">Consequence Questions</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          For Think & Feel game. Students see consequences of their choices.
                        </p>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={(e) => {
                            e.stopPropagation();
                            handleViewTemplate('consequence');
                          }}>
                            <Eye className="w-4 h-4 mr-1" />
                            View Template
                          </Button>
                          <Button size="sm" variant="outline" onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadTemplate('consequence');
                          }}>
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => handleViewTemplate('scenario')}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-blue-500/10 rounded-lg">
                        <Target className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2">Scenario Questions</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          For Logic Detectives. 3-step consequence chains with reflection gates.
                        </p>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={(e) => {
                            e.stopPropagation();
                            handleViewTemplate('scenario');
                          }}>
                            <Eye className="w-4 h-4 mr-1" />
                            View Template
                          </Button>
                          <Button size="sm" variant="outline" onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadTemplate('scenario');
                          }}>
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Age-Specific Rules */}
              <div>
                <h3 className="font-semibold mb-4">Age-Specific Requirements</h3>
                <div className="space-y-3">
                  {Object.entries(AGE_SPECIFIC_RULES).map(([ageGroup, rules]) => (
                    <Card key={ageGroup}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline">{ageGroup}</Badge>
                              <span className="text-sm font-medium">{rules.name}</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {rules.complexity}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="secondary" className="text-xs">
                                {rules.choices.min}-{rules.choices.max} choices
                              </Badge>
                              {rules.features.slice(0, 3).map((feature, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {feature}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Difficulty Guidelines */}
              <div>
                <h3 className="font-semibold mb-4">Difficulty Level Guidelines</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(DIFFICULTY_GUIDELINES).map(([level, guide]) => (
                    <Card key={level}>
                      <CardContent className="pt-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`font-medium ${getDifficultyColor(level as DifficultyLevel)}`}>
                            {level.charAt(0).toUpperCase() + level.slice(1)}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {guide.avgTime}s avg
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {guide.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Target Success Rate: {guide.successRate}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* My Questions Tab */}
        <TabsContent value="custom" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>My Custom Questions ({teacherQuestions.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {teacherQuestions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Edit className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No custom questions yet</p>
                  <p className="text-sm mt-2">Create your first question to get started</p>
                  <Button className="mt-4" onClick={handleCreateQuestion}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Question
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {teacherQuestions.map((question) => (
                    <Card key={question.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getCategoryBadgeColor(question.category)}>
                                {question.category}
                              </Badge>
                              <Badge variant="outline">{question.ageGroup}</Badge>
                              <span className={`text-sm font-medium ${getDifficultyColor(question.difficulty)}`}>
                                {question.difficulty}
                              </span>
                            </div>

                            <p className="text-sm text-muted-foreground mb-2">
                              {question.skill} • Used {question.timesUsed} times
                            </p>

                            {question.notes && (
                              <p className="text-sm text-muted-foreground italic">
                                "{question.notes}"
                              </p>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDuplicateQuestion(question.id)}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => toast.info('Edit coming soon')}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteQuestion(question.id)}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Question Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>Assignment management interface</p>
                <Button className="mt-4" onClick={handleCreateAssignment}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Assignment
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Question Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-green-500/10 rounded-lg">
                  <p className="text-sm text-muted-foreground">Optimal Questions</p>
                  <p className="text-2xl font-bold text-green-600">{analyticsStats.optimal}</p>
                </div>
                <div className="p-4 bg-yellow-500/10 rounded-lg">
                  <p className="text-sm text-muted-foreground">Too Easy</p>
                  <p className="text-2xl font-bold text-yellow-600">{analyticsStats.tooEasy}</p>
                </div>
                <div className="p-4 bg-red-500/10 rounded-lg">
                  <p className="text-sm text-muted-foreground">Too Hard</p>
                  <p className="text-2xl font-bold text-red-600">{analyticsStats.tooHard}</p>
                </div>
              </div>

              {questionsNeedingAttention.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-4">Questions Needing Attention</h3>
                  <div className="space-y-2">
                    {questionsNeedingAttention.map((analytics) => (
                      <Card key={analytics.questionId}>
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-mono text-sm">{analytics.questionId}</p>
                              <p className="text-sm text-muted-foreground">
                                Success Rate: {(analytics.successRate * 100).toFixed(0)}% •
                                Avg Attempts: {analytics.averageAttempts.toFixed(1)}
                              </p>
                            </div>
                            <Badge
                              className={
                                analytics.effectiveness === 'too-easy'
                                  ? 'bg-yellow-500/10 text-yellow-600'
                                  : 'bg-red-500/10 text-red-600'
                              }
                            >
                              {analytics.effectiveness}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Question Preview Dialog */}
      <Dialog open={!!viewingSystemQuestion} onOpenChange={() => setViewingSystemQuestion(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Question Preview</DialogTitle>
            <DialogDescription>
              {viewingSystemQuestion?.id}
            </DialogDescription>
          </DialogHeader>

          {viewingSystemQuestion && (
            <div className="space-y-4">
              {/* Metadata */}
              <div className="flex flex-wrap gap-2">
                <Badge className={getCategoryBadgeColor(viewingSystemQuestion.type === 'consequence' ? 'think-feel' : 'logic-detectives')}>
                  {viewingSystemQuestion.type === 'consequence' ? 'Think & Feel' : 'Logic Detectives'}
                </Badge>
                <Badge variant="outline">{viewingSystemQuestion.ageGroup || viewingSystemQuestion.ageBand}</Badge>
                <Badge className={getDifficultyColor(viewingSystemQuestion.difficulty)}>
                  {viewingSystemQuestion.difficulty}
                </Badge>
                {viewingSystemQuestion.skill && (
                  <Badge variant="secondary">{viewingSystemQuestion.skill}</Badge>
                )}
              </div>

              {/* Scenario */}
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Scenario:</h4>
                <p className="text-sm">
                  {viewingSystemQuestion.scenario?.setup || viewingSystemQuestion.scenario?.text}
                </p>
              </div>

              {/* Challenge */}
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Challenge:</h4>
                <p className="text-sm">{viewingSystemQuestion.challenge}</p>
              </div>

              {/* Choices */}
              <div>
                <h4 className="font-semibold mb-3">Choices ({viewingSystemQuestion.choices?.length || 0}):</h4>
                <div className="space-y-3">
                  {viewingSystemQuestion.choices?.map((choice: any, idx: number) => (
                    <Card key={choice.id || idx}>
                      <CardContent className="pt-4">
                        <div className="flex items-start gap-3">
                          {choice.emoji && <span className="text-2xl">{choice.emoji}</span>}
                          <div className="flex-1">
                            <p className="font-medium mb-2">{choice.action}</p>
                            {choice.consequence && (
                              <div className="text-sm text-muted-foreground space-y-1">
                                <p>→ {choice.consequence.immediate}</p>
                                {choice.consequence.longTermHint && (
                                  <p className="italic">Long-term: {choice.consequence.longTermHint}</p>
                                )}
                              </div>
                            )}
                            {choice.attemptResult && (
                              <div className="text-sm text-muted-foreground space-y-1">
                                <p>→ Step 1: {choice.attemptResult.step1?.text}</p>
                                <p>→ Step 2: {choice.attemptResult.step2?.text}</p>
                                <p>→ Step 3: {choice.attemptResult.step3?.text}</p>
                              </div>
                            )}
                            {choice.thinkingPattern && (
                              <Badge variant="outline" className="mt-2 text-xs">
                                {choice.thinkingPattern}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Reflection (if present) */}
              {viewingSystemQuestion.reflection && (
                <div className="p-4 bg-blue-500/10 rounded-lg">
                  <h4 className="font-semibold mb-2">Reflection Prompt:</h4>
                  <p className="text-sm">{viewingSystemQuestion.reflection.prompt}</p>
                  {viewingSystemQuestion.reflection.insightToReveal && (
                    <p className="text-sm text-muted-foreground mt-2 italic">
                      Insight: {viewingSystemQuestion.reflection.insightToReveal}
                    </p>
                  )}
                </div>
              )}

              {/* Copy as Template Button */}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setViewingSystemQuestion(null)}>
                  Close
                </Button>
                <Button onClick={() => {
                  // TODO: Copy to custom question
                  toast.info('Copy to custom question coming soon!');
                }}>
                  <Copy className="w-4 h-4 mr-2" />
                  Use as Template
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default TeacherQuestionManager;
