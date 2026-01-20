/**
 * TeacherAnnotations - Add notes and overrides for students
 * 
 * Features:
 * - Add notes to student profiles
 * - Tag students with labels
 * - Override calculated metrics with explanation
 * - Choose visibility (teacher-only or share with parent)
 * 
 * Part of Phase 7: Data Views
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Plus, Tag, Edit2, Trash2, Eye, EyeOff,
  Check, X, Clock, AlertCircle, User, Flag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Types
export interface TeacherAnnotation {
  id: string;
  studentId: string;
  teacherId: string;
  createdAt: Date;
  updatedAt?: Date;
  
  note: string;
  tags: string[];
  
  overrideMetric?: {
    metric: string;
    originalValue: number;
    overrideValue: number;
    reason: string;
  };
  
  visibility: 'teacher-only' | 'share-with-parent';
  priority?: 'low' | 'medium' | 'high';
}

interface StudentWithAnnotations {
  id: string;
  name: string;
  avatar: string;
  annotations: TeacherAnnotation[];
}

interface TeacherAnnotationsProps {
  teacherId: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  annotations?: TeacherAnnotation[];
  onAddAnnotation?: (annotation: Omit<TeacherAnnotation, 'id' | 'createdAt'>) => void;
  onUpdateAnnotation?: (id: string, annotation: Partial<TeacherAnnotation>) => void;
  onDeleteAnnotation?: (id: string) => void;
}

// Predefined tags
const AVAILABLE_TAGS = [
  { value: 'needs-attention', label: 'Needs Attention', color: 'bg-red-100 text-red-700' },
  { value: 'exceptional-progress', label: 'Exceptional Progress', color: 'bg-green-100 text-green-700' },
  { value: 'struggling', label: 'Struggling', color: 'bg-orange-100 text-orange-700' },
  { value: 'gifted', label: 'Gifted', color: 'bg-purple-100 text-purple-700' },
  { value: 'needs-support', label: 'Needs Support', color: 'bg-amber-100 text-amber-700' },
  { value: 'improving', label: 'Improving', color: 'bg-blue-100 text-blue-700' },
  { value: 'behavior-concern', label: 'Behavior Concern', color: 'bg-pink-100 text-pink-700' },
  { value: 'parent-meeting', label: 'Parent Meeting', color: 'bg-teal-100 text-teal-700' },
];

const OVERRIDE_METRICS = [
  { value: 'cognitiveScore', label: 'Cognitive Score' },
  { value: 'eqScore', label: 'EQ Score' },
  { value: 'behavioralScore', label: 'Behavioral Score' },
  { value: 'logicalReasoning', label: 'Logical Reasoning' },
  { value: 'empathy', label: 'Empathy' },
  { value: 'focus', label: 'Focus' },
];

// Sample annotations
const SAMPLE_ANNOTATIONS: TeacherAnnotation[] = [
  {
    id: '1',
    studentId: 'student-1',
    teacherId: 'teacher-1',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    note: 'Aarav shows excellent problem-solving skills but sometimes rushes through EQ scenarios. Recommend spending more time on reflection activities.',
    tags: ['exceptional-progress', 'improving'],
    visibility: 'share-with-parent',
    priority: 'low',
  },
  {
    id: '2',
    studentId: 'student-1',
    teacherId: 'teacher-1',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    note: 'Override EQ score based on in-class observation. The automated score doesn\'t reflect his recent improvement in group activities.',
    tags: ['needs-attention'],
    overrideMetric: {
      metric: 'eqScore',
      originalValue: 65,
      overrideValue: 78,
      reason: 'Observed significant improvement in empathy during group project last week',
    },
    visibility: 'teacher-only',
    priority: 'medium',
  },
];

export function TeacherAnnotations({
  teacherId,
  studentId,
  studentName,
  studentAvatar,
  annotations = SAMPLE_ANNOTATIONS,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
}: TeacherAnnotationsProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingAnnotation, setEditingAnnotation] = useState<TeacherAnnotation | null>(null);
  
  // Form state
  const [newNote, setNewNote] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<'teacher-only' | 'share-with-parent'>('teacher-only');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('low');
  const [includeOverride, setIncludeOverride] = useState(false);
  const [overrideMetric, setOverrideMetric] = useState('');
  const [originalValue, setOriginalValue] = useState('');
  const [overrideValue, setOverrideValue] = useState('');
  const [overrideReason, setOverrideReason] = useState('');

  const handleAddAnnotation = () => {
    if (!newNote.trim()) return;

    const annotation: Omit<TeacherAnnotation, 'id' | 'createdAt'> = {
      studentId,
      teacherId,
      note: newNote,
      tags: selectedTags,
      visibility,
      priority,
      ...(includeOverride && overrideMetric && {
        overrideMetric: {
          metric: overrideMetric,
          originalValue: parseFloat(originalValue) || 0,
          overrideValue: parseFloat(overrideValue) || 0,
          reason: overrideReason,
        },
      }),
    };

    onAddAnnotation?.(annotation);
    resetForm();
    setIsAddOpen(false);
  };

  const resetForm = () => {
    setNewNote('');
    setSelectedTags([]);
    setVisibility('teacher-only');
    setPriority('low');
    setIncludeOverride(false);
    setOverrideMetric('');
    setOriginalValue('');
    setOverrideValue('');
    setOverrideReason('');
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const getTagStyle = (tagValue: string) => {
    return AVAILABLE_TAGS.find(t => t.value === tagValue)?.color || 'bg-gray-100 text-gray-700';
  };

  const getPriorityBadge = (priority?: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high':
        return <Badge className="bg-red-100 text-red-700">High Priority</Badge>;
      case 'medium':
        return <Badge className="bg-amber-100 text-amber-700">Medium</Badge>;
      case 'low':
      default:
        return <Badge className="bg-gray-100 text-gray-600">Low</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{studentAvatar}</span>
          <div>
            <h3 className="font-bold text-foreground">{studentName}</h3>
            <p className="text-xs text-muted-foreground">
              {annotations.length} annotation{annotations.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <Button onClick={() => setIsAddOpen(true)} size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          Add Note
        </Button>
      </div>

      {/* Annotations List */}
      <div className="space-y-3">
        {annotations.length === 0 ? (
          <Card className="py-8 text-center">
            <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No annotations yet</p>
          </Card>
        ) : (
          annotations.map((annotation) => (
            <Card key={annotation.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {annotation.visibility === 'teacher-only' ? (
                      <EyeOff className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Eye className="w-4 h-4 text-green-600" />
                    )}
                    <span className="text-xs text-muted-foreground">
                      {annotation.createdAt.toLocaleDateString()}
                    </span>
                    {getPriorityBadge(annotation.priority)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => setEditingAnnotation(annotation)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-red-600"
                      onClick={() => onDeleteAnnotation?.(annotation.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Note */}
                <p className="text-sm text-foreground mb-3">{annotation.note}</p>

                {/* Tags */}
                {annotation.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {annotation.tags.map((tag) => (
                      <Badge key={tag} className={getTagStyle(tag)}>
                        {AVAILABLE_TAGS.find(t => t.value === tag)?.label || tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Override */}
                {annotation.overrideMetric && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Flag className="w-4 h-4 text-amber-600" />
                      <span className="text-sm font-medium text-amber-800">
                        Metric Override
                      </span>
                    </div>
                    <div className="text-sm text-amber-700">
                      <p>
                        <strong>{OVERRIDE_METRICS.find(m => m.value === annotation.overrideMetric?.metric)?.label}:</strong>{' '}
                        {annotation.overrideMetric.originalValue}% → {annotation.overrideMetric.overrideValue}%
                      </p>
                      <p className="text-xs mt-1 text-amber-600">
                        Reason: {annotation.overrideMetric.reason}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Annotation Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              Add Annotation for {studentName}
            </DialogTitle>
            <DialogDescription>
              Add notes, tags, or metric overrides for this student
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Note */}
            <div>
              <Label htmlFor="note">Note *</Label>
              <textarea
                id="note"
                placeholder="Enter your observation or note..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="w-full min-h-[100px] p-3 rounded-lg border border-input bg-background resize-y mt-2"
              />
            </div>

            {/* Tags */}
            <div>
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {AVAILABLE_TAGS.map((tag) => (
                  <button
                    key={tag.value}
                    onClick={() => toggleTag(tag.value)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      selectedTags.includes(tag.value)
                        ? tag.color + ' ring-2 ring-offset-1 ring-current'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority & Visibility */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as any)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Visibility</Label>
                <Select value={visibility} onValueChange={(v) => setVisibility(v as any)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="teacher-only">
                      <span className="flex items-center gap-2">
                        <EyeOff className="w-4 h-4" />
                        Teacher Only
                      </span>
                    </SelectItem>
                    <SelectItem value="share-with-parent">
                      <span className="flex items-center gap-2">
                        <Eye className="w-4 h-4" />
                        Share with Parent
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Metric Override */}
            <div className="border rounded-lg p-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox 
                  checked={includeOverride} 
                  onCheckedChange={(c) => setIncludeOverride(!!c)} 
                />
                <span className="text-sm font-medium">Override a metric score</span>
              </label>

              {includeOverride && (
                <div className="mt-4 space-y-3">
                  <div>
                    <Label>Metric</Label>
                    <Select value={overrideMetric} onValueChange={setOverrideMetric}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select metric" />
                      </SelectTrigger>
                      <SelectContent>
                        {OVERRIDE_METRICS.map(m => (
                          <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Original Value (%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={originalValue}
                        onChange={(e) => setOriginalValue(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Override Value (%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={overrideValue}
                        onChange={(e) => setOverrideValue(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Reason for Override *</Label>
                    <Input
                      placeholder="Explain why you're overriding this score"
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAddAnnotation}
              disabled={!newNote.trim()}
            >
              Add Annotation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default TeacherAnnotations;
