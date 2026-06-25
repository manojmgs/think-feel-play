/**
 * PresenterSpace - Kid Dashboard Content Presenter
 *
 * A space on the kid's dashboard where they see content pushed by teacher/parent.
 * Features:
 * - View assigned poems, stories, or tasks
 * - Record video/audio responses
 * - Submit for teacher evaluation
 *
 * Part of Phase 4: Content Presenter (Kid Side)
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import React, { useState, useMemo } from 'react';
import { isYoungerAgeBand, type AgeBand } from '@/config/ageBands';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Video, Mic, Send, ChevronRight, Clock,
  CheckCircle, Play, Pause, RotateCcw, X, Star,
  FileText, Music, Image, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { VideoRecorder } from './VideoRecorder';
import { AudioRecorder } from './AudioRecorder';
import MediaPresenter from './MediaPresenter';
import { useAuth } from '@/contexts/useAuth';
import { hasPresenterFacility } from '@/utils/presenter';

// Types
export interface PresentedTask {
  id: string;
  title: string;
  type: 'poem' | 'story' | 'task' | 'quiz';
  content: string;
  instructions?: string;
  mediaUrl?: string;
  mediaType?: 'audio' | 'video' | 'image';
  responseType: 'video' | 'audio' | 'text' | 'none';
  dueDate?: Date;
  assignedBy: {
    type: 'teacher' | 'parent' | 'system';
    name: string;
  };
  status: 'new' | 'in-progress' | 'submitted' | 'reviewed';
  submission?: TaskSubmission;
  createdAt: Date;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  mediaType: 'video' | 'audio';
  mediaUrl: string;
  duration: number;
  submittedAt: Date;
  feedback?: {
    score?: number;
    comment?: string;
    reviewedAt: Date;
  };
}

interface PresenterSpaceProps {
  childId: string;
  childName: string;
  ageGroup: '3-5' | '6-7' | '8-10' | '11-13' | '14-18';
  tasks?: PresentedTask[];
  onTaskComplete?: (taskId: string, submission: Omit<TaskSubmission, 'id' | 'taskId'>) => void;
  // optional controlled presenter state (demo wiring)
  presenterEnabled?: boolean;
  onPresenterEnabledChange?: (v: boolean) => void;
}

// Sample tasks for demo
const SAMPLE_TASKS: PresentedTask[] = [
  {
    id: 'task-1',
    title: 'Twinkle Twinkle Little Star',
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
    assignedBy: { type: 'teacher', name: 'Ms. Sharma' },
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    status: 'new',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'task-2',
    title: 'Rainbow Colors',
    type: 'poem',
    content: `Red and orange, yellow, green,
The prettiest colors I've ever seen.
Blue and indigo, violet too,
A rainbow made just for you!`,
    instructions: 'Recite this poem and point to each color if you can!',
    responseType: 'video',
    assignedBy: { type: 'teacher', name: 'Ms. Sharma' },
    status: 'submitted',
    submission: {
      id: 'sub-1',
      taskId: 'task-2',
      mediaType: 'video',
      mediaUrl: 'https://example.com/video.mp4',
      duration: 45,
      submittedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'task-3',
    title: 'My Favorite Animal',
    type: 'task',
    content: 'Tell us about your favorite animal! What does it look like? What sounds does it make? Why do you like it?',
    instructions: 'Record yourself talking about your favorite animal for at least 30 seconds.',
    responseType: 'audio',
    assignedBy: { type: 'parent', name: 'Mom' },
    status: 'new',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
];

export const PresenterSpace: React.FC<PresenterSpaceProps> = ({
  childId,
  childName,
  ageGroup,
  tasks = SAMPLE_TASKS,
  onTaskComplete,
  presenterEnabled: presenterEnabledProp,
  onPresenterEnabledChange,
}: PresenterSpaceProps) => {
  const auth = useAuth();

  // controlled prop fallback
  const [localRoomSettings, setLocalRoomSettings] = useState({ presenterEnabled: false });
  const roomSettings = presenterEnabledProp !== undefined ? { presenterEnabled: presenterEnabledProp } : localRoomSettings;
  const setRoomSettings = (s: { presenterEnabled: boolean }) => {
    if (onPresenterEnabledChange) onPresenterEnabledChange(s.presenterEnabled);
    setLocalRoomSettings(s);
  };

  const canUsePresenter = hasPresenterFacility(auth.user, roomSettings);

  const [selectedTask, setSelectedTask] = useState<PresentedTask | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingType, setRecordingType] = useState<'video' | 'audio' | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);



// ...existing code...

  const isYounger = isYoungerAgeBand(ageGroup as AgeBand);

  // Group tasks by status
  const groupedTasks = useMemo(() => ({
    new: tasks.filter(t => t.status === 'new'),
    inProgress: tasks.filter(t => t.status === 'in-progress'),
    submitted: tasks.filter(t => t.status === 'submitted'),
    reviewed: tasks.filter(t => t.status === 'reviewed'),
  }), [tasks]);

  const getTaskIcon = (type: PresentedTask['type']) => {
    switch (type) {
      case 'poem': return <BookOpen className="w-5 h-5" />;
      case 'story': return <FileText className="w-5 h-5" />;
      case 'task': return <Star className="w-5 h-5" />;
      case 'quiz': return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getStatusBadge = (status: PresentedTask['status']) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-blue-100 text-blue-700">New!</Badge>;
      case 'in-progress':
        return <Badge className="bg-amber-100 text-amber-700">Working</Badge>;
      case 'submitted':
        return <Badge className="bg-green-100 text-green-700">Done!</Badge>;
      case 'reviewed':
        return <Badge className="bg-purple-100 text-purple-700">⭐ Reviewed</Badge>;
    }
  };

  const getDaysRemaining = (date: Date) => {
    const diff = date.getTime() - Date.now();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  const handleStartRecording = (type: 'video' | 'audio') => {
    setRecordingType(type);
    setIsRecording(true);
    setRecordedBlob(null);
  };

  const handleRecordingComplete = (blob: Blob) => {
    setRecordedBlob(blob);
    setIsRecording(false);
  };

  const handleSubmit = () => {
    if (!selectedTask || !recordedBlob) return;

    const submission: Omit<TaskSubmission, 'id' | 'taskId'> = {
      mediaType: recordingType!,
      mediaUrl: URL.createObjectURL(recordedBlob), // In real app, upload to Firebase
      duration: 0, // Would be calculated from blob
      submittedAt: new Date(),
    };

    onTaskComplete?.(selectedTask.id, submission);
    setSelectedTask(null);
    setRecordedBlob(null);
    setRecordingType(null);
  };

  const handleRetry = () => {
    setRecordedBlob(null);
    setIsRecording(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`font-bold text-foreground flex items-center gap-2 ${isYounger ? 'text-xl' : 'text-lg'}`}>
            📚 My Tasks
          </h2>
          <p className="text-sm text-muted-foreground">
            {groupedTasks.new.length > 0
              ? `You have ${groupedTasks.new.length} new ${groupedTasks.new.length === 1 ? 'task' : 'tasks'}!`
              : 'All caught up! Great job! 🎉'}
          </p>
        </div>

        {/* Presenter toggle visible to teachers/admins so they can enable presenter for this room */}
        <div className="flex items-center gap-2">
          {canUsePresenter && (
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">Presenter</label>
              <input
                type="checkbox"
                checked={roomSettings.presenterEnabled}
                onChange={(e) => setRoomSettings({ presenterEnabled: e.target.checked })}
              />
            </div>
          )}
        </div>
      </div>

      {/* New Tasks Section */}
      {groupedTasks.new.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            New Tasks
          </h3>
          <div className="grid gap-3">
            {groupedTasks.new.map((task) => (
              <motion.div
                key={task.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <Card
                  className="cursor-pointer hover:shadow-md transition-all border-l-4 border-l-blue-500"
                  onClick={() => setSelectedTask(task)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          task.type === 'poem' ? 'bg-pink-100' :
                          task.type === 'story' ? 'bg-blue-100' :
                          'bg-amber-100'
                        }`}>
                          {getTaskIcon(task.type)}
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground">{task.title}</h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            From {task.assignedBy.name}
                          </p>
                          {task.dueDate && (
                            <p className={`text-xs mt-1 ${
                              getDaysRemaining(task.dueDate) <= 1 ? 'text-red-600' : 'text-muted-foreground'
                            }`}>
                              <Clock className="w-3 h-3 inline mr-1" />
                              Due in {getDaysRemaining(task.dueDate)} days
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(task.status)}
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Submitted Tasks */}
      {groupedTasks.submitted.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            Submitted
          </h3>
          <div className="grid gap-3">
            {groupedTasks.submitted.map((task) => (
              <Card key={task.id} className="opacity-80">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-green-100">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{task.title}</h4>
                        <p className="text-xs text-muted-foreground">
                          Submitted {task.submission?.submittedAt.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(task.status)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Task Detail Modal */}
      <AnimatePresence>
        {selectedTask && !isRecording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedTask(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getTaskIcon(selectedTask.type)}
                  <span className="font-bold capitalize">{selectedTask.type}</span>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="p-2 hover:bg-muted rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                <div>
                  <h2 className={`font-bold text-foreground ${isYounger ? 'text-2xl' : 'text-xl'}`}>
                    {selectedTask.title}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    From {selectedTask.assignedBy.name}
                  </p>
                </div>

                {/* Task Content (Poem/Story) */}
                <div className="bg-muted/50 rounded-xl p-4">
                  <pre className={`whitespace-pre-wrap font-sans ${isYounger ? 'text-lg leading-relaxed' : 'text-base'}`}>
                    {selectedTask.content}
                  </pre>
                </div>

                {/* If task has media, show media presenter (lyrics sync) */}
                {selectedTask.mediaUrl && (
                  <div className="mt-4">
                    <MediaPresenter src={selectedTask.mediaUrl} lyricsPath={(selectedTask.mediaUrl && selectedTask.mediaUrl.includes('/media/')) ? selectedTask.mediaUrl.replace(/\.mpeg$/, '.txt') : undefined} />
                  </div>
                )}

                {/* Instructions */}
                {selectedTask.instructions && (
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-blue-800">
                      <strong>💡 Instructions:</strong> {selectedTask.instructions}
                    </p>
                  </div>
                )}

                {/* Recording Preview */}
                {recordedBlob && (
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-sm font-medium text-green-800">
                          Recording ready!
                        </span>
                      </div>
                      <Button variant="ghost" size="sm" onClick={handleRetry}>
                        <RotateCcw className="w-4 h-4 mr-1" />
                        Retry
                      </Button>
                    </div>
                    {recordingType === 'video' && (
                      <video
                        src={URL.createObjectURL(recordedBlob)}
                        controls
                        className="w-full mt-3 rounded-lg"
                      />
                    )}
                    {recordingType === 'audio' && (
                      <audio
                        src={URL.createObjectURL(recordedBlob)}
                        controls
                        className="w-full mt-3"
                      />
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col gap-3">
                  {!recordedBlob && selectedTask.responseType !== 'none' && (
                    <>
                      {selectedTask.responseType === 'video' && (
                        <Button
                          size="lg"
                          className="w-full gap-2"
                          onClick={() => handleStartRecording('video')}
                        >
                          <Video className="w-5 h-5" />
                          {isYounger ? '📹 Record Video' : 'Record Video'}
                        </Button>
                      )}
                      {selectedTask.responseType === 'audio' && (
                        <Button
                          size="lg"
                          className="w-full gap-2"
                          onClick={() => handleStartRecording('audio')}
                        >
                          <Mic className="w-5 h-5" />
                          {isYounger ? '🎤 Record Audio' : 'Record Audio'}
                        </Button>
                      )}
                    </>
                  )}

                  {recordedBlob && (
                    <Button
                      size="lg"
                      className="w-full gap-2 bg-green-600 hover:bg-green-700"
                      onClick={handleSubmit}
                    >
                      <Send className="w-5 h-5" />
                      {isYounger ? '✨ Submit!' : 'Submit Response'}
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recording Mode */}
      <AnimatePresence>
        {isRecording && selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background z-50"
          >
            {recordingType === 'video' ? (
              <VideoRecorder
                taskTitle={selectedTask.title}
                taskContent={selectedTask.content}
                onRecordingComplete={handleRecordingComplete}
                onCancel={() => {
                  setIsRecording(false);
                  setRecordingType(null);
                }}
              />
            ) : (
              <AudioRecorder
                taskTitle={selectedTask.title}
                taskContent={selectedTask.content}
                onRecordingComplete={handleRecordingComplete}
                onCancel={() => {
                  setIsRecording(false);
                  setRecordingType(null);
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PresenterSpace;
