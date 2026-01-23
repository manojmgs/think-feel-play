/**
 * TaskPusher - Teacher component to push content to students
 *
 * Features:
 * - Create poems, stories, or custom tasks
 * - Assign to specific students or groups
 * - Set due dates
 * - Choose response type (video/audio/none)
 *
 * Part of Phase 4 & 5: Content Presenter & Video Evaluation
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Send, BookOpen, FileText, Star, Users,
  Calendar, Video, Mic, X, Check, Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
} from "@/components/ui/dialog";
import { useAuth } from '@/contexts/AuthContext';
import { hasPresenterFacility } from '@/utils/presenter';

// Import realistic mock data
import mockData from '@/services/realisticMockData';

// Extract what we need
const MOCK_TASKS = mockData.tasks;
const MOCK_SUBMISSIONS = mockData.submissions;
const getSubmissionsByTaskId = mockData.getSubmissionsByTaskId;
const getPendingSubmissions = mockData.getPendingSubmissions;

// Types
export type TaskType = 'poem' | 'story' | 'task';
export type ResponseType = 'video' | 'audio' | 'none';

export interface PushedTask {
  id: string;
  title: string;
  type: TaskType;
  content: string;
  instructions?: string;
  responseType: ResponseType;
  assignedTo: {
    type: 'all' | 'group' | 'individuals';
    groupName?: string;
    studentIds?: string[];
  };
  dueDate?: Date;
  status: 'draft' | 'sent';
  createdAt: Date;
  submissions: TaskSubmissionSummary[];
}

export interface TaskSubmissionSummary {
  studentId: string;
  studentName: string;
  submittedAt: Date;
  mediaType: 'video' | 'audio';
  mediaUrl: string;
  duration: number;
  reviewed: boolean;
  score?: number;
}

interface Student {
  id: string;
  name: string;
  avatar: string;
  group?: string;
}

interface TaskPusherProps {
  teacherId: string;
  students: Student[];
  onTaskCreated?: (task: PushedTask) => void;
  // optional controlled presenter toggle for demo pages
  presenterEnabled?: boolean;
  onPresenterEnabledChange?: (v: boolean) => void;
}

// Sample templates
const POEM_TEMPLATES = [
  {
    title: 'Twinkle Twinkle Little Star',
    content: `Twinkle, twinkle, little star,
How I wonder what you are!
Up above the world so high,
Like a diamond in the sky.`,
  },
  {
    title: 'Humpty Dumpty',
    content: `Humpty Dumpty sat on a wall,
Humpty Dumpty had a great fall.
All the king's horses and all the king's men
Couldn't put Humpty together again.`,
  },
  {
    title: 'Mary Had a Little Lamb',
    content: `Mary had a little lamb,
Its fleece was white as snow;
And everywhere that Mary went,
The lamb was sure to go.`,
  },
];

const GROUPS = ['All Students', 'Advanced Learners', 'Visual Learners', 'Needs Support'];

// Convert mock tasks to PushedTask format
const convertMockTasksToPushedTasks = (): PushedTask[] => {
  return MOCK_TASKS.map(task => {
    const taskSubmissions = getSubmissionsByTaskId(task.id);
    
    return {
      id: task.id,
      title: task.title,
      // Mock tasks use 'video'|'audio' to indicate expected media response.
      // Our PushedTask.type is content-type (poem/story/task) so map to 'task' for these
      type: 'task',
      content: task.description,
      instructions: task.description,
      responseType: task.type as ResponseType,
      assignedTo: {
        type: 'individuals' as const,
        studentIds: task.assignedTo,
      },
      dueDate: task.dueDate,
      status: 'sent' as const,
      createdAt: task.createdAt,
      submissions: taskSubmissions.map(sub => ({
        studentId: sub.studentId,
        studentName: sub.studentName,
        submittedAt: sub.submittedAt,
        mediaType: sub.mediaType,
        mediaUrl: sub.mediaUrl,
        duration: sub.duration,
        reviewed: sub.status === 'evaluated',
        score: sub.manualEvaluation?.score,
      })),
    };
  });
};

export function TaskPusher({
  teacherId,
  students,
  onTaskCreated,
  presenterEnabled: presenterEnabledProp,
  onPresenterEnabledChange,
}: TaskPusherProps) {
  const auth = useAuth();

  // Use controlled prop if provided, otherwise local state
  const [localRoomSettings, setLocalRoomSettings] = useState({ presenterEnabled: true });
  const roomSettings = presenterEnabledProp !== undefined ? { presenterEnabled: presenterEnabledProp } : localRoomSettings;
  const setRoomSettings = (s: { presenterEnabled: boolean }) => {
    if (onPresenterEnabledChange) onPresenterEnabledChange(s.presenterEnabled);
    setLocalRoomSettings(s);
  };

  const canUsePresenter = hasPresenterFacility(auth.user, roomSettings);

  const [tasks, setTasks] = useState<PushedTask[]>(() => convertMockTasksToPushedTasks());
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<PushedTask | null>(null);

  // Get pending submissions count for quick stats
  const pendingCount = useMemo(() => {
    return tasks.reduce((sum, task) => {
      return sum + task.submissions.filter(s => !s.reviewed).length;
    }, 0);
  }, [tasks]);

  // Create form state
  const [newTask, setNewTask] = useState({
    title: '',
    type: 'poem' as TaskType,
    content: '',
    instructions: '',
    responseType: 'video' as ResponseType,
    assignToType: 'all' as 'all' | 'group' | 'individuals',
    groupName: '',
    selectedStudents: [] as string[],
    dueDate: '',
  });

  const handleSelectTemplate = (template: typeof POEM_TEMPLATES[0]) => {
    setNewTask(prev => ({
      ...prev,
      title: template.title,
      content: template.content,
    }));
  };

  const handleCreateTask = () => {
    if (!newTask.title || !newTask.content) return;

    const task: PushedTask = {
      id: `task-${Date.now()}`,
      title: newTask.title,
      type: newTask.type,
      content: newTask.content,
      instructions: newTask.instructions || undefined,
      responseType: newTask.responseType,
      assignedTo: newTask.assignToType === 'all'
        ? { type: 'all' }
        : newTask.assignToType === 'group'
          ? { type: 'group', groupName: newTask.groupName }
          : { type: 'individuals', studentIds: newTask.selectedStudents },
      dueDate: newTask.dueDate ? new Date(newTask.dueDate) : undefined,
      status: 'sent',
      createdAt: new Date(),
      submissions: [],
    };

    setTasks([task, ...tasks]);
    onTaskCreated?.(task);
    setIsCreateOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setNewTask({
      title: '',
      type: 'poem',
      content: '',
      instructions: '',
      responseType: 'video',
      assignToType: 'all',
      groupName: '',
      selectedStudents: [],
      dueDate: '',
    });
  };

  const getSubmissionStats = (task: PushedTask) => {
    const total = task.assignedTo.type === 'all'
      ? students.length
      : task.assignedTo.type === 'group'
        ? students.filter(s => s.group === task.assignedTo.groupName).length
        : (task.assignedTo.studentIds?.length || 0);

    const submitted = task.submissions.length;
    const reviewed = task.submissions.filter(s => s.reviewed).length;

    return { total, submitted, reviewed };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Content Presenter
          </h2>
          <p className="text-sm text-muted-foreground">
            Push poems, stories, or tasks for students to respond to
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canUsePresenter && (
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">Live Present</label>
              <input type="checkbox" checked={roomSettings.presenterEnabled} onChange={(e) => setRoomSettings({ presenterEnabled: e.target.checked })} />
            </div>
          )}

          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Push New Content
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      {tasks.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-200">
            <CardContent className="p-4 text-center">
              <BookOpen className="w-6 h-6 text-blue-500 mx-auto mb-1" />
              <p className="text-2xl font-black text-blue-700">{tasks.length}</p>
              <p className="text-xs text-blue-600">Active Tasks</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-200">
            <CardContent className="p-4 text-center">
              <Eye className="w-6 h-6 text-amber-500 mx-auto mb-1" />
              <p className="text-2xl font-black text-amber-700">{pendingCount}</p>
              <p className="text-xs text-amber-600">Pending Review</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-white border-green-200">
            <CardContent className="p-4 text-center">
              <Check className="w-6 h-6 text-green-500 mx-auto mb-1" />
              <p className="text-2xl font-black text-green-700">
                {tasks.reduce((sum, t) => sum + t.submissions.filter(s => s.reviewed).length, 0)}
              </p>
              <p className="text-xs text-green-600">Reviewed</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Task List */}
      <div className="grid gap-4">
        {tasks.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground mb-4">No tasks created yet</p>
              <Button onClick={() => setIsCreateOpen(true)} variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                Create Your First Task
              </Button>
            </CardContent>
          </Card>
        ) : (
          tasks.map((task) => {
            const stats = getSubmissionStats(task);

          return (
            <Card key={task.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      task.type === 'poem' ? 'bg-pink-100' :
                      task.type === 'story' ? 'bg-blue-100' :
                      'bg-amber-100'
                    }`}>
                      {task.type === 'poem' ? <BookOpen className="w-5 h-5 text-pink-600" /> :
                       task.type === 'story' ? <FileText className="w-5 h-5 text-blue-600" /> :
                       <Star className="w-5 h-5 text-amber-600" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground">{task.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                        <span className="capitalize">{task.type}</span>
                        <span>•</span>
                        {task.responseType === 'video' && <Video className="w-3 h-3" />}
                        {task.responseType === 'audio' && <Mic className="w-3 h-3" />}
                        <span className="capitalize">{task.responseType} response</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-2 text-sm">
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {stats.submitted}/{stats.total} submitted
                      </Badge>
                      {stats.submitted > stats.reviewed && (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                          {stats.submitted - stats.reviewed} to review
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submissions Preview */}
                {task.submissions.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Recent Submissions</p>
                    <div className="flex gap-2 flex-wrap">
                      {task.submissions.slice(0, 5).map((sub) => (
                        <div
                          key={sub.studentId}
                          className={`flex items-center gap-2 px-2 py-1 rounded-lg text-xs ${
                            sub.reviewed ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          <span>{sub.studentName}</span>
                          {sub.reviewed && <Check className="w-3 h-3" />}
                        </div>
                      ))}
                      {task.submissions.length > 5 && (
                        <span className="text-xs text-muted-foreground">
                          +{task.submissions.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedTask(task)}
                    className="gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    View Submissions
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })
        )}
      </div>

      {/* Create Task Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              Push New Content
            </DialogTitle>
            <DialogDescription>
              Create a poem, story, or task for students to respond to
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Content Type */}
            <div>
              <Label>Content Type</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {(['poem', 'story', 'task'] as TaskType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setNewTask(prev => ({ ...prev, type }))}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      newTask.type === type
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {type === 'poem' && <BookOpen className="w-5 h-5 mx-auto mb-1 text-pink-500" />}
                    {type === 'story' && <FileText className="w-5 h-5 mx-auto mb-1 text-blue-500" />}
                    {type === 'task' && <Star className="w-5 h-5 mx-auto mb-1 text-amber-500" />}
                    <span className="text-sm font-medium capitalize">{type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Templates (for poems) */}
            {newTask.type === 'poem' && (
              <div>
                <Label>Quick Templates</Label>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {POEM_TEMPLATES.map((template) => (
                    <Button
                      key={template.title}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectTemplate(template)}
                    >
                      {template.title}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Title */}
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Twinkle Twinkle Little Star"
                value={newTask.title}
                onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            {/* Content */}
            <div>
              <Label htmlFor="content">Content *</Label>
              <textarea
                id="content"
                placeholder="Enter the poem, story, or task content..."
                value={newTask.content}
                onChange={(e) => setNewTask(prev => ({ ...prev, content: e.target.value }))}
                className="w-full min-h-[150px] p-3 rounded-lg border border-input bg-background resize-y"
              />
            </div>

            {/* Instructions */}
            <div>
              <Label htmlFor="instructions">Instructions (Optional)</Label>
              <Input
                id="instructions"
                placeholder="e.g., Read aloud with expression"
                value={newTask.instructions}
                onChange={(e) => setNewTask(prev => ({ ...prev, instructions: e.target.value }))}
              />
            </div>

            {/* Response Type */}
            <div>
              <Label>Response Type</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {(['video', 'audio', 'none'] as ResponseType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setNewTask(prev => ({ ...prev, responseType: type }))}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      newTask.responseType === type
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {type === 'video' && <Video className="w-5 h-5 mx-auto mb-1" />}
                    {type === 'audio' && <Mic className="w-5 h-5 mx-auto mb-1" />}
                    {type === 'none' && <X className="w-5 h-5 mx-auto mb-1" />}
                    <span className="text-sm font-medium capitalize">{type === 'none' ? 'No Response' : type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Assign To */}
            <div>
              <Label>Assign To</Label>
              <Select
                value={newTask.assignToType}
                onValueChange={(v) => setNewTask(prev => ({ ...prev, assignToType: v as any }))}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Students</SelectItem>
                  <SelectItem value="group">Specific Group</SelectItem>
                  <SelectItem value="individuals">Individual Students</SelectItem>
                </SelectContent>
              </Select>

              {newTask.assignToType === 'group' && (
                <Select
                  value={newTask.groupName}
                  onValueChange={(v) => setNewTask(prev => ({ ...prev, groupName: v }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select group" />
                  </SelectTrigger>
                  <SelectContent>
                    {GROUPS.filter(g => g !== 'All Students').map(group => (
                      <SelectItem key={group} value={group}>{group}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {newTask.assignToType === 'individuals' && (
                <div className="mt-2 max-h-40 overflow-y-auto border rounded-lg p-2">
                  {students.map(student => (
                    <label
                      key={student.id}
                      className="flex items-center gap-2 p-2 hover:bg-muted rounded cursor-pointer"
                    >
                      <Checkbox
                        checked={newTask.selectedStudents.includes(student.id)}
                        onCheckedChange={(checked) => {
                          setNewTask(prev => ({
                            ...prev,
                            selectedStudents: checked
                              ? [...prev.selectedStudents, student.id]
                              : prev.selectedStudents.filter(id => id !== student.id),
                          }));
                        }}
                      />
                      <span>{student.avatar}</span>
                      <span className="text-sm">{student.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Due Date */}
            <div>
              <Label htmlFor="dueDate">Due Date (Optional)</Label>
              <Input
                id="dueDate"
                type="date"
                value={newTask.dueDate}
                onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                className="mt-2"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateTask}
              disabled={!newTask.title || !newTask.content}
              className="gap-2"
            >
              <Send className="w-4 h-4" />
              Push to Students
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Submissions Review Dialog */}
      <Dialog open={!!selectedTask} onOpenChange={() => setSelectedTask(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedTask && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedTask.title}</DialogTitle>
                <DialogDescription>
                  {selectedTask.submissions.length} submissions received
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {selectedTask.submissions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No submissions yet
                  </p>
                ) : (
                  selectedTask.submissions.map((submission) => (
                    <Card key={submission.studentId}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{submission.studentName}</span>
                            <span className="text-xs text-muted-foreground">
                              {submission.submittedAt.toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {submission.reviewed ? (
                              <Badge className="bg-green-100 text-green-700">
                                Reviewed • {submission.score}%
                              </Badge>
                            ) : (
                              <Badge className="bg-amber-100 text-amber-700">
                                Pending Review
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Media Player */}
                        {submission.mediaType === 'video' ? (
                          <video
                            src={submission.mediaUrl}
                            controls
                            className="w-full rounded-lg bg-black"
                          />
                        ) : (
                          <audio
                            src={submission.mediaUrl}
                            controls
                            className="w-full"
                          />
                        )}

                        {/* Review Actions */}
                        {!submission.reviewed && (
                          <div className="mt-3 flex gap-2">
                            <Button size="sm" className="gap-1">
                              <Check className="w-3 h-3" />
                              Mark Reviewed
                            </Button>
                            <Button size="sm" variant="outline">
                              Add Feedback
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default TaskPusher;
