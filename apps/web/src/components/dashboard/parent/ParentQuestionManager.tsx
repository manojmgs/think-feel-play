/**
 * Parent Question Manager
 *
 * Similar to TeacherQuestionManager but scoped to parent's own children
 * Parents can:
 * - Manage up to 10 child profiles
 * - Browse system questions
 * - Create custom questions for their children
 * - Create assignments (homework, practice, challenges)
 * - Track children's progress
 */

import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Copy,
  Download,
  Users,
  TrendingUp,
  BookOpen,
  Target,
  BarChart3,
  FileText,
  Settings,
  Baby,
  AlertTriangle,
  CheckCircle,
  Calendar,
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
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

import type {
  ParentQuestion,
  ChildProfile,
  ParentDashboardStats,
} from '@pequemente/shared/types/parentQuestions';
import type { QuestionCategory } from '@pequemente/shared/types/teacherQuestions';
import type { DifficultyLevel } from '@/data/contentTemplates';
import { parentQuestionService } from '@/services/ParentQuestionService';
import { questionAnalyticsService } from '@/services/QuestionAnalyticsService';
import {
  CONSEQUENCE_QUESTION_TEMPLATE,
  SCENARIO_QUESTION_TEMPLATE,
  AGE_SPECIFIC_RULES,
  DIFFICULTY_GUIDELINES,
} from '@/services/QuestionTemplates';
import {
  AVATAR_OPTIONS,
  PARENTAL_CONTROLS,
  getAgeGroupFromAge,
  CATEGORY_COLORS,
  DIFFICULTY_COLORS,
} from '@/config/questionConfig';
import ConsequenceQuestionsAPI from '@/api/consequenceQuestions';
import ScenarioQuestionsAPI from '@/api/scenarioQuestions';

interface ParentQuestionManagerProps {
  parentId: string;
  parentName: string;
}

export function ParentQuestionManager({ parentId, parentName }: ParentQuestionManagerProps) {
  // State
  const [activeTab, setActiveTab] = useState<'children' | 'browse' | 'templates' | 'custom' | 'assignments'>('children');
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [parentQuestions, setParentQuestions] = useState<ParentQuestion[]>([]);
  const [stats, setStats] = useState<ParentDashboardStats | null>(null);

  // Dialogs
  const [showAddChildDialog, setShowAddChildDialog] = useState(false);
  const [showEditChildDialog, setShowEditChildDialog] = useState(false);
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);
  const [viewingSystemQuestion, setViewingSystemQuestion] = useState<any>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<QuestionCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [ageGroupFilter, setAgeGroupFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // New child form
  const [newChildName, setNewChildName] = useState('');
  const [newChildAge, setNewChildAge] = useState(5);
  const [newChildAvatar, setNewChildAvatar] = useState('👶');

  // Load data
  useEffect(() => {
    loadData();
  }, [parentId]);

  const loadData = () => {
    const childProfiles = parentQuestionService.getChildProfiles(parentId);
    const questions = parentQuestionService.getParentQuestions(parentId);
    const dashboardStats = parentQuestionService.getDashboardStats(parentId);

    setChildren(childProfiles);
    setParentQuestions(questions);
    setStats(dashboardStats);
  };

  const canAddMoreChildren = parentQuestionService.canAddMoreChildren(parentId);

  // System questions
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

    if (searchQuery) {
      questions = questions.filter(q =>
        q.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (q.scenario?.setup || q.scenario?.text || '').toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return questions;
  };

  const systemQuestions = getFilteredSystemQuestions();

  // Handlers
  const handleAddChild = () => {
    if (!newChildName.trim()) {
      toast.error('Please enter child name');
      return;
    }

    const newChild = parentQuestionService.createChildProfile(parentId, parentName, {
      name: newChildName,
      age: newChildAge,
      avatar: newChildAvatar,
      ageGroup: getAgeGroupFromAge(newChildAge),
    });

    if (newChild) {
      toast.success(`${newChildName} added!`);
      setNewChildName('');
      setNewChildAge(5);
      setNewChildAvatar(AVATAR_OPTIONS[0]);
      setShowAddChildDialog(false);
      loadData();
    } else {
      toast.error(`Maximum ${PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT} children reached`);
    }
  };

  const handleEditChild = (child: ChildProfile) => {
    setEditingChild(child);
    setShowEditChildDialog(true);
  };

  const handleDeleteChild = (childId: string) => {
    if (!confirm('Are you sure you want to remove this child profile?')) return;

    const success = parentQuestionService.deleteChildProfile(parentId, childId);
    if (success) {
      toast.success('Child profile removed');
      loadData();
    }
  };

  const handleDownloadTemplate = (type: 'consequence' | 'scenario') => {
    const template = type === 'consequence' ? CONSEQUENCE_QUESTION_TEMPLATE : SCENARIO_QUESTION_TEMPLATE;
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}_question_template.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Template downloaded!');
  };

  const getCategoryBadgeColor = (category: string): string => {
    return CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] || 'bg-gray-500/10 text-gray-600';
  };

  const getDifficultyColor = (difficulty: DifficultyLevel): string => {
    return DIFFICULTY_COLORS[difficulty as keyof typeof DIFFICULTY_COLORS] || 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Baby className="w-6 h-6 text-primary" />
            Family Learning Hub
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your children's learning journey
          </p>
        </div>

        <div className="flex gap-2">
          {canAddMoreChildren && (
            <Button onClick={() => setShowAddChildDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Child
            </Button>
          )}
          <Button variant="outline" onClick={() => toast.info('Coming soon!')}>
            <Calendar className="w-4 h-4 mr-2" />
            New Assignment
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Children</p>
                  <p className="text-2xl font-bold">
                    {stats.totalChildren}/{PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT}
                  </p>
                </div>
                <Users className="w-8 h-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active This Week</p>
                  <p className="text-2xl font-bold text-green-600">{stats.activeChildren}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600/20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Questions Completed</p>
                  <p className="text-2xl font-bold">{stats.totalQuestionsCompleted}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-blue-600/20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Longest Streak</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.longestStreak} days</p>
                </div>
                <Target className="w-8 h-8 text-orange-600/20" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="children">
            <Users className="w-4 h-4 mr-2" />
            Children
          </TabsTrigger>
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
            <Calendar className="w-4 h-4 mr-2" />
            Assignments
          </TabsTrigger>
        </TabsList>

        {/* Children Tab */}
        <TabsContent value="children" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Children ({children.length}/{PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT})</CardTitle>
            </CardHeader>
            <CardContent>
              {children.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Baby className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No child profiles yet</p>
                  <p className="text-sm mt-2">Add your first child to get started</p>
                  <Button className="mt-4" onClick={() => setShowAddChildDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Child
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {children.map((child) => {
                    const childStats = stats?.childrenStats.find(s => s.childId === child.id);
                    return (
                      <Card key={child.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <span className="text-4xl">{child.avatar}</span>
                              <div>
                                <p className="font-semibold">{child.name}</p>
                                <p className="text-sm text-muted-foreground">{child.age} years old</p>
                              </div>
                            </div>
                            {childStats?.needsAttention && (
                              <Badge className="bg-orange-500/10 text-orange-600">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Needs attention
                              </Badge>
                            )}
                          </div>

                          {childStats && (
                            <div className="space-y-2 mb-4">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">This week:</span>
                                <span className="font-medium">{childStats.questionsThisWeek} questions</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Accuracy:</span>
                                <span className="font-medium">{(childStats.accuracy * 100).toFixed(0)}%</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Streak:</span>
                                <span className="font-medium">{child.currentStreak} days</span>
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEditChild(child)}>
                              <Settings className="w-4 h-4 mr-1" />
                              Settings
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleDeleteChild(child.id)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}

                  {canAddMoreChildren && (
                    <Card className="border-dashed cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => setShowAddChildDialog(true)}>
                      <CardContent className="pt-6 flex flex-col items-center justify-center h-full min-h-[200px]">
                        <Plus className="w-12 h-12 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">Add another child</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          ({PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT - children.length} slots remaining)
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Browse, Templates tabs - reuse TeacherQuestionManager structure */}
        {/* ... (Similar to TeacherQuestionManager but parent-scoped) ... */}

        <TabsContent value="browse" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>System Question Bank ({systemQuestions.length} questions)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>Browse and preview system questions</p>
                <p className="text-sm mt-2">Use filters to find questions for your children's age and level</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Question Templates & Guidelines</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>Download templates to create custom questions</p>
                <div className="flex gap-4 justify-center mt-4">
                  <Button onClick={() => handleDownloadTemplate('consequence')}>
                    <Download className="w-4 h-4 mr-2" />
                    Consequence Template
                  </Button>
                  <Button onClick={() => handleDownloadTemplate('scenario')}>
                    <Download className="w-4 h-4 mr-2" />
                    Scenario Template
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>My Custom Questions ({parentQuestions.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {parentQuestions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Edit className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No custom questions yet</p>
                  <p className="text-sm mt-2">Create questions tailored to your children's needs</p>
                  <Button className="mt-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Question
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {parentQuestions.map((question) => (
                    <Card key={question.id}>
                      <CardContent className="pt-4">
                        <p>Question: {question.id}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Family Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>Create homework and practice assignments</p>
                <Button className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  New Assignment
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Child Dialog */}
      <Dialog open={showAddChildDialog} onOpenChange={setShowAddChildDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Child Profile</DialogTitle>
            <DialogDescription>
              Create a profile for your child (max {PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT} children)
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Child's Name</Label>
              <Input
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                placeholder="Enter name"
              />
            </div>

            <div>
              <Label>Age</Label>
              <Input
                type="number"
                min={3}
                max={17}
                value={newChildAge}
                onChange={(e) => setNewChildAge(parseInt(e.target.value))}
              />
            </div>

            <div>
              <Label>Avatar</Label>
              <div className="grid grid-cols-6 gap-2 mt-2">
                {AVATAR_OPTIONS.map((emoji) => (
                  <Button
                    key={emoji}
                    variant={newChildAvatar === emoji ? 'default' : 'outline'}
                    className="text-2xl h-12"
                    onClick={() => setNewChildAvatar(emoji)}
                  >
                    {emoji}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddChildDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddChild}>
              <Plus className="w-4 h-4 mr-2" />
              Add Child
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ParentQuestionManager;
