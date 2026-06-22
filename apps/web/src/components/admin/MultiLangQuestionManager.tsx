import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MultiLangQuestion, getStoredMultiLangQuestions, saveMultiLangQuestions } from '@/data/multiLangQuestions';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SupportedLanguage } from '@/contexts/i18n';
import ApiClient from '@/services/api/ApiClient';
import type { DifficultyLevel } from '@/data/contentTemplates';
import { useAuth } from '@/contexts/useAuth';
import { UpgradeModal } from '@/components/ui/UpgradeModal';

/* eslint-disable @typescript-eslint/no-explicit-any */

const MultiLangQuestionManager = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [questions, setQuestions] = useState<MultiLangQuestion[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<MultiLangQuestion | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [filterGameMode, setFilterGameMode] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [filterSkill, setFilterSkill] = useState<string>('all');
  const [editingLang, setEditingLang] = useState<SupportedLanguage>('en');

  useEffect(() => {
    setQuestions(getStoredMultiLangQuestions());
  }, []);

  const filteredQuestions = questions.filter(q => {
    // Game Mode Filter Logic
    let modeMatch = true;
    if (filterGameMode === 'think-feel') {
      // Think & Feel questions are NOT logic skill
      modeMatch = q.skill !== 'logic';
    } else if (filterGameMode === 'logic-detectives') {
      // Logic Detectives questions ARE logic skill
      modeMatch = q.skill === 'logic';
    }

    const diffMatch = filterDifficulty === 'all' || q.difficulty === filterDifficulty;
    const skillMatch = filterSkill === 'all' || q.skill === filterSkill;

    return modeMatch && diffMatch && skillMatch;
  });

  const createNewQuestion = (): MultiLangQuestion => ({
    id: `custom-${Date.now()}`,
    story: { en: '', es: '', hi: '' },
    question: { en: '', es: '', hi: '' },
    options: [
      { text: { en: '', es: '', hi: '' }, emoji: '😊', isCorrect: true, feedback: { en: '', es: '', hi: '' }, wrongReason: { en: '', es: '', hi: '' } },
      { text: { en: '', es: '', hi: '' }, emoji: '🤔', isCorrect: false, feedback: { en: '', es: '', hi: '' }, wrongReason: { en: '', es: '', hi: '' } },
      { text: { en: '', es: '', hi: '' }, emoji: '😕', isCorrect: false, feedback: { en: '', es: '', hi: '' }, wrongReason: { en: '', es: '', hi: '' } },
      { text: { en: '', es: '', hi: '' }, emoji: '😮', isCorrect: false, feedback: { en: '', es: '', hi: '' }, wrongReason: { en: '', es: '', hi: '' } },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  });

  const handleAddNew = () => {
    setSelectedQuestion(createNewQuestion());
    setIsEditing(true);
  };

  const handleEdit = (question: MultiLangQuestion) => {
    setSelectedQuestion(JSON.parse(JSON.stringify(question))); // Deep copy
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    // Prevent deleting default questions
    if (!id.startsWith('custom-')) {
      toast({ title: t('admin.questionManager.deleteDeniedTitle'), description: t('admin.questionManager.deleteDeniedDesc'), variant: 'destructive' });
      return;
    }

    if (confirm(t('admin.questionManager.confirmDelete'))) {
      const updated = questions.filter(q => q.id !== id);
      setQuestions(updated);
      saveMultiLangQuestions(updated);
      toast({ title: t('admin.questionManager.deletedTitle'), description: t('admin.questionManager.deletedDesc') });
    }
  };

  const handleSave = () => {
    if (!selectedQuestion) return;

    if (user.role !== 'premiumPlayer' && user.role !== 'teacherAdmin') {
      setShowUpgradeModal(true);
      return;
    }

    if (!selectedQuestion.story.en || !selectedQuestion.question.en) {
      toast({ title: t('admin.questionManager.validationTitle'), description: t('admin.questionManager.validationEnglishRequiredDesc'), variant: 'destructive' });
      return;
    }

    const updatedQuestions = isEditing
      ? questions.map(q => q.id === selectedQuestion.id ? selectedQuestion : q)
      : [...questions, { ...selectedQuestion, id: `custom-${Date.now()}` }]; // Ensure new ID for new questions

    saveMultiLangQuestions(updatedQuestions);
    setQuestions(updatedQuestions);
    setSelectedQuestion(null);
    setIsEditing(false);
    toast({ title: t('admin.questionManager.savedTitle'), description: t('admin.questionManager.savedDesc') });
  };

  const handleImportJson = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        const importedQuestions = JSON.parse(content);

        if (!Array.isArray(importedQuestions)) {
          throw new Error('Invalid format: Expected an array of questions');
        }

        // If user is teacher/admin/parent, call backend import endpoint
        if (user && (user.role === 'teacherAdmin' || user.role === 'admin' || user.role === 'parentAdmin')) {
          // Build translations payload: an array of { questionId, lang, translation }
          const translationsPayload: { questionId: string; lang: string; translation: unknown; provenance?: string }[] = [];

          for (const q of importedQuestions) {
            const qId = q.id; // expect existing id like 'custom-123' or numeric
            if (!qId) {
              continue; // skip items without id for backend import
            }

            // For each supported language other than English, if present, prepare translation
            const langs = Object.keys((q as any).story || {}).filter((l) => l !== 'en');
            for (const lang of langs) {
              const translation = {
                story: (q as any).story?.[lang],
                question: (q as any).question?.[lang],
                options: ((q as any).options || []).map((opt: any) => ({
                  text: opt?.text?.[lang] || '',
                  emoji: opt?.emoji,
                  isCorrect: opt?.isCorrect,
                  feedback: opt?.feedback?.[lang] || '',
                  wrongReason: opt?.wrongReason?.[lang] || ''
                }))
              } as unknown;

              translationsPayload.push({ questionId: qId, lang, translation, provenance: 'human' });
            }
          }

          if (translationsPayload.length === 0) {
            toast({ title: t('admin.questionManager.importNoTranslationsTitle'), description: t('admin.questionManager.importNoTranslationsDesc'), variant: 'destructive' });
            return;
          }

          const resp = await ApiClient.questions.importTranslations({ translations: translationsPayload });
          if (resp.error) {
            toast({ title: t('admin.questionManager.importFailedTitle'), description: resp.error, variant: 'destructive' });
          } else {
            toast({ title: t('admin.questionManager.importSuccessTitle'), description: t('admin.questionManager.importSuccessDesc', { count: translationsPayload.length }) });
          }

          return;
        }

        // Basic validation of structure (legacy local import)
        const validQuestions = importedQuestions.filter((q: any) =>
          q.story && q.question && Array.isArray(q.options) && q.options.length === 4
        );

        if (validQuestions.length === 0) {
          throw new Error('No valid questions found in file');
        }

        // Assign new IDs to avoid conflicts with preloaded questions
        const newQuestions = validQuestions.map((q: any) => ({
           ...q,
           id: `custom-import-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
         }));

        const updated = [...questions, ...newQuestions];
        setQuestions(updated);
        saveMultiLangQuestions(updated);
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
        story: { en: "Example Story", es: "Historia de ejemplo", hi: "उदाहरण कहानी" },
        question: { en: "Example Question", es: "Pregunta de ejemplo", hi: "उदाहरण प्रश्न" },
        options: [
          { text: { en: "Option 1", es: "Opción 1", hi: "विकल्प 1" }, emoji: "😊", isCorrect: true, feedback: { en: "Correct!", es: "¡Correcto!", hi: "सही!" }, wrongReason: { en: "", es: "", hi: "" } },
          { text: { en: "Option 2", es: "Opción 2", hi: "विकल्प 2" }, emoji: "🤔", isCorrect: false, feedback: { en: "Try again", es: "Inténtalo de nuevo", hi: "पुनः प्रयास करें" }, wrongReason: { en: "Wrong because...", es: "Incorrecto porque...", hi: "गलत क्योंकि..." } },
          { text: { en: "Option 3", es: "Opción 3", hi: "विकल्प 3" }, emoji: "😕", isCorrect: false, feedback: { en: "Try again", es: "Inténtalo de nuevo", hi: "पुनः प्रयास करें" }, wrongReason: { en: "Wrong because...", es: "Incorrecto porque...", hi: "गलत क्योंकि..." } },
          { text: { en: "Option 4", es: "Opción 4", hi: "विकल्प 4" }, emoji: "😮", isCorrect: false, feedback: { en: "Try again", es: "Inténtalo de nuevo", hi: "पुनः प्रयास करें" }, wrongReason: { en: "Wrong because...", es: "Incorrecto porque...", hi: "गलत क्योंकि..." } }
        ],
        skill: "emotion",
        difficulty: "easy"
      }
    ];

    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'multilang_question_template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedQuestion(null);
  };

  const updateOption = (index: number, field: string, value: any) => {
    if (!selectedQuestion) return;
    const newOptions = [...selectedQuestion.options];

    if (field === 'wrongReason' && !newOptions[index].wrongReason) {
       newOptions[index].wrongReason = { en: '', es: '', hi: '' };
    }

    if (field === 'wrongReason') {
        newOptions[index][field][editingLang] = value;
    } else {
        newOptions[index][field][editingLang] = value;
    }

    setSelectedQuestion({ ...selectedQuestion, options: newOptions });
  };

  const updateOptionMeta = (index: number, field: 'emoji' | 'isCorrect', value: string | boolean) => {
    if (!selectedQuestion) return;
    const newOptions = [...selectedQuestion.options];
    // @ts-expect-error - field is 'emoji' | 'isCorrect', assign dynamically
    newOptions[index][field] = value;

    // If setting correct, uncheck others
    if (field === 'isCorrect' && value === true) {
      newOptions.forEach((opt, i) => {
        if (i !== index) opt.isCorrect = false;
      });
    }

    setSelectedQuestion({ ...selectedQuestion, options: newOptions });
  };

  if (isEditing && selectedQuestion) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">{selectedQuestion.id.startsWith('custom') ? t('admin.questionManager.newQuestion') : t('admin.questionManager.editQuestion')}</h2>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>{t('common.cancel')}</Button>
            <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">{t('admin.saveQuestion')}</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Metadata Column */}
          <div className="space-y-4 game-card h-fit">
            <h3 className="font-bold text-lg">{t('admin.questionManager.settingsTitle')}</h3>

            <div className="space-y-2">
              <Label>{t('admin.questionManager.skillCategoryLabel')}</Label>
              <Select
                value={selectedQuestion.skill}
                onValueChange={(v: string) => setSelectedQuestion({...selectedQuestion, skill: v})}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="emotion">Emotion</SelectItem>
                  <SelectItem value="logic">Logic</SelectItem>
                  <SelectItem value="empathy">Empathy</SelectItem>
                  <SelectItem value="problem-solving">Problem Solving</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('admin.questionManager.difficultyLabel')}</Label>
              <Select
                value={selectedQuestion.difficulty}
                onValueChange={(v: DifficultyLevel) => setSelectedQuestion({...selectedQuestion, difficulty: v})}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('admin.questionManager.ageGroupLabel')}</Label>
              <Select
                value={selectedQuestion.ageGroup || '5-8'}
                onValueChange={(v: string) => setSelectedQuestion({...selectedQuestion, ageGroup: v})}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="5-8">5-8 Years</SelectItem>
                  <SelectItem value="9-12">9-12 Years</SelectItem>
                  <SelectItem value="college">College+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Content Column */}
          <div className="md:col-span-2 space-y-6">
            <div className="game-card">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">{t('admin.questionManager.contentTitle')}</h3>
                <div className="flex gap-2">
                  {(['en', 'es', 'hi'] as SupportedLanguage[]).map(lang => (
                    <Button
                      key={lang}
                      variant={editingLang === lang ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setEditingLang(lang)}
                    >
                      {lang.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('admin.storyLabel')} ({editingLang.toUpperCase()})</Label>
                  <Textarea
                    value={selectedQuestion.story[editingLang]}
                    onChange={(e) => setSelectedQuestion({ ...selectedQuestion, story: { ...selectedQuestion.story, [editingLang]: e.target.value } })}
                    placeholder={t('admin.storyLabel')}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t('admin.optionLabel')} ({editingLang.toUpperCase()})</Label>
                  <Input
                    value={selectedQuestion.question[editingLang]}
                    onChange={(e) => setSelectedQuestion({ ...selectedQuestion, question: { ...selectedQuestion.question, [editingLang]: e.target.value } })}
                    placeholder={t('admin.optionLabel')}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-lg">{t('admin.questionManager.optionsTitle')}</h3>
              {selectedQuestion.options.map((option, index) => (
                <div key={index} className={`game-card p-4 ${option.isCorrect ? 'border-2 border-green-500' : ''}`}>
                  <div className="flex gap-4 items-start">
                    <div className="w-16 space-y-2">
                      <Input
                        value={option.emoji}
                        onChange={(e) => updateOptionMeta(index, 'emoji', e.target.value)}
                        className="text-2xl text-center h-12"
                      />
                      <div className="flex justify-center">
                        <input
                          type="radio"
                          name="correctOption"
                          checked={option.isCorrect}
                          onChange={() => updateOptionMeta(index, 'isCorrect', true)}
                          className="w-6 h-6 accent-green-600 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="flex-1 space-y-3">
                      <div className="space-y-1">
                        <Label className="text-xs">{t('admin.questionManager.answerTextLabel')} ({editingLang.toUpperCase()})</Label>
                        <Input
                          value={option.text[editingLang]}
                          onChange={(e) => updateOption(index, 'text', e.target.value)}
                          placeholder={t('admin.questionManager.answerPlaceholder')}
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">{t('admin.questionManager.feedbackLabel')} ({editingLang.toUpperCase()})</Label>
                        <Input
                          value={option.feedback[editingLang]}
                          onChange={(e) => updateOption(index, 'feedback', e.target.value)}
                          placeholder={t('admin.questionManager.feedbackPlaceholder')}
                        />
                      </div>

                      {!option.isCorrect && (
                        <div className="space-y-1">
                          <Label className="text-xs">{t('admin.questionManager.whyWrongLabel')} ({editingLang.toUpperCase()})</Label>
                          <Textarea
                            value={option.wrongReason?.[editingLang] || ''}
                            onChange={(e) => updateOption(index, 'wrongReason', e.target.value)}
                            placeholder={t('admin.questionManager.whyWrongPlaceholder')}
                            rows={2}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-primary">{t('admin.questionManager.titleMultiLang')}</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownloadTemplate}>
            {t('admin.questionManager.templateBtn')}
          </Button>
          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Button variant="outline">
              {t('admin.questionManager.importJsonBtn')}
            </Button>
          </div>
          <Button onClick={handleAddNew}>{t('admin.questionManager.addNewBtn')}</Button>
        </div>
      </div>

      {/* Filter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select value={filterGameMode} onValueChange={setFilterGameMode}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t('admin.questionManager.filterGameModePlaceholder')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('admin.questionManager.allGameModes')}</SelectItem>
            <SelectItem value="think-feel">🧠❤️ {t('admin.questionManager.gameMode.thinkFeel')}</SelectItem>
            <SelectItem value="logic-detectives">🕵️‍♂️🔍 {t('admin.questionManager.gameMode.logicDetectives')}</SelectItem>
            <SelectItem value="lego" disabled>
              🧱 {t('admin.questionManager.gameMode.legoComingSoon')}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t('admin.questionManager.filterDifficultyPlaceholder')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('admin.questionManager.allDifficulties')}</SelectItem>
            <SelectItem value="easy">{t('admin.questionManager.level.easy')}</SelectItem>
            <SelectItem value="medium">{t('admin.questionManager.level.medium')}</SelectItem>
            <SelectItem value="hard">{t('admin.questionManager.level.hard')}</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterSkill} onValueChange={setFilterSkill}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t('admin.questionManager.filterSkillPlaceholder')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('admin.questionManager.allSkills')}</SelectItem>
            <SelectItem value="emotion">{t('admin.questionManager.skill.emotion')}</SelectItem>
            <SelectItem value="logic">{t('admin.questionManager.skill.logic')}</SelectItem>
            <SelectItem value="empathy">{t('admin.questionManager.skill.empathy')}</SelectItem>
            <SelectItem value="problem-solving">{t('admin.questionManager.skill.problemSolving')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {t('admin.questionManager.noQuestionsFound')}
          </div>
        ) : (
          filteredQuestions.map((q) => (
            <div key={q.id} className="game-card p-4 flex justify-between items-center hover:shadow-md transition-shadow">
              <div className="flex gap-4 items-center">
                <div className={`w-2 h-12 rounded-full ${
                  q.difficulty === 'easy' ? 'bg-green-400' : 
                  q.difficulty === 'medium' ? 'bg-yellow-400' : 'bg-red-400'
                }`} />
                <div>
                  <p className="font-bold text-lg line-clamp-1">{q.story.en.substring(0, 50)}...</p>
                  <p className="text-sm text-muted-foreground line-clamp-1">{q.question.en}</p>
                  <div className="flex gap-2 mt-1">
                    <span className="text-xs bg-muted px-2 py-0.5 rounded">{q.skill}</span>
                    <span className="text-xs bg-muted px-2 py-0.5 rounded">{q.difficulty}</span>
                    <span className="text-xs bg-muted px-2 py-0.5 rounded">{q.options.length} options</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(q)}>✏️</Button>
                {q.id.startsWith('custom-') && (
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(q.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">🗑️</Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </div>
  );
};

export default MultiLangQuestionManager;
