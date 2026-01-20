/**
 * Assignment Manager
 *
 * Allows teachers to create, manage, and track assignments.
 * Features:
 * - Create assignments with due dates
 * - Multi-select students or groups
 * - Track completion status
 * - View submission history
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Calendar, Users, CheckCircle, Clock,
  AlertCircle, Trash2, Edit2, Eye, BookOpen,
  Target, ChevronDown, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Assignment {
  id: string;
  title: string;
  gameId: string;
  gameName: string;
  createdAt: Date;
  dueDate: Date;
  assignedTo: {
    type: 'all' | 'group' | 'individuals';
    groupName?: string;
    studentIds?: string[];
  };
  status: 'active' | 'completed' | 'overdue';
  completions: {
    studentId: string;
    completedAt: Date;
    score: number;
  }[];
}

interface Student {
  id: string;
  name: string;
  avatar: string;
  group?: string;
}

// Sample data
const SAMPLE_STUDENTS: Student[] = [
  { id: '1', name: 'Aarav', avatar: '👦', group: 'Advanced' },
  { id: '2', name: 'Sarah', avatar: '👧', group: 'Visual Learners' },
  { id: '3', name: 'Mike', avatar: '👦🏽', group: 'Advanced' },
  { id: '4', name: 'Emma', avatar: '👧🏻' },
  { id: '5', name: 'Raj', avatar: '👦🏾', group: 'Needs Support' },
  { id: '6', name: 'Lily', avatar: '👧🏼', group: 'Advanced' },
  { id: '7', name: 'Omar', avatar: '👦🏽' },
  { id: '8', name: 'Priya', avatar: '👧🏾', group: 'Needs Support' },
];

const AVAILABLE_GAMES = [
  { id: 'hanoi-1', name: 'Tower of Hanoi - Level 1', type: 'Logic' },
  { id: 'hanoi-2', name: 'Tower of Hanoi - Level 2', type: 'Logic' },
  { id: 'hanoi-3', name: 'Tower of Hanoi - Level 3', type: 'Logic' },
  { id: 'santa-1', name: "Santa's Delivery - Easy", type: 'Logic' },
  { id: 'santa-2', name: "Santa's Delivery - Medium", type: 'Logic' },
  { id: 'eq-1', name: 'Emotion Explorer', type: 'EQ' },
  { id: 'eq-2', name: 'Empathy Challenge', type: 'EQ' },
  { id: 'pattern-1', name: 'Pattern Master', type: 'Cognitive' },
  { id: 'poem-recite', name: 'Poem Recitation', type: 'Creative' },
];

const STUDENT_GROUPS = ['All Students', 'Advanced', 'Visual Learners', 'Needs Support'];

const SAMPLE_ASSIGNMENTS: Assignment[] = [
  {
    id: '1',
    title: 'Logic Practice Week 1',
    gameId: 'hanoi-2',
    gameName: 'Tower of Hanoi - Level 2',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    assignedTo: { type: 'all' },
    status: 'active',
    completions: [
      { studentId: '1', completedAt: new Date(), score: 85 },
      { studentId: '3', completedAt: new Date(), score: 92 },
      { studentId: '6', completedAt: new Date(), score: 88 },
    ],
  },
  {
    id: '2',
    title: 'EQ Development',
    gameId: 'eq-1',
    gameName: 'Emotion Explorer',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    assignedTo: { type: 'group', groupName: 'Needs Support' },
    status: 'active',
    completions: [
      { studentId: '5', completedAt: new Date(), score: 70 },
    ],
  },
  {
    id: '3',
    title: 'Advanced Challenge',
    gameId: 'hanoi-3',
    gameName: 'Tower of Hanoi - Level 3',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    assignedTo: { type: 'group', groupName: 'Advanced' },
    status: 'completed',
    completions: [
      { studentId: '1', completedAt: new Date(), score: 95 },
      { studentId: '3', completedAt: new Date(), score: 98 },
      { studentId: '6', completedAt: new Date(), score: 91 },
    ],
  },
];

interface AssignmentManagerProps {
  teacherId: string;
  maxStudents?: number;
}

export function AssignmentManager({
  teacherId,
  maxStudents = 100,
}: AssignmentManagerProps) {
  const [assignments, setAssignments] = useState<Assignment[]>(SAMPLE_ASSIGNMENTS);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [expandedAssignment, setExpandedAssignment] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed' | 'overdue'>('all');
  
  // Game filter state
  const [gameTypeFilter, setGameTypeFilter] = useState<'all' | 'Logic' | 'EQ' | 'Cognitive' | 'Creative'>('all');

  // Create assignment form state
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    gameId: '',
    dueDate: '',
    dueTime: '23:59',
    assignToType: 'all' as 'all' | 'group' | 'individuals',
    groupName: '',
    selectedStudents: [] as string[],
  });

  const students = SAMPLE_STUDENTS;
  const studentCount = students.length;
  const isAtLimit = studentCount >= maxStudents;

  const filteredAssignments = useMemo(() => {
    if (filterStatus === 'all') return assignments;
    return assignments.filter(a => a.status === filterStatus);
  }, [assignments, filterStatus]);

  const filteredGames = useMemo(() => {
    if (gameTypeFilter === 'all') return AVAILABLE_GAMES;
    return AVAILABLE_GAMES.filter(g => g.type === gameTypeFilter);
  }, [gameTypeFilter]);

  const getAssignedStudents = (assignment: Assignment): Student[] => {
    if (assignment.assignedTo.type === 'all') {
      return students;
    }
    if (assignment.assignedTo.type === 'group') {
      return students.filter(s => s.group === assignment.assignedTo.groupName);
    }
    return students.filter(s => assignment.assignedTo.studentIds?.includes(s.id));
  };

  const getCompletionRate = (assignment: Assignment): number => {
    const assigned = getAssignedStudents(assignment);
    if (assigned.length === 0) return 0;
    return Math.round((assignment.completions.length / assigned.length) * 100);
  };

  const getDaysRemaining = (dueDate: Date): number => {
    const now = new Date();
    const diff = dueDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const formatDueDateTime = (dueDate: Date): string => {
    const dateStr = dueDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
    const timeStr = dueDate.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    return `${dateStr} at ${timeStr}`;
  };

  const handleCreateAssignment = () => {
    if (!newAssignment.title || !newAssignment.gameId || !newAssignment.dueDate) {
      return;
    }

    const game = AVAILABLE_GAMES.find(g => g.id === newAssignment.gameId);

    // Combine date and time
    const dueDateTimeString = `${newAssignment.dueDate}T${newAssignment.dueTime}:00`;
    const dueDateTime = new Date(dueDateTimeString);

    const assignment: Assignment = {
      id: Date.now().toString(),
      title: newAssignment.title,
      gameId: newAssignment.gameId,
      gameName: game?.name || '',
      createdAt: new Date(),
      dueDate: dueDateTime,
      assignedTo: newAssignment.assignToType === 'all'
        ? { type: 'all' }
        : newAssignment.assignToType === 'group'
          ? { type: 'group', groupName: newAssignment.groupName }
          : { type: 'individuals', studentIds: newAssignment.selectedStudents },
      status: 'active',
      completions: [],
    };

    setAssignments([assignment, ...assignments]);
    setIsCreateOpen(false);
    setNewAssignment({
      title: '',
      gameId: '',
      dueDate: '',
      dueTime: '23:59',
      assignToType: 'all',
      groupName: '',
      selectedStudents: [],
    });
  };

  const handleDeleteAssignment = (id: string) => {
    setAssignments(assignments.filter(a => a.id !== id));
  };

  const toggleStudentSelection = (studentId: string) => {
    setNewAssignment(prev => ({
      ...prev,
      selectedStudents: prev.selectedStudents.includes(studentId)
        ? prev.selectedStudents.filter(id => id !== studentId)
        : [...prev.selectedStudents, studentId],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Assignments
          </h2>
          <p className="text-sm text-muted-foreground">
            {studentCount}/{maxStudents} students • {assignments.filter(a => a.status === 'active').length} active assignments
          </p>
        </div>

        <div className="flex gap-2">
          <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as typeof filterStatus)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Assignment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create New Assignment</DialogTitle>
                <DialogDescription>
                  Assign a game or activity to your students with a due date.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">Assignment Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Logic Practice Week 1"
                    value={newAssignment.title}
                    onChange={(e) => setNewAssignment(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                {/* Game Selection with Type Filter */}
                <div className="space-y-2">
                  <Label>Select Game/Activity</Label>
                  
                  {/* Game Type Filter Pills */}
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Button
                      type="button"
                      variant={gameTypeFilter === 'all' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setGameTypeFilter('all')}
                      className="h-7 text-xs"
                    >
                      All ({AVAILABLE_GAMES.length})
                    </Button>
                    <Button
                      type="button"
                      variant={gameTypeFilter === 'Logic' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setGameTypeFilter('Logic')}
                      className="h-7 text-xs"
                    >
                      Logic ({AVAILABLE_GAMES.filter(g => g.type === 'Logic').length})
                    </Button>
                    <Button
                      type="button"
                      variant={gameTypeFilter === 'EQ' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setGameTypeFilter('EQ')}
                      className="h-7 text-xs"
                    >
                      EQ ({AVAILABLE_GAMES.filter(g => g.type === 'EQ').length})
                    </Button>
                    <Button
                      type="button"
                      variant={gameTypeFilter === 'Cognitive' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setGameTypeFilter('Cognitive')}
                      className="h-7 text-xs"
                    >
                      Cognitive ({AVAILABLE_GAMES.filter(g => g.type === 'Cognitive').length})
                    </Button>
                    <Button
                      type="button"
                      variant={gameTypeFilter === 'Creative' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setGameTypeFilter('Creative')}
                      className="h-7 text-xs"
                    >
                      Creative ({AVAILABLE_GAMES.filter(g => g.type === 'Creative').length})
                    </Button>
                  </div>

                  {/* Game Dropdown */}
                  <Select
                    value={newAssignment.gameId}
                    onValueChange={(v) => setNewAssignment(prev => ({ ...prev, gameId: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a game..." />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredGames.length === 0 ? (
                        <div className="p-2 text-sm text-muted-foreground text-center">
                          No games in this category
                        </div>
                      ) : (
                        filteredGames.map((game) => (
                          <SelectItem key={game.id} value={game.id}>
                            <span className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">{game.type}</Badge>
                              {game.name}
                            </span>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {gameTypeFilter !== 'all' && (
                    <p className="text-xs text-muted-foreground">
                      Showing {filteredGames.length} {gameTypeFilter} game{filteredGames.length !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>

                {/* Due Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={newAssignment.dueDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setNewAssignment(prev => ({ ...prev, dueDate: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dueTime">Due Time</Label>
                    <Input
                      id="dueTime"
                      type="time"
                      value={newAssignment.dueTime}
                      onChange={(e) => setNewAssignment(prev => ({ ...prev, dueTime: e.target.value }))}
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground -mt-2">
                  Default due time is 11:59 PM (23:59)
                </p>

                {/* Assign To */}
                <div className="space-y-2">
                  <Label>Assign To</Label>
                  <Select
                    value={newAssignment.assignToType}
                    onValueChange={(v) => setNewAssignment(prev => ({
                      ...prev,
                      assignToType: v as 'all' | 'group' | 'individuals',
                      groupName: '',
                      selectedStudents: [],
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Students</SelectItem>
                      <SelectItem value="group">Specific Group</SelectItem>
                      <SelectItem value="individuals">Select Individuals</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Group Selection */}
                {newAssignment.assignToType === 'group' && (
                  <div className="space-y-2">
                    <Label>Select Group</Label>
                    <Select
                      value={newAssignment.groupName}
                      onValueChange={(v) => setNewAssignment(prev => ({ ...prev, groupName: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a group..." />
                      </SelectTrigger>
                      <SelectContent>
                        {STUDENT_GROUPS.filter(g => g !== 'All Students').map((group) => (
                          <SelectItem key={group} value={group}>{group}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Individual Selection - Multi-select with checkboxes */}
                {newAssignment.assignToType === 'individuals' && (
                  <div className="space-y-2">
                    <Label>Select Students ({newAssignment.selectedStudents.length} selected)</Label>
                    <div className="border rounded-lg p-3 max-h-40 overflow-y-auto space-y-2">
                      {students.map((student) => (
                        <div key={student.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`student-${student.id}`}
                            checked={newAssignment.selectedStudents.includes(student.id)}
                            onCheckedChange={() => toggleStudentSelection(student.id)}
                          />
                          <label
                            htmlFor={`student-${student.id}`}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <span>{student.avatar}</span>
                            <span>{student.name}</span>
                            {student.group && (
                              <Badge variant="outline" className="text-xs">{student.group}</Badge>
                            )}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateAssignment}
                  disabled={!newAssignment.title || !newAssignment.gameId || !newAssignment.dueDate}
                >
                  Create Assignment
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Student Limit Warning */}
      {isAtLimit && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <div>
                <p className="font-medium text-amber-800">Student Limit Reached</p>
                <p className="text-sm text-amber-600">Upgrade to add more than {maxStudents} students.</p>
              </div>
            </div>
            <Button variant="outline" className="border-amber-400 text-amber-700 hover:bg-amber-100">
              Upgrade Plan
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Assignments List */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredAssignments.map((assignment, index) => {
            const assignedStudents = getAssignedStudents(assignment);
            const completionRate = getCompletionRate(assignment);
            const daysRemaining = getDaysRemaining(assignment.dueDate);
            const isExpanded = expandedAssignment === assignment.id;

            return (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={
                  assignment.status === 'overdue' ? 'border-red-200' :
                  assignment.status === 'completed' ? 'border-green-200' : ''
                }>
                  <CardContent className="py-4">
                    {/* Main Row */}
                    <div
                      className="flex items-center gap-4 cursor-pointer"
                      onClick={() => setExpandedAssignment(isExpanded ? null : assignment.id)}
                    >
                      {/* Expand Icon */}
                      <div className="text-muted-foreground">
                        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </div>

                      {/* Status Icon */}
                      <div className={`p-2 rounded-full ${
                        assignment.status === 'completed' ? 'bg-green-100' :
                        assignment.status === 'overdue' ? 'bg-red-100' : 'bg-blue-100'
                      }`}>
                        {assignment.status === 'completed' ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : assignment.status === 'overdue' ? (
                          <AlertCircle className="w-5 h-5 text-red-600" />
                        ) : (
                          <Clock className="w-5 h-5 text-blue-600" />
                        )}
                      </div>

                      {/* Title & Game */}
                      <div className="flex-1">
                        <p className="font-medium">{assignment.title}</p>
                        <p className="text-sm text-muted-foreground">{assignment.gameName}</p>
                      </div>

                      {/* Assigned To */}
                      <div className="hidden sm:block text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Users className="w-4 h-4" />
                          {assignment.assignedTo.type === 'all'
                            ? 'All Students'
                            : assignment.assignedTo.groupName || `${assignment.assignedTo.studentIds?.length} students`}
                        </div>
                      </div>

                      {/* Due Date */}
                      <div className="hidden sm:block text-sm">
                        <div className={`flex items-center gap-1 ${
                          daysRemaining < 0 ? 'text-red-600' :
                          daysRemaining <= 2 ? 'text-amber-600' : 'text-muted-foreground'
                        }`}>
                          <Calendar className="w-4 h-4" />
                          {daysRemaining < 0
                            ? `${Math.abs(daysRemaining)}d overdue`
                            : daysRemaining === 0
                              ? 'Due today'
                              : `${daysRemaining}d left`}
                        </div>
                      </div>

                      {/* Completion Progress */}
                      <div className="w-24">
                        <div className="flex items-center gap-2">
                          <Progress value={completionRate} className="h-2 flex-1" />
                          <span className="text-xs font-medium w-8">{completionRate}%</span>
                        </div>
                        <p className="text-xs text-muted-foreground text-center">
                          {assignment.completions.length}/{assignedStudents.length}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600"
                          onClick={() => handleDeleteAssignment(assignment.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Completion Status */}
                            <div>
                              <h4 className="font-medium mb-2 text-sm">Completions</h4>
                              <div className="space-y-2 max-h-40 overflow-y-auto">
                                {assignedStudents.map((student) => {
                                  const completion = assignment.completions.find(c => c.studentId === student.id);
                                  return (
                                    <div
                                      key={student.id}
                                      className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                                    >
                                      <div className="flex items-center gap-2">
                                        <span>{student.avatar}</span>
                                        <span className="text-sm">{student.name}</span>
                                      </div>
                                      {completion ? (
                                        <div className="flex items-center gap-2">
                                          <CheckCircle className="w-4 h-4 text-green-500" />
                                          <span className="text-sm font-medium text-green-600">{completion.score}%</span>
                                        </div>
                                      ) : (
                                        <Badge variant="outline" className="text-xs">Pending</Badge>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Stats */}
                            <div className="space-y-3">
                              <h4 className="font-medium text-sm">Statistics</h4>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-muted/50 p-3 rounded-lg">
                                  <p className="text-xs text-muted-foreground">Avg Score</p>
                                  <p className="text-xl font-bold">
                                    {assignment.completions.length > 0
                                      ? Math.round(assignment.completions.reduce((sum, c) => sum + c.score, 0) / assignment.completions.length)
                                      : '-'}%
                                  </p>
                                </div>
                                <div className="bg-muted/50 p-3 rounded-lg">
                                  <p className="text-xs text-muted-foreground">Completion</p>
                                  <p className="text-xl font-bold">{completionRate}%</p>
                                </div>
                              </div>
                              
                              {/* Due Date/Time */}
                              <div className="bg-muted/50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Due Date & Time</p>
                                <p className="text-sm font-medium">{formatDueDateTime(assignment.dueDate)}</p>
                                <p className={`text-xs mt-1 ${
                                  daysRemaining < 0 ? 'text-red-600' :
                                  daysRemaining <= 2 ? 'text-amber-600' : 'text-muted-foreground'
                                }`}>
                                  {daysRemaining < 0
                                    ? `Overdue by ${Math.abs(daysRemaining)} day${Math.abs(daysRemaining) !== 1 ? 's' : ''}`
                                    : daysRemaining === 0
                                      ? 'Due today'
                                      : `${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} remaining`}
                                </p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredAssignments.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No assignments found.</p>
              <Button className="mt-4" onClick={() => setIsCreateOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create First Assignment
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default AssignmentManager;
