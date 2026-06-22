import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Question, getStoredQuestions, saveQuestions, defaultQuestions } from '@/data/questions';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { isSystemQuestion } from '@/config/gameConfig';
import { useAuth } from '@/contexts/useAuth';
import { shouldShowUpsell, canCreateContent } from '@/lib/accessControl';
import { AnalyticsService } from '@/services/AnalyticsService';
import { featureFlags } from '@/config/featureFlags';
import React from 'react';
import type { SkillLiteral } from '@pequemente/shared/types/skillType';

const QuestionManager = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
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
    // Check if user is allowed to create questions at all
    if (!canCreateContent(user)) {
      toast({
         title: t('admin.questionManager.accessDeniedTitle'),
         description: t('admin.questionManager.accessDeniedDesc'),
         variant: 'destructive'
      });
      return;
    }

    // MONETIZATION: Soft Upsell for Free Parent Admins
    if (featureFlags.premiumUpsell && shouldShowUpsell(user, 'admin')) {
      toast({
        title: t('admin.questionManager.premiumUpsellTitle'),
        description: t('admin.questionManager.premiumUpsellDesc'),
        duration: 5000,
      });
      AnalyticsService.trackEvent('ADMIN_UPSELL_SHOWN', {
        details: { userRole: user.role, trigger: 'create_question' }
      });
      // Soft-gate logic: Allow them to proceed anyway as per Phase 6 Soft-Gate Requirements
    }

    setSelectedQuestion(createNewQuestion());
    setIsEditing(true);
  };

  const handleEdit = (question: Question) => {
    setSelectedQuestion({ ...question });
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    if (isSystemQuestion(id)) {
      toast({ title: t('admin.questionManager.actionDeniedTitle'), description: t('admin.questionManager.actionDeniedDesc'), variant: 'destructive' });
      return;
    }
    const updated = questions.filter(q => q.id !== id);
    setQuestions(updated);
    saveQuestions(updated);
    toast({ title: '🗑️ Question deleted', description: 'The question has been removed.' });
  };

  const handleSave = () => {
    if (!selectedQuestion) return;

    // Prevent editing system questions directly (though UI should hide edit button)
    if (isSystemQuestion(selectedQuestion.id) && isEditing) {
       // If somehow we are editing a system question, we should probably save it as a copy?
       // But for now, let's just block it or ensure createNewQuestion uses a custom ID.
       // Actually, handleEdit sets selectedQuestion. If it's a system question, we should treat it as a copy or block save.
       // Let's block save for now if ID is system, unless we change ID.
       // Better approach: The UI prevents opening edit for system questions.
    }

    // Validation
    if (!selectedQuestion.story.trim() || !selectedQuestion.question.trim()) {
      toast({ title: t('admin.questionManager.validationTitle'), description: t('admin.questionManager.validationFillStoryDesc'), variant: 'destructive' });
      return;
    }

    const hasCorrectAnswer = selectedQuestion.options.some(o => o.isCorrect);
    if (!hasCorrectAnswer) {
      toast({ title: t('admin.questionManager.validationTitle'), description: t('admin.questionManager.validationMarkCorrectDesc'), variant: 'destructive' });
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
    toast({ title: t('admin.questionManager.savedTitle'), description: t('admin.questionManager.savedDesc') });
  };

  const handleImportJson = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedQuestions = JSON.parse(content);

        if (!Array.isArray(importedQuestions)) {
          throw new Error('Invalid format: Expected an array of questions');
        }

        // Basic validation of structure
        const validQuestions = importedQuestions.filter((q: Question) =>
          q.story && q.question && Array.isArray(q.options) && q.options.length === 4
        );

        if (validQuestions.length === 0) {
          throw new Error('No valid questions found in file');
        }

        // Assign new IDs to avoid conflicts with preloaded questions
        const newQuestions = validQuestions.map((q: Question) => ({
          ...q,
          id: `custom-import-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        }));

        // Merge with existing questions (which now includes system + user)
        // We need to be careful not to duplicate if we re-import.
        // But since we generate new IDs, duplicates will be created. This is expected behavior for "Import".

        const updated = [...questions, ...newQuestions];
        setQuestions(updated);
        saveQuestions(updated);
        toast({ title: t('admin.questionManager.importSuccessTitle'), description: t('admin.questionManager.importSuccessDesc', { count: newQuestions.length }) });
      } catch (error) {
        console.error('Import error:', error);
        toast({ title: t('admin.questionManager.importFailedTitle'), description: t('admin.questionManager.importFailedDesc'), variant: 'destructive' });
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const template = [
      {
        story: "Example Story",
        question: "Example Question",
        options: [
          { text: "Option 1", emoji: "😊", isCorrect: true, feedback: "Correct!", wrongReason: "" },
          { text: "Option 2", emoji: "🤔", isCorrect: false, feedback: "Try again", wrongReason: "Wrong because..." },
          { text: "Option 3", emoji: "😕", isCorrect: false, feedback: "Try again", wrongReason: "Wrong because..." },
          { text: "Option 4", emoji: "😮", isCorrect: false, feedback: "Try again", wrongReason: "Wrong because..." }
        ],
        skill: "emotion",
        difficulty: "easy"
      }
    ];

    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'question_template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedQuestion(null);
  };

  const handleResetToDefaults = () => {
    // Reset now means clearing user questions, so only system defaults remain.
    // saveQuestions will filter out system questions, so saving [] effectively clears user data.
    setQuestions(defaultQuestions);
    saveQuestions([]);
    toast({ title: t('admin.resetComplete'), description: t('admin.questionManager.resetCompleteDesc') });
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
          {questions.find(q => q.id === selectedQuestion.id) ? `✏️ ${t('admin.editQuestion')}` : `➕ ${t('admin.newQuestion')}`}
        </h2>

        <div className="space-y-6">
          {/* Story & Question */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">📖 {t('storyLabel')}</Label>
              <Textarea
                value={selectedQuestion.story}
                onChange={(e) => setSelectedQuestion({ ...selectedQuestion, story: e.target.value })}
                className="min-h-[100px] text-kid-base rounded-2xl"
                placeholder={t('storyLabel')}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">❓ {t('optionLabel')}</Label>
              <Textarea
                value={selectedQuestion.question}
                onChange={(e) => setSelectedQuestion({ ...selectedQuestion, question: e.target.value })}
                className="min-h-[100px] text-kid-base rounded-2xl"
                placeholder={t('optionLabel')}
              />
            </div>
          </div>

          {/* Difficulty & Skill */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">📊 {t('timeLimitsLabel')}</Label>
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
                  <SelectItem value="easy">🌟 {t('admin.questionManager.level.easy')}</SelectItem>
                  <SelectItem value="medium">⭐ {t('admin.questionManager.level.medium')}</SelectItem>
                  <SelectItem value="hard">💪 {t('admin.questionManager.level.hard')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">🎯 {t('storyLabel')}</Label>
              <Select
                value={selectedQuestion.skill}
                onValueChange={(value: SkillLiteral) =>
                  setSelectedQuestion({ ...selectedQuestion, skill: value })
                }
              >
                <SelectTrigger className="h-12 text-kid-base rounded-2xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="emotion">💗 {t('admin.questionManager.skill.emotion')}</SelectItem>
                  <SelectItem value="logic">🧠 {t('admin.questionManager.skill.logic')}</SelectItem>
                  <SelectItem value="empathy">🤝 {t('admin.questionManager.skill.empathy')}</SelectItem>
                  <SelectItem value="problem-solving">💡 {t('admin.questionManager.skill.problemSolving')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* New Fields: Age Group, Premium, Competition ID, Image URL */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">👶 Age Group</Label>
              <Select
                value={selectedQuestion.ageGroup || '5-8'}
                onValueChange={(value: '5-8' | '9-12' | 'college') =>
                  setSelectedQuestion({ ...selectedQuestion, ageGroup: value })
                }
              >
                <SelectTrigger className="h-12 text-kid-base rounded-2xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5-8">5-8 Years</SelectItem>
                  <SelectItem value="9-12">9-12 Years</SelectItem>
                  <SelectItem value="college">College</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">💎 Premium Content</Label>
              <div className="flex items-center h-12">
                <input
                  type="checkbox"
                  checked={selectedQuestion.isPremium || false}
                  onChange={(e) => setSelectedQuestion({ ...selectedQuestion, isPremium: e.target.checked })}
                  className="w-6 h-6 rounded-md border-gray-300 text-primary focus:ring-primary"
                />
                <span className="ml-2 text-kid-base">Mark as Premium</span>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">🏆 Competition ID (Optional)</Label>
              <Input
                value={selectedQuestion.competitionId || ''}
                onChange={(e) => setSelectedQuestion({ ...selectedQuestion, competitionId: e.target.value })}
                className="h-12 text-kid-base rounded-2xl"
                placeholder="e.g., school-comp-2024"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-kid-base font-bold">🖼️ Image URL (Optional)</Label>
              <Input
                value={selectedQuestion.imageUrl || ''}
                onChange={(e) => setSelectedQuestion({ ...selectedQuestion, imageUrl: e.target.value })}
                className="h-12 text-kid-base rounded-2xl"
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <Label className="text-kid-base font-bold">📋 {t('admin.optionLabel')}</Label>
            {selectedQuestion.options.map((option, index) => (
              <div key={index} className={`p-4 rounded-2xl border-2 ${option.isCorrect ? 'border-success bg-success/10' : 'border-muted bg-muted/50'}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-kid-base font-bold">{t('admin.optionLabel')} {index + 1}</span>
                  <Button
                    type="button"
                    variant={option.isCorrect ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateOption(index, 'isCorrect', true)}
                    className="rounded-xl"
                  >
                    {option.isCorrect ? `✓ ${t('admin.markCorrect')}` : t('admin.markCorrect')}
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
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 h-14 text-kid-base rounded-2xl bg-success hover:bg-success/90"
            >
              {t('admin.saveQuestion')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-primary">Question Manager</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownloadTemplate}>
            📥 Template
          </Button>
          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Button variant="outline">
              📤 Import JSON
            </Button>
          </div>
          <Button onClick={handleAddNew}>➕ Add New</Button>
          <Button variant="destructive" onClick={handleResetToDefaults}>🔄 Reset</Button>
        </div>
      </div>

      {/* Filter */}
      <div className="game-card">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-4 items-center">
            <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
              <SelectTrigger className="w-40 h-12 text-kid-base rounded-2xl">
                <SelectValue placeholder={t('filterPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allLevels')}</SelectItem>
                <SelectItem value="easy">🌟 {t('easy')}</SelectItem>
                <SelectItem value="medium">⭐ {t('medium')}</SelectItem>
                <SelectItem value="hard">💪 {t('hard')}</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-kid-sm text-muted-foreground">
              {filteredQuestions.length} questions
            </span>
          </div>
        </div>
      </div>

      {/* Question List */}
      <div className="grid gap-4">
        {filteredQuestions.map((q) => (
          <div key={q.id} className="game-card hover:shadow-kid-lg transition-shadow">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex gap-2 mb-2">
                  <span className={`px-3 py-1 rounded-full text-kid-sm font-bold ${
                    q.difficulty === 'easy' ? 'bg-success/20 text-success' :
                    q.difficulty === 'medium' ? 'bg-warning/20 text-warning' :
                    'bg-destructive/20 text-destructive'
                  }`}>
                    {q.difficulty === 'easy' ? '🌟' : q.difficulty === 'medium' ? '⭐' : '💪'} {q.difficulty}
                  </span>
                  <span className="px-3 py-1 rounded-full text-kid-sm font-bold bg-primary/20 text-primary">
                    {q.skill}
                  </span>
                  {isSystemQuestion(q.id) ? (
                    <span className="px-3 py-1 rounded-full text-kid-sm font-bold bg-gray-200 text-gray-600">
                      🔒 System
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-kid-sm font-bold bg-blue-100 text-blue-600">
                      👤 User
                    </span>
                  )}
                </div>
                <p className="text-kid-base font-bold text-foreground mb-1">{q.story}</p>
                <p className="text-kid-sm text-muted-foreground">{q.question}</p>
              </div>
              <div className="flex gap-2">
                {!isSystemQuestion(q.id) && (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(q)}>✏️</Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(q.id)}>🗑️</Button>
                  </>
                )}
                {isSystemQuestion(q.id) && (
                   <Button variant="ghost" size="sm" title="Cannot edit system questions" disabled className="opacity-50 cursor-not-allowed">🔒</Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionManager;
