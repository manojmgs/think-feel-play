/**
 * MissionAuthorModal — Parent Mission Authoring UI
 *
 * Allows parents to create a Mission for their child.
 * The Mission spec is validated client-side then saved to IndexedDB / Firestore.
 *
 * Design constraints (MODULE_BIBLE):
 *   - Age-band + Bloom gating enforced before save
 *   - Working-memory maxChoices auto-set by age band
 *   - tUI / tField for all user-facing strings
 *   - No isCorrect, no scores, no leaderboards in this UI
 *
 * @see doc/DATA_ARCHITECTURE_AND_MISSION_ENGINE_GUIDE.md §Part 3
 */

import { useState, useId } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Wand2 } from 'lucide-react';
import { MissionValidator } from '@pequemente/pedagogy';
import type { MissionSpec, BloomLevel, MissionSource } from '@pequemente/pedagogy';
import { BLOOM_GATING_BY_AGE, WM_LOAD_BY_AGE } from '@pequemente/pedagogy';

// ── Static option lists ────────────────────────────────────────────────────────

const AGE_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;

const EQ_SUB_SKILLS = [
  { id: 'EQ_EMOTION_AWARENESS', label: 'Emotion Awareness' },
  { id: 'EQ_EMPATHY', label: 'Empathy' },
  { id: 'EQ_SELF_REGULATION', label: 'Self-Regulation' },
  { id: 'EQ_SOCIAL_SKILLS', label: 'Social Skills' },
  { id: 'EQ_CONFLICT_RESOLUTION', label: 'Conflict Resolution' },
  { id: 'EQ_MOTIVATION', label: 'Motivation' },
  { id: 'EQ_IDENTITY', label: 'Identity' },
  { id: 'EQ_BOUNDARIES', label: 'Boundaries' },
  { id: 'EQ_BODY_AWARENESS', label: 'Body Awareness' },
  { id: 'EQ_RESILIENCE', label: 'Resilience' },
] as const;

const LOGIC_SUB_SKILLS = [
  { id: 'LOGIC_SORTING', label: 'Sorting' },
  { id: 'LOGIC_SEQUENCING', label: 'Sequencing' },
  { id: 'LOGIC_CONDITIONAL', label: 'Conditional Thinking' },
  { id: 'LOGIC_INDUCTIVE', label: 'Inductive Reasoning' },
  { id: 'LOGIC_HYPOTHESIS', label: 'Hypothesis Testing' },
  { id: 'LOGIC_SYSTEMS', label: 'Systems Thinking' },
  { id: 'LOGIC_ARGUMENTATION', label: 'Argumentation' },
] as const;

const THEMES = [
  'jungle-adventure', 'space-explorer', 'kitchen-helper', 'school-day',
  'sports-team', 'birthday-party', 'market-trip', 'bedtime-story',
  'playground', 'family-dinner', 'art-class', 'nature-walk',
];

const PILLARS = [
  { id: 'EQ', label: 'Emotions & Empathy (Think-Feel)' },
  { id: 'LOGIC', label: 'Logic & Reasoning (Logic Detectives)' },
];

// ── Helper ────────────────────────────────────────────────────────────────────

function buildMissionSpec(form: MissionFormState, createdBy: string): MissionSpec {
  const ageBand = form.ageBand;
  const allowedBlooms = BLOOM_GATING_BY_AGE[ageBand] ?? ['REMEMBER'];
  const selectedBlooms = form.bloomLevels.filter((b) => (allowedBlooms as readonly string[]).includes(b)) as BloomLevel[];
  const maxChoices = WM_LOAD_BY_AGE[ageBand] ?? 4;
  const subSkillIds = form.subSkillIds;

  return {
    id: `parent_${createdBy}_${Date.now()}`,
    moduleId: form.pillar === 'EQ' ? 'think-feel' : 'logic-detectives',
    story: {
      title: form.storyTitle,
      narrative: form.narrative,
      characterName: form.characterName || undefined,
      theme: form.theme,
    },
    constraints: {
      ageBand,
      requiredBloomLevels: selectedBlooms.length > 0 ? selectedBlooms : [allowedBlooms[0]],
      maxChoices,
      minDistinctBloomPerSet: Math.min(2, selectedBlooms.length),
      minDistinctCompetenciesPerSet: 2,
    },
    skillMapping: {
      pillar: form.pillar,
      subSkillIds,
      cognitiveObjective: form.objective || `Practice ${subSkillIds.join(', ')} in a ${form.theme} context`,
    },
    difficulty: {
      level: form.difficulty,
      progressionCurve: 'ascending',
      isClimaxSet: false,
    },
    source: 'parent' satisfies MissionSource,
    createdBy,
    createdAt: Date.now(),
    targetSetIndex: 0,
  };
}

// ── Form State ────────────────────────────────────────────────────────────────

interface MissionFormState {
  pillar: string;
  ageBand: string;
  storyTitle: string;
  narrative: string;
  characterName: string;
  theme: string;
  subSkillIds: string[];
  bloomLevels: BloomLevel[];
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  objective: string;
}

const DEFAULT_FORM: MissionFormState = {
  pillar: 'EQ',
  ageBand: '5-7',
  storyTitle: '',
  narrative: '',
  characterName: '',
  theme: 'playground',
  subSkillIds: [],
  bloomLevels: ['REMEMBER', 'UNDERSTAND'],
  difficulty: 'easy',
  objective: '',
};

// ── Component ─────────────────────────────────────────────────────────────────

interface MissionAuthorModalProps {
  open: boolean;
  onClose: () => void;
  /** Parent profile id (required for mission authorship tracking) */
  parentId: string;
  /** Called when a valid MissionSpec is saved */
  onMissionSaved: (mission: MissionSpec) => void;
}

const validator = new MissionValidator();

export function MissionAuthorModal({ open, onClose, parentId, onMissionSaved }: MissionAuthorModalProps) {
  const formId = useId();
  const [form, setForm] = useState<MissionFormState>(DEFAULT_FORM);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  const subSkillOptions = form.pillar === 'EQ' ? EQ_SUB_SKILLS : LOGIC_SUB_SKILLS;
  const allowedBlooms: readonly BloomLevel[] = BLOOM_GATING_BY_AGE[form.ageBand] ?? ['REMEMBER'];

  function set<K extends keyof MissionFormState>(key: K, val: MissionFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors([]);
    setSaved(false);
  }

  function toggleSubSkill(id: string) {
    set(
      'subSkillIds',
      form.subSkillIds.includes(id)
        ? form.subSkillIds.filter((s) => s !== id)
        : [...form.subSkillIds, id],
    );
  }

  function toggleBloom(level: BloomLevel) {
    if (!(allowedBlooms as string[]).includes(level)) return; // age-gated
    set(
      'bloomLevels',
      form.bloomLevels.includes(level)
        ? form.bloomLevels.filter((b) => b !== level)
        : [...form.bloomLevels, level],
    );
  }

  function handleSave() {
    if (!form.storyTitle.trim()) {
      setErrors(['Give your story a title.']);
      return;
    }
    if (form.subSkillIds.length === 0) {
      setErrors(['Choose at least one skill to practice.']);
      return;
    }

    const mission = buildMissionSpec(form, parentId);
    const result = validator.validate(mission);

    if (!result.valid) {
      setErrors(result.errors.map((e) => e.message));
      return;
    }

    onMissionSaved(mission);
    setSaved(true);

    // Auto-close after brief confirmation
    setTimeout(() => {
      setForm(DEFAULT_FORM);
      setSaved(false);
      onClose();
    }, 1800);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-purple-700">
            <Wand2 className="w-5 h-5" />
            Create a Learning Story
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Design a custom learning adventure for your child. We'll make sure it's perfectly
            matched to their age and skills.
          </p>
        </DialogHeader>

        <form id={formId} className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>

          {/* Pillar */}
          <div className="space-y-1">
            <Label>What to practice</Label>
            <Select value={form.pillar} onValueChange={(v) => set('pillar', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PILLARS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Child's age band */}
          <div className="space-y-1">
            <Label>Child's age group</Label>
            <div className="flex flex-wrap gap-2">
              {AGE_BANDS.map((band) => (
                <button
                  key={band}
                  type="button"
                  onClick={() => set('ageBand', band)}
                  className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
                    form.ageBand === band
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                  }`}
                >
                  {band} yrs
                </button>
              ))}
            </div>
          </div>

          {/* Story title */}
          <div className="space-y-1">
            <Label htmlFor={`${formId}-title`}>Story title</Label>
            <Input
              id={`${formId}-title`}
              placeholder="e.g. Mia's playground adventure"
              value={form.storyTitle}
              onChange={(e) => set('storyTitle', e.target.value)}
              maxLength={80}
            />
          </div>

          {/* Theme */}
          <div className="space-y-1">
            <Label>Story theme</Label>
            <Select value={form.theme} onValueChange={(v) => set('theme', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {THEMES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Character name */}
          <div className="space-y-1">
            <Label htmlFor={`${formId}-char`}>Main character's name <span className="text-muted-foreground">(optional)</span></Label>
            <Input
              id={`${formId}-char`}
              placeholder="e.g. Mia, Arjun, Leo…"
              value={form.characterName}
              onChange={(e) => set('characterName', e.target.value)}
              maxLength={40}
            />
          </div>

          {/* Sub-skills */}
          <div className="space-y-1">
            <Label>Skills to practise <span className="text-xs text-muted-foreground">(pick 1–3)</span></Label>
            <div className="flex flex-wrap gap-2">
              {subSkillOptions.map((s) => (
                <Badge
                  key={s.id}
                  variant={form.subSkillIds.includes(s.id) ? 'default' : 'outline'}
                  className="cursor-pointer select-none"
                  onClick={() => toggleSubSkill(s.id)}
                >
                  {s.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Bloom levels (locked to age-eligible subset) */}
          <div className="space-y-1">
            <Label>Thinking levels <span className="text-xs text-muted-foreground">(unlocked by age)</span></Label>
            <div className="flex flex-wrap gap-2">
              {(['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'] as BloomLevel[]).map((level) => {
                const eligible = (allowedBlooms as string[]).includes(level);
                const selected = form.bloomLevels.includes(level);
                return (
                  <Badge
                    key={level}
                    variant={selected ? 'default' : 'outline'}
                    className={`capitalize select-none ${
                      eligible ? 'cursor-pointer' : 'opacity-30 cursor-not-allowed'
                    }`}
                    onClick={() => eligible && toggleBloom(level)}
                    title={eligible ? undefined : `Unlocked at older age bands`}
                  >
                    {level.toLowerCase()}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-1">
            <Label>Difficulty</Label>
            <Select value={form.difficulty} onValueChange={(v) => set('difficulty', v as MissionFormState['difficulty'])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy — warm-up</SelectItem>
                <SelectItem value="medium">Medium — developing skill</SelectItem>
                <SelectItem value="hard">Hard — confident practitioner</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Cognitive objective */}
          <div className="space-y-1">
            <Label htmlFor={`${formId}-obj`}>What will my child learn? <span className="text-muted-foreground">(optional)</span></Label>
            <Input
              id={`${formId}-obj`}
              placeholder="e.g. Recognise how friends feel during play"
              value={form.objective}
              onChange={(e) => set('objective', e.target.value)}
              maxLength={120}
            />
          </div>

          {/* Validation errors */}
          {errors.length > 0 && (
            <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <ul className="list-disc list-inside space-y-1">
                {errors.map((e) => <li key={e}>{e}</li>)}
              </ul>
            </div>
          )}

          {/* Saved confirmation */}
          {saved && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-md p-3">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              Story saved! Your child will see it in their next session.
            </div>
          )}
        </form>

        <DialogFooter className="pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button form={formId} type="submit" className="bg-purple-600 hover:bg-purple-700">
            <Wand2 className="w-4 h-4 mr-2" />
            Save Story
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

