import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Question, getStoredQuestions, saveQuestions, defaultQuestions } from '@/data/questions';
import { toast } from '@/hooks/use-toast';

const QuestionManager = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');

  useEffect(() => {
    setQuestions(getStoredQuestions());
  }, []);

  const filteredQuestions = filterDifficulty === 'all'
    ? questions
    : questions.filter(q => q.difficulty === filterDifficulty);

  const createNewQuestion = (): Question => ({
    id: `custom-${Date.now()}`,
    story: '',
    question: '',
    options: [
      { text: '', emoji: '😊', isCorrect: true, feedback: '', wrongReason: '' },
      { text: '', emoji: '🤔', isCorrect: false, feedback: '', wrongReason: '' },
      { text: '', emoji: '😕', isCorrect: false, feedback: '', wrongReason: '' },
      { text: '', emoji: '😮', isCorrect: false, feedback: '', wrongReason: '' },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  });

  const handleAddNew = () => {
    setSelectedQuestion(createNewQuestion());
    setIsEditing(true);
  };

  const handleEdit = (question: Question) => {
    setSelectedQuestion({ ...question });
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    const updated = questions.filter(q => q.id !== id);
    setQuestions(updated);
    saveQuestions(updated);
    toast({ title: '🗑️ Question deleted', description: 'The question has been removed.' });
  };

  const handleSave = () => {
    if (!selectedQuestion) return;

    // Validation
    if (!selectedQuestion.story.trim() || !selectedQuestion.question.trim()) {
      toast({ title: '⚠️ Error', description: 'Please fill in the story and question.', variant: 'destructive' });
      return;
    }

    const hasCorrectAnswer = selectedQuestion.options.some(o => o.isCorrect);
    if (!hasCorrectAnswer) {
      toast({ title: '⚠️ Error', description: 'Please mark one answer as correct.', variant: 'destructive' });
      return;
    }

    const existingIndex = questions.findIndex(q => q.id === selectedQuestion.id);
    let updated: Question[];

    if (existingIndex >= 0) {
      updated = [...questions];
      updated[existingIndex] = selectedQuestion;
    } else {
      updated = [...questions, selectedQuestion];
    }

    setQuestions(updated);
    saveQuestions(updated);
    setIsEditing(false);
    setSelectedQuestion(null);
    toast({ title: '✅ Saved!', description: 'Question has been saved successfully.' });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedQuestion(null);
  };

  const handleResetToDefaults = () => {
    setQuestions(defaultQuestions);
    saveQuestions(defaultQuestions);
    toast({ title: '🔄 Reset complete', description: 'Questions have been reset to defaults.' });
  };

  const updateOption = (index: number, field: string, value: string | boolean) => {
    if (!selectedQuestion) return;

    const newOptions = [...selectedQuestion.options];
    
    if (field === 'isCorrect' && value === true) {
      // Unset other correct answers
      newOptions.forEach((o, i) => {
        newOptions[i] = { ...o, isCorrect: i === index };
      });
    } else {
      newOptions[index] = { ...newOptions[index], [field]: value };
    }

    setSelectedQuestion({ ...selectedQuestion, options: newOptions });
  };

  if (isEditing && selectedQuestion) {
    return (
      <div className="game-card slide-up">
        <h2 className="text-kid-lg font-bold mb-6">
          {questions.find(q => q.id === selectedQuestion.id) ? '✏️ Edit Question' : '➕ New Question'}
        </h2>

        <div className="space-y-6">
          {/* Story & Question */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">📖 Story</Label>
              <Textarea
                value={selectedQuestion.story}
                onChange={(e) => setSelectedQuestion({ ...selectedQuestion, story: e.target.value })}
                className="min-h-[100px] text-kid-base rounded-2xl"
                placeholder="Write a short story or situation..."
              />
            </div>
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">❓ Question</Label>
              <Textarea
                value={selectedQuestion.question}
                onChange={(e) => setSelectedQuestion({ ...selectedQuestion, question: e.target.value })}
                className="min-h-[100px] text-kid-base rounded-2xl"
                placeholder="What question should be asked?"
              />
            </div>
          </div>

          {/* Difficulty & Skill */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">📊 Difficulty</Label>
              <Select
                value={selectedQuestion.difficulty}
                onValueChange={(value: 'easy' | 'medium' | 'hard') =>
                  setSelectedQuestion({ ...selectedQuestion, difficulty: value })
                }
              >
                <SelectTrigger className="h-12 text-kid-base rounded-2xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">🌟 Easy</SelectItem>
                  <SelectItem value="medium">⭐ Medium</SelectItem>
                  <SelectItem value="hard">💪 Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">🎯 Skill</Label>
              <Select
                value={selectedQuestion.skill}
                onValueChange={(value: 'emotion' | 'logic' | 'empathy' | 'problem-solving') =>
                  setSelectedQuestion({ ...selectedQuestion, skill: value })
                }
              >
                <SelectTrigger className="h-12 text-kid-base rounded-2xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="emotion">💗 Emotion</SelectItem>
                  <SelectItem value="logic">🧠 Logic</SelectItem>
                  <SelectItem value="empathy">🤝 Empathy</SelectItem>
                  <SelectItem value="problem-solving">💡 Problem Solving</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <Label className="text-kid-base font-bold">📋 Answer Options</Label>
            {selectedQuestion.options.map((option, index) => (
              <div key={index} className={`p-4 rounded-2xl border-2 ${option.isCorrect ? 'border-success bg-success/10' : 'border-muted bg-muted/50'}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-kid-base font-bold">Option {index + 1}</span>
                  <Button
                    type="button"
                    variant={option.isCorrect ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateOption(index, 'isCorrect', true)}
                    className="rounded-xl"
                  >
                    {option.isCorrect ? '✓ Correct' : 'Mark Correct'}
                  </Button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-3">
                  <Input
                    value={option.emoji}
                    onChange={(e) => updateOption(index, 'emoji', e.target.value)}
                    className="h-10 text-kid-base rounded-xl"
                    placeholder="Emoji"
                  />
                  <Input
                    value={option.text}
                    onChange={(e) => updateOption(index, 'text', e.target.value)}
                    className="h-10 text-kid-base rounded-xl"
                    placeholder="Answer text"
                  />
                </div>
                
                <Textarea
                  value={option.feedback}
                  onChange={(e) => updateOption(index, 'feedback', e.target.value)}
                  className="mt-2 text-kid-sm rounded-xl"
                  placeholder={option.isCorrect ? 'Feedback for correct answer...' : 'Hint shown during game...'}
                />
                
                {!option.isCorrect && (
                  <Textarea
                    value={option.wrongReason || ''}
                    onChange={(e) => updateOption(index, 'wrongReason', e.target.value)}
                    className="mt-2 text-kid-sm rounded-xl bg-warning/10"
                    placeholder="Why this answer is wrong (shown in review)..."
                  />
                )}
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Button
              onClick={handleCancel}
              variant="outline"
              className="flex-1 h-14 text-kid-base rounded-2xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 h-14 text-kid-base rounded-2xl bg-success hover:bg-success/90"
            >
              Save Question ✓
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="game-card">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-4 items-center">
            <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
              <SelectTrigger className="w-40 h-12 text-kid-base rounded-2xl">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="easy">🌟 Easy</SelectItem>
                <SelectItem value="medium">⭐ Medium</SelectItem>
                <SelectItem value="hard">💪 Hard</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-kid-sm text-muted-foreground">
              {filteredQuestions.length} questions
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleResetToDefaults}
              variant="outline"
              className="h-12 px-4 text-kid-base rounded-2xl"
            >
              🔄 Reset
            </Button>
            <Button
              onClick={handleAddNew}
              className="h-12 px-6 text-kid-base rounded-2xl bg-primary hover:bg-primary/90"
            >
              ➕ Add Question
            </Button>
          </div>
        </div>
      </div>

      {/* Question List */}
      <div className="grid gap-4">
        {filteredQuestions.map((question) => (
          <div key={question.id} className="game-card hover:shadow-kid-lg transition-shadow">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex gap-2 mb-2">
                  <span className={`px-3 py-1 rounded-full text-kid-sm font-bold ${
                    question.difficulty === 'easy' ? 'bg-success/20 text-success' :
                    question.difficulty === 'medium' ? 'bg-warning/20 text-warning' :
                    'bg-destructive/20 text-destructive'
                  }`}>
                    {question.difficulty === 'easy' ? '🌟' : question.difficulty === 'medium' ? '⭐' : '💪'} {question.difficulty}
                  </span>
                  <span className="px-3 py-1 rounded-full text-kid-sm font-bold bg-primary/20 text-primary">
                    {question.skill}
                  </span>
                </div>
                <p className="text-kid-base font-bold text-foreground mb-1">{question.story}</p>
                <p className="text-kid-sm text-muted-foreground">{question.question}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleEdit(question)}
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                >
                  ✏️
                </Button>
                <Button
                  onClick={() => handleDelete(question.id)}
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-destructive hover:bg-destructive/10"
                >
                  🗑️
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionManager;
