/**
 * ConsequenceChoiceBuilder — add/edit/remove consequence choices.
 *
 * Each choice has:
 *  - action (LocalizedString)
 *  - helpfulness 1–5 (replaces isCorrect)
 *  - qualityRank 0–3 (pedagogy engine annotation)
 *  - consequence.immediate (LocalizedString)
 *  - characterReaction, situationChange
 *  - longTermHint (optional, LocalizedString)
 *  - thinkingPattern (string)
 *  - emoji (optional)
 *
 * MODULE_BIBLE: never isCorrect, always qualityRank + helpfulness.
 * Max choices determined by age band (passed as prop).
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { LocalizedStringField } from './LocalizedStringField';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { EmotionType, SituationChange } from '@pequemente/shared/types/consequence';
import { MAX_CHOICES_BY_AGE, type AgeBand } from '@pequemente/shared/schemas/eqUploadSchema';

export interface ChoiceDraft {
  id: string;
  action: Partial<LocalizedString>;
  consequence: {
    immediate: Partial<LocalizedString>;
    characterReaction: EmotionType | '';
    situationChange: SituationChange | '';
    longTermHint?: Partial<LocalizedString>;
  };
  thinkingPattern: string;
  helpfulness: 1 | 2 | 3 | 4 | 5 | null;
  qualityRank: 0 | 1 | 2 | 3 | null;
  emoji: string;
}

const EMOTION_OPTIONS: EmotionType[] = [
  'happy', 'sad', 'angry', 'surprised', 'calm', 'frustrated',
  'relieved', 'worried', 'proud', 'confused', 'conflicted',
  'nervous', 'guilty', 'anxious', 'determined', 'regretful',
];

const SITUATION_OPTIONS: { value: SituationChange; label: string; emoji: string }[] = [
  { value: 'improves', label: 'Situation improves', emoji: '↗️' },
  { value: 'stays-same', label: 'Stays the same', emoji: '➡️' },
  { value: 'worsens', label: 'Situation worsens', emoji: '↘️' },
];

const QUALITY_RANK_META: { value: 0 | 1 | 2 | 3; label: string; description: string; color: string }[] = [
  { value: 3, label: '3 — Constructive', description: 'Models the skill well. Best choice for learning.', color: 'bg-emerald-100 text-emerald-800' },
  { value: 2, label: '2 — Partial', description: 'Shows some good thinking but misses something.', color: 'bg-blue-100 text-blue-800' },
  { value: 1, label: '1 — Reactive', description: 'Understandable but not helpful. Natural mistake.', color: 'bg-amber-100 text-amber-800' },
  { value: 0, label: '0 — Avoidance', description: 'No action / shut down. Shows emotional dysreg.', color: 'bg-red-100 text-red-800' },
];

const HELPFULNESS_META: { value: 1 | 2 | 3 | 4 | 5; label: string; emoji: string }[] = [
  { value: 5, label: 'Very helpful', emoji: '🌟' },
  { value: 4, label: 'Helpful', emoji: '✅' },
  { value: 3, label: 'Neutral', emoji: '➡️' },
  { value: 2, label: 'Less helpful', emoji: '⚠️' },
  { value: 1, label: 'Unhelpful', emoji: '❌' },
];

function createEmptyChoice(index: number): ChoiceDraft {
  return {
    id: String.fromCharCode(97 + index), // 'a', 'b', 'c' …
    action: {},
    consequence: {
      immediate: {},
      characterReaction: '',
      situationChange: '',
    },
    thinkingPattern: '',
    helpfulness: null,
    qualityRank: null,
    emoji: '',
  };
}

interface ConsequenceChoiceBuilderProps {
  ageBand: AgeBand | '';
  choices: ChoiceDraft[];
  onChange: (choices: ChoiceDraft[]) => void;
  disabled?: boolean;
}

export function ConsequenceChoiceBuilder({
  ageBand,
  choices,
  onChange,
  disabled = false,
}: ConsequenceChoiceBuilderProps) {
  const [openCards, setOpenCards] = useState<Set<number>>(new Set([0]));
  const maxChoices = ageBand ? MAX_CHOICES_BY_AGE[ageBand] : 5;

  const addChoice = () => {
    if (choices.length >= maxChoices) return;
    const updated = [...choices, createEmptyChoice(choices.length)];
    onChange(updated);
    setOpenCards(prev => new Set([...prev, updated.length - 1]));
  };

  const removeChoice = (idx: number) => {
    if (choices.length <= 2) return; // min 2 choices
    const updated = choices.filter((_, i) => i !== idx);
    onChange(updated);
  };

  const updateChoice = (idx: number, patch: Partial<ChoiceDraft>) => {
    onChange(choices.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  };

  const toggleCard = (idx: number) => {
    setOpenCards(prev => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Label className="text-sm font-semibold">
          Choices ({choices.length}/{maxChoices}) <span className="text-destructive">*</span>
        </Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addChoice}
          disabled={disabled || choices.length >= maxChoices}
          className="gap-1 w-full sm:w-auto"
        >
          <Plus className="w-3 h-3" /> Add Choice
        </Button>
      </div>

      {choices.length < 2 && (
        <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded p-2">
          ⚠️ Minimum 2 choices required for consequence learning.
        </p>
      )}

      {choices.map((choice, idx) => {
        const isOpen = openCards.has(idx);
        const isComplete =
          choice.action.en &&
          choice.consequence.immediate.en &&
          choice.consequence.characterReaction &&
          choice.consequence.situationChange &&
          choice.thinkingPattern &&
          choice.helpfulness !== null &&
          choice.qualityRank !== null;

        return (
          <Collapsible key={idx} open={isOpen} onOpenChange={() => toggleCard(idx)}>
            <div className={`border rounded-xl overflow-hidden ${isComplete ? 'border-emerald-300' : 'border-border'}`}>
              {/* Card header */}
              <CollapsibleTrigger asChild>
                <div className="flex items-center justify-between p-3 cursor-pointer bg-muted/30 hover:bg-muted/50">
                  <div className="flex items-center gap-2">
                    <span className="font-bold uppercase w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                      {choice.id || String.fromCharCode(97 + idx)}
                    </span>
                    <span className="text-sm font-medium truncate max-w-[200px]">
                      {choice.action.en || 'Choice ' + (idx + 1)}
                    </span>
                    {isComplete && <Badge variant="default" className="text-xs">✓ Complete</Badge>}
                  </div>
                  <div className="flex items-center gap-2">
                    {choices.length > 2 && (
                      <Button
                        type="button" variant="ghost" size="sm"
                        onClick={(e) => { e.stopPropagation(); removeChoice(idx); }}
                        disabled={disabled}
                        className="text-destructive hover:text-destructive h-7 w-7 p-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <div className="p-4 space-y-4 border-t">
                  {/* Action */}
                  <LocalizedStringField
                    label="Action (what the child does)"
                    value={choice.action}
                    onChange={(v) => updateChoice(idx, { action: v })}
                    rows={2}
                    disabled={disabled}
                    required
                    hint="Verb-first language: 'Takes a deep breath and says…'"
                  />

                  {/* Immediate consequence */}
                  <LocalizedStringField
                    label="Immediate Consequence"
                    value={choice.consequence.immediate}
                    onChange={(v) => updateChoice(idx, { consequence: { ...choice.consequence, immediate: v } })}
                    rows={2}
                    disabled={disabled}
                    required
                    hint="What happens as a direct result of this choice."
                  />

                  {/* Character reaction + situation */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <Label className="text-xs font-medium mb-1 block">Character Reaction *</Label>
                      <Select
                        value={choice.consequence.characterReaction}
                        onValueChange={(v) => updateChoice(idx, {
                          consequence: { ...choice.consequence, characterReaction: v as EmotionType }
                        })}
                        disabled={disabled}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="How does character feel?" />
                        </SelectTrigger>
                        <SelectContent>
                          {EMOTION_OPTIONS.map(e => (
                            <SelectItem key={e} value={e}>{e}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-medium mb-1 block">Situation Change *</Label>
                      <Select
                        value={choice.consequence.situationChange}
                        onValueChange={(v) => updateChoice(idx, {
                          consequence: { ...choice.consequence, situationChange: v as SituationChange }
                        })}
                        disabled={disabled}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="Does situation improve?" />
                        </SelectTrigger>
                        <SelectContent>
                          {SITUATION_OPTIONS.map(s => (
                            <SelectItem key={s.value} value={s.value}>
                              {s.emoji} {s.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Thinking pattern */}
                  <div>
                    <Label className="text-xs font-medium mb-1 block">
                      Thinking Pattern <span className="text-destructive">*</span>
                      <span className="text-muted-foreground ml-1">(internal — never shown to child)</span>
                    </Label>
                    <Input
                      value={choice.thinkingPattern}
                      onChange={(e) => updateChoice(idx, { thinkingPattern: e.target.value })}
                      placeholder="e.g. Self-regulation + Communication"
                      disabled={disabled}
                    />
                  </div>

                  {/* Helpfulness */}
                  <div>
                    <Label className="text-xs font-medium mb-2 block">
                      Helpfulness (1–5) <span className="text-destructive">*</span>
                      <span className="text-muted-foreground ml-1">— shown to child as consequence tone</span>
                    </Label>
                    <RadioGroup
                      value={choice.helpfulness?.toString() ?? ''}
                      onValueChange={(v) => updateChoice(idx, { helpfulness: parseInt(v) as 1 | 2 | 3 | 4 | 5 })}
                      className="flex gap-2 flex-wrap"
                      disabled={disabled}
                    >
                      {HELPFULNESS_META.map(h => (
                        <Label
                          key={h.value}
                          htmlFor={`h-${idx}-${h.value}`}
                          className={`flex flex-col items-center gap-0.5 p-2 border rounded-lg cursor-pointer min-w-[64px]
                            ${choice.helpfulness === h.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                        >
                          <RadioGroupItem id={`h-${idx}-${h.value}`} value={h.value.toString()} className="sr-only" />
                          <span className="text-lg">{h.emoji}</span>
                          <span className="text-xs font-bold">{h.value}</span>
                          <span className="text-[10px] text-muted-foreground text-center leading-tight">{h.label}</span>
                        </Label>
                      ))}
                    </RadioGroup>
                  </div>

                  {/* qualityRank — REPLACES isCorrect */}
                  <div>
                    <Label className="text-xs font-medium mb-2 block">
                      Quality Rank (0–3) <span className="text-destructive">*</span>
                      <span className="text-muted-foreground ml-1">— pedagogy engine only, NEVER shown to child</span>
                    </Label>
                    <div className="bg-amber-50 border border-amber-200 rounded p-2 mb-2 text-xs text-amber-700">
                      ⚠️ <strong>Never use isCorrect.</strong> qualityRank is the system's measure of pedagogical value. Child only sees consequences.
                    </div>
                    <RadioGroup
                      value={choice.qualityRank?.toString() ?? ''}
                      onValueChange={(v) => updateChoice(idx, { qualityRank: parseInt(v) as 0 | 1 | 2 | 3 })}
                      className="flex flex-col gap-2"
                      disabled={disabled}
                    >
                      {QUALITY_RANK_META.map(qr => (
                        <Label
                          key={qr.value}
                          htmlFor={`qr-${idx}-${qr.value}`}
                          className={`flex items-start gap-3 p-2.5 border rounded-lg cursor-pointer
                            ${choice.qualityRank === qr.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                        >
                          <RadioGroupItem id={`qr-${idx}-${qr.value}`} value={qr.value.toString()} className="mt-0.5" />
                          <div>
                            <span className={`inline-block px-1.5 py-0.5 rounded text-xs font-bold ${qr.color}`}>{qr.label}</span>
                            <p className="text-xs text-muted-foreground mt-0.5">{qr.description}</p>
                          </div>
                        </Label>
                      ))}
                    </RadioGroup>
                  </div>

                  {/* Long-term hint (optional) */}
                  <Collapsible>
                    <CollapsibleTrigger asChild>
                      <Button type="button" variant="ghost" size="sm" className="gap-1 text-xs">
                        <ChevronDown className="w-3 h-3" /> Long-term Hint (optional)
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-2">
                      <LocalizedStringField
                        label="Long-term Implication Hint"
                        value={choice.consequence.longTermHint ?? {}}
                        onChange={(v) => updateChoice(idx, {
                          consequence: { ...choice.consequence, longTermHint: v }
                        })}
                        rows={1}
                        disabled={disabled}
                        hint="Short phrase shown after consequence, e.g. 'The problem got bigger'"
                      />
                    </CollapsibleContent>
                  </Collapsible>

                  {/* Emoji picker (simple) */}
                  <div className="flex items-center gap-2">
                    <Label className="text-xs w-16 shrink-0">Emoji</Label>
                    <Input
                      value={choice.emoji}
                      onChange={(e) => updateChoice(idx, { emoji: e.target.value })}
                      placeholder="🗣️"
                      className="w-20 text-center"
                      disabled={disabled}
                      maxLength={2}
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        );
      })}
    </div>
  );
}

