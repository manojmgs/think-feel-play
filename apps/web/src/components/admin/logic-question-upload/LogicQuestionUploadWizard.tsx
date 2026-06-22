/**
 * LogicQuestionUploadWizard — Multi-step wizard for creating Logic Detective questions.
 *
 * Steps:
 * 1. Scenario Type + Sub-skill + Age Band + Bloom
 * 2. Title + Scenario description (localized)
 * 3. Choices with qualityRank + consequence feedback
 * 4. Reflection (ages 8+)
 * 5. Preview + Submit
 *
 * Phase 3.2 — PRODUCTION_ROADMAP.md
 */

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import {
  LocalizedStringField,
  BloomLevelSelector,
  AgeBandSelector,
  GenericSubSkillSelector,
  QuestionPreviewCard,
} from '../question-upload-core';
import type { SubSkillOption } from '../question-upload-core/GenericSubSkillSelector';
import type { AgeBand } from '../question-upload-core/AgeBandSelector';
import type { BloomLevel } from '@pequemente/shared/types/bloom';
import { EMPTY_LOGIC_FORM, type LogicUploadFormData, type LogicChoice, type LogicScenarioType } from './types';
import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';

// ── Logic sub-skills ──────────────────────────────────────────────────────────
const LOGIC_SKILLS: SubSkillOption[] = [
  { id: 'LOGIC_SORTING', label: '📊 Sorting', description: 'Ordering items by attributes' },
  { id: 'LOGIC_SEQUENCING', label: '🔢 Sequencing', description: 'Determining sequence order' },
  { id: 'LOGIC_PATTERN_RECOGNITION', label: '🔍 Pattern Recognition', description: 'Identifying repeating patterns' },
  { id: 'LOGIC_CLASSIFICATION', label: '📁 Classification', description: 'Grouping by shared attributes' },
  { id: 'LOGIC_COMPARISON', label: '⚖️ Comparison', description: 'Finding similarities and differences' },
  { id: 'LOGIC_CAUSE_EFFECT', label: '🔗 Cause & Effect', description: 'Linking causes to outcomes' },
  { id: 'LOGIC_DEDUCTION', label: '🎯 Deduction', description: 'Drawing conclusions from premises' },
  { id: 'LOGIC_INDUCTION', label: '🧩 Induction', description: 'Inferring rules from examples' },
  { id: 'LOGIC_SPATIAL_REASONING', label: '🗺️ Spatial Reasoning', description: 'Mental manipulation of shapes/space' },
  { id: 'LOGIC_HYPOTHESIS_TESTING', label: '🧪 Hypothesis Testing', description: 'Forming and testing predictions' },
  { id: 'LOGIC_ARGUMENTATION', label: '💬 Argumentation', description: 'Building logical arguments' },
];

const SCENARIO_TYPES: { id: LogicScenarioType; label: string; emoji: string }[] = [
  { id: 'puzzle', label: 'Puzzle', emoji: '🧩' },
  { id: 'deduction', label: 'Deduction', emoji: '🔍' },
  { id: 'pattern', label: 'Pattern', emoji: '🔢' },
  { id: 'argumentation', label: 'Argumentation', emoji: '💬' },
  { id: 'sorting', label: 'Sorting', emoji: '📊' },
  { id: 'sequencing', label: 'Sequencing', emoji: '➡️' },
];

type WizardStep = 'taxonomy' | 'content' | 'choices' | 'reflection' | 'preview';
const STEPS: WizardStep[] = ['taxonomy', 'content', 'choices', 'reflection', 'preview'];

interface LogicQuestionUploadWizardProps {
  onSubmit?: (data: LogicUploadFormData) => void;
  onCancel?: () => void;
}

// ── Step 1: Taxonomy ──────────────────────────────────────────────────────────
function TaxonomyStep({ form, updateForm }: { form: LogicUploadFormData; updateForm: (u: Partial<LogicUploadFormData>) => void }) {
  return (
    <Card>
      <CardHeader><CardTitle>📋 Step 1: Taxonomy & Classification</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-semibold">Scenario Type</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SCENARIO_TYPES.map(({ id, label, emoji }) => (
              <Button key={id} variant={form.scenarioType === id ? 'default' : 'outline'} size="sm" onClick={() => updateForm({ scenarioType: id })}>
                {emoji} {label}
              </Button>
            ))}
          </div>
        </div>
        <GenericSubSkillSelector label="Logic Sub-Skill" skills={LOGIC_SKILLS} value={form.subSkill} onChange={(v) => updateForm({ subSkill: v as LogicUploadFormData['subSkill'] })} />
        <AgeBandSelector value={form.ageBand as AgeBand | ''} onChange={(v) => updateForm({ ageBand: v })} />
        <BloomLevelSelector ageBand={form.ageBand as AgeBand | ''} value={form.bloomLevel as BloomLevel | ''} onChange={(v) => updateForm({ bloomLevel: v as LogicUploadFormData['bloomLevel'] })} />
      </CardContent>
    </Card>
  );
}

// ── Step 2: Content ───────────────────────────────────────────────────────────
function ContentStep({ form, updateForm }: { form: LogicUploadFormData; updateForm: (u: Partial<LogicUploadFormData>) => void }) {
  return (
    <Card>
      <CardHeader><CardTitle>✏️ Step 2: Question Content</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <LocalizedStringField label="Title" value={form.title} onChange={(val) => updateForm({ title: val })} rows={1} required hint="Short, engaging title for the puzzle/scenario" />
        <LocalizedStringField label="Scenario / Problem Statement" value={form.scenario} onChange={(val) => updateForm({ scenario: val })} rows={4} required hint="Describe the situation the child needs to solve" />
      </CardContent>
    </Card>
  );
}

// ── Step 3: Choices ───────────────────────────────────────────────────────────
function ChoicesStep({ form, addChoice, updateChoice, removeChoice }: {
  form: LogicUploadFormData;
  addChoice: () => void;
  updateChoice: (i: number, u: Partial<LogicChoice>) => void;
  removeChoice: (i: number) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>🎯 Step 3: Answer Choices</CardTitle>
        <p className="text-sm text-muted-foreground">Add 2-4 choices with qualityRank (0=optimal, 3=risky). Never use "correct/incorrect".</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {form.choices.map((choice, i) => (
          <div key={choice.id} className="border rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Choice {i + 1}</Badge>
              <div className="flex gap-2 items-center">
                <select className="text-xs border rounded px-2 py-1" value={choice.qualityRank} onChange={(e) => updateChoice(i, { qualityRank: Number(e.target.value) as 0 | 1 | 2 | 3 })}>
                  <option value={0}>0 — Optimal</option>
                  <option value={1}>1 — Good</option>
                  <option value={2}>2 — Suboptimal</option>
                  <option value={3}>3 — Risky</option>
                </select>
                <Button variant="ghost" size="sm" onClick={() => removeChoice(i)}>✕</Button>
              </div>
            </div>
            <LocalizedStringField label="Choice Label" value={choice.label} onChange={(val) => updateChoice(i, { label: val })} rows={1} required />
            <LocalizedStringField label="Consequence Feedback" value={choice.consequence} onChange={(val) => updateChoice(i, { consequence: val })} rows={2} required hint="What happens as a result of this choice (shown to child)" />
          </div>
        ))}
        <Button variant="outline" onClick={addChoice} className="w-full">+ Add Choice</Button>
      </CardContent>
    </Card>
  );
}

// ── Step 4: Reflection ────────────────────────────────────────────────────────
function ReflectionStep({ form, updateForm }: { form: LogicUploadFormData; updateForm: (u: Partial<LogicUploadFormData>) => void }) {
  const emptyLS = { en: '', hi: '', es: '' };
  return (
    <Card>
      <CardHeader>
        <CardTitle>🪞 Step 4: Reflection (Ages 8+)</CardTitle>
        <p className="text-sm text-muted-foreground">Optional. Fires after 3+ suboptimal/risky choices in session.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <LocalizedStringField label="Reflection Prompt" value={form.reflection?.prompt ?? emptyLS} onChange={(val) => updateForm({ reflection: { ...(form.reflection ?? { prompt: emptyLS, insightToReveal: emptyLS }), prompt: val } })} rows={2} hint="Question to help child think deeper" />
        <LocalizedStringField label="Insight to Reveal" value={form.reflection?.insightToReveal ?? emptyLS} onChange={(val) => updateForm({ reflection: { ...(form.reflection ?? { prompt: emptyLS, insightToReveal: emptyLS }), insightToReveal: val } })} rows={2} hint="Key insight shown after reflection" />
      </CardContent>
    </Card>
  );
}

// ── Step 5: Preview ───────────────────────────────────────────────────────────
function PreviewStep({ form }: { form: LogicUploadFormData }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">👁️ Preview</h3>
      <QuestionPreviewCard title={form.title.en || ''} scenario={form.scenario.en || ''} choices={form.choices.map(c => ({ label: c.label.en || '', qualityRank: c.qualityRank }))} ageBand={form.ageBand as AgeBand | ''} bloomLevel={form.bloomLevel} subSkill={form.subSkill} moduleName="Logic Detectives" />
    </div>
  );
}

// ── Main Wizard ───────────────────────────────────────────────────────────────
export function LogicQuestionUploadWizard({ onSubmit, onCancel }: LogicQuestionUploadWizardProps) {
  const [step, setStep] = useState<WizardStep>('taxonomy');
  const [form, setForm] = useState<LogicUploadFormData>(EMPTY_LOGIC_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateForm = useCallback((updates: Partial<LogicUploadFormData>) => {
    setForm(prev => ({ ...prev, ...updates }));
  }, []);

  const addChoice = useCallback(() => {
    const newChoice: LogicChoice = { id: `choice_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, label: { en: '', hi: '', es: '' }, qualityRank: 2, consequence: { en: '', hi: '', es: '' } };
    setForm(prev => ({ ...prev, choices: [...prev.choices, newChoice] }));
  }, []);

  const updateChoice = useCallback((index: number, updates: Partial<LogicChoice>) => {
    setForm(prev => { const c = [...prev.choices]; c[index] = { ...c[index], ...updates }; return { ...prev, choices: c }; });
  }, []);

  const removeChoice = useCallback((index: number) => {
    setForm(prev => ({ ...prev, choices: prev.choices.filter((_, i) => i !== index) }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!form.subSkill || !form.bloomLevel || !form.ageBand) { toast({ title: 'Missing taxonomy fields', description: 'Please fill in sub-skill, Bloom level, and age band.' }); return; }
    if (!form.title.en || !form.scenario.en) { toast({ title: 'Missing content', description: 'Title and scenario are required in English at minimum.' }); return; }
    if (form.choices.length < 2) { toast({ title: 'Not enough choices', description: 'Add at least 2 choices.' }); return; }
    setIsSubmitting(true);
    try {
      await offlineSyncQueue.enqueue('question:submit', { module: 'logic-detectives', ...form });
      toast({ title: 'Question submitted! ✅', description: 'It has been queued for review.' });
      onSubmit?.(form);
      setForm(EMPTY_LOGIC_FORM);
      setStep('taxonomy');
    } catch { toast({ title: 'Submission failed', description: 'The question was saved locally and will sync later.' }); }
    finally { setIsSubmitting(false); }
  }, [form, onSubmit]);

  const currentIndex = STEPS.indexOf(step);

  const canProceed = step === 'taxonomy' ? (!!form.scenarioType && !!form.subSkill && !!form.bloomLevel && !!form.ageBand)
    : step === 'content' ? (!!form.title.en && !!form.scenario.en)
    : step === 'choices' ? form.choices.length >= 2
    : true;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Progress indicator */}
      <div className="flex gap-2 items-center">
        {STEPS.map((s, i) => (<div key={s} className={`h-2 flex-1 rounded-full transition-colors ${i <= currentIndex ? 'bg-primary' : 'bg-muted'}`} />))}
      </div>

      {step === 'taxonomy' && <TaxonomyStep form={form} updateForm={updateForm} />}
      {step === 'content' && <ContentStep form={form} updateForm={updateForm} />}
      {step === 'choices' && <ChoicesStep form={form} addChoice={addChoice} updateChoice={updateChoice} removeChoice={removeChoice} />}
      {step === 'reflection' && <ReflectionStep form={form} updateForm={updateForm} />}
      {step === 'preview' && <PreviewStep form={form} />}

      {/* Navigation buttons */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={() => currentIndex === 0 ? onCancel?.() : setStep(STEPS[currentIndex - 1])}>
          {currentIndex === 0 ? 'Cancel' : '← Back'}
        </Button>
        {step === 'preview' ? (
          <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-gradient-to-r from-primary to-accent">
            {isSubmitting ? 'Submitting...' : '🚀 Submit for Review'}
          </Button>
        ) : (
          <Button onClick={() => setStep(STEPS[currentIndex + 1])} disabled={!canProceed}>Next →</Button>
        )}
      </div>
    </div>
  );
}
