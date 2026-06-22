/**
 * EQAdminApprovalQueue — Admin-only table of draft EQ questions pending approval.
 *
 * Features:
 *  - Lists questions with status = 'draft', is_approved = false
 *  - Approve / Reject with reason
 *  - Preview before approving
 *  - Bulk approve
 *  - NEVER touches child progress tables
 */

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Eye, CheckCircle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { EQQuestionPreview } from './EQQuestionPreview';
import type { WizardState } from './EQQuestionUploadWizard';
import type { AgeBand } from '@pequemente/shared/schemas/eqUploadSchema';

interface PendingQuestion {
  id: string;
  creator_type: 'teacher' | 'parent' | 'admin';
  age_group: string;
  difficulty: string;
  skill_focus: string;
  question_data: Record<string, unknown>;
  created_at: string;
}

async function fetchPending(token: string): Promise<PendingQuestion[]> {
  const res = await fetch('/api/eq-questions?route=pending-approval', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to load pending questions');
  return res.json();
}

async function approveQuestion(id: string, token: string): Promise<void> {
  const res = await fetch(`/api/eq-questions?route=approve&id=${encodeURIComponent(id)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to approve');
}

async function rejectQuestion(id: string, reason: string, token: string): Promise<void> {
  const res = await fetch(`/api/eq-questions?route=reject&id=${encodeURIComponent(id)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ reason }),
  });
  if (!res.ok) throw new Error('Failed to reject');
}

type QuestionData = {
  subSkill?: string;
  bloomLevel?: string;
  competencyId?: string;
  scenario?: { setup?: unknown; character?: string; emotion?: string; otherCharacters?: string[] };
  challenge?: unknown;
  choices?: { id: string; action: unknown; consequence: { immediate: unknown; characterReaction: string; situationChange: string; longTermHint?: unknown }; thinkingPattern: string; helpfulness: number; qualityRank: number; emoji?: string }[];
  reflection?: { prompt: unknown; insightToReveal: unknown };
  _autoReview?: {
    approved: boolean;
    score?: number;
    checks?: Array<{ rule: string; passed: boolean; message?: string }>;
  };
};

// ─── AutoReviewPanel ──────────────────────────────────────────────────────────

interface AutoReviewPanelProps {
  autoReview: NonNullable<QuestionData['_autoReview']>;
}

function AutoReviewCheckRow({ rule, passed, message }: { rule: string; passed: boolean; message?: string }) {
  return (
    <div className="flex items-start gap-2 px-3 py-2">
      <span className={passed ? 'text-emerald-500' : 'text-destructive'}>{passed ? '✓' : '✗'}</span>
      <div>
        <p className="font-medium text-slate-700 text-xs">{rule}</p>
        {message && <p className="text-xs text-muted-foreground">{message}</p>}
      </div>
    </div>
  );
}

function AutoReviewToggleHeader({
  approved, passed, total, open, onToggle,
}: {
  approved: boolean; passed: number; total: number; open: boolean; onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-slate-100 transition-colors"
    >
      <span className="font-semibold text-slate-700 flex items-center gap-2">
        🤖 Smart Engine Report
        <span className={approved ? 'text-emerald-600 text-xs font-bold' : 'text-amber-600 text-xs font-bold'}>
          {approved ? 'AUTO-APPROVED' : 'NEEDS REVIEW'}
        </span>
        {total > 0 && <span className="text-xs text-muted-foreground font-normal">({passed}/{total} checks passed)</span>}
      </span>
      {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
    </button>
  );
}

function AutoReviewPanel({ autoReview }: AutoReviewPanelProps) {
  const [open, setOpen] = useState(false);
  const checks = autoReview.checks ?? [];
  const passedCount = checks.filter(c => c.passed).length;

  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden text-sm">
      <AutoReviewToggleHeader
        approved={autoReview.approved}
        passed={passedCount}
        total={checks.length}
        open={open}
        onToggle={() => setOpen(v => !v)}
      />
      {open && checks.length > 0 && (
        <div className="divide-y divide-slate-100">
          {checks.map((check, i) => <AutoReviewCheckRow key={i} {...check} />)}
        </div>
      )}
    </div>
  );
}

function questionToWizardState(q: PendingQuestion): WizardState {
  const qd = q.question_data as QuestionData;
  const choices = (qd.choices ?? []).map(c => ({
    ...c,
    emoji: c.emoji ?? '',
    consequence: {
      ...c.consequence,
      characterReaction: c.consequence.characterReaction as WizardState['choices'][0]['consequence']['characterReaction'],
      situationChange: c.consequence.situationChange as WizardState['choices'][0]['consequence']['situationChange'],
      longTermHint: c.consequence.longTermHint as WizardState['choices'][0]['consequence']['longTermHint'],
    },
    helpfulness: c.helpfulness as WizardState['choices'][0]['helpfulness'],
    qualityRank: c.qualityRank as WizardState['choices'][0]['qualityRank'],
  }));

  return {
    metadata: {
      subSkill: (qd.subSkill ?? '') as WizardState['metadata']['subSkill'],
      ageBand: (q.age_group ?? '') as AgeBand | '',
      bloomLevel: (qd.bloomLevel ?? '') as WizardState['metadata']['bloomLevel'],
      difficulty: (q.difficulty ?? '') as WizardState['metadata']['difficulty'],
      competencyId: qd.competencyId ?? '',
    },
    scenario: {
      setup: (qd.scenario?.setup ?? {}) as WizardState['scenario']['setup'],
      character: qd.scenario?.character ?? '',
      emotion: (qd.scenario?.emotion ?? '') as WizardState['scenario']['emotion'],
      otherCharacters: (qd.scenario?.otherCharacters ?? []).join(', '),
    },
    challenge: (qd.challenge ?? {}) as WizardState['challenge'],
    choices,
    reflection: {
      prompt: ((qd.reflection?.prompt ?? {}) as WizardState['reflection']['prompt']),
      insightToReveal: ((qd.reflection?.insightToReveal ?? {}) as WizardState['reflection']['insightToReveal']),
    },
  };
}

export function EQAdminApprovalQueue() {
  const [questions, setQuestions] = useState<PendingQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [previewQuestion, setPreviewQuestion] = useState<PendingQuestion | null>(null);
  const [previewLang, setPreviewLang] = useState<'en' | 'hi' | 'es'>('en');
  const [rejectTarget, setRejectTarget] = useState<PendingQuestion | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  const getToken = useCallback(async () => {
    const authClient = (window as Window & { __authClient?: { currentUser?: { getIdToken: () => Promise<string> } } }).__authClient;
    return authClient?.currentUser?.getIdToken() ?? '';
  }, []);

  const load = useCallback(async () => {
    try {
      const token = await getToken();
      const data = await fetchPending(token);
      setQuestions(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(`Load error: ${message}`);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => { void load(); }, [load]);

  const handleApprove = async (id: string) => {
    setProcessingIds(prev => new Set([...prev, id]));
    try {
      const token = await getToken();
      await approveQuestion(id, token);
      setQuestions(prev => prev.filter(q => q.id !== id));
      toast.success('✅ Question approved!');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(`Approve failed: ${message}`);
    } finally {
      setProcessingIds(prev => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  const handleBulkApprove = async () => {
    const ids = [...selected];
    for (const id of ids) await handleApprove(id);
    setSelected(new Set());
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    setProcessingIds(prev => new Set([...prev, rejectTarget.id]));
    try {
      const token = await getToken();
      await rejectQuestion(rejectTarget.id, rejectReason, token);
      setQuestions(prev => prev.filter(q => q.id !== rejectTarget.id));
      toast.success('Question rejected and creator notified.');
      setRejectTarget(null);
      setRejectReason('');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(`Reject failed: ${message}`);
    } finally {
      setProcessingIds(prev => { const n = new Set(prev); n.delete(rejectTarget.id); return n; });
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  if (questions.length === 0) {
    return (
      <div className="text-center p-12 border border-dashed rounded-xl text-muted-foreground">
        <CheckCircle className="w-12 h-12 mx-auto mb-3 text-emerald-400" />
        <p className="font-semibold">All caught up! No questions pending approval.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">
          📋 Pending Approval
          <Badge variant="destructive" className="ml-2">{questions.length}</Badge>
        </h3>
        {selected.size > 0 && (
          <Button size="sm" onClick={handleBulkApprove} className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white">
            <CheckCircle className="w-4 h-4" /> Approve Selected ({selected.size})
          </Button>
        )}
      </div>

      <div className="rounded-xl border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8">
                <Checkbox
                  checked={selected.size === questions.length}
                  onCheckedChange={(v) =>
                    setSelected(v ? new Set(questions.map(q => q.id)) : new Set())
                  }
                />
              </TableHead>
              <TableHead>Sub-skill</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead>Creator</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {questions.map(q => {
              const isProcessing = processingIds.has(q.id);
              return (
                <TableRow key={q.id}>
                  <TableCell>
                    <Checkbox
                      checked={selected.has(q.id)}
                      onCheckedChange={(v) => {
                        setSelected(prev => {
                          const n = new Set(prev);
                          if (v) {
                            n.add(q.id);
                          } else {
                            n.delete(q.id);
                          }
                          return n;
                        });
                      }}
                    />
                  </TableCell>
                  <TableCell className="font-mono text-xs">{q.skill_focus || '—'}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">Ages {q.age_group}</Badge></TableCell>
                  <TableCell><Badge className="text-xs">{q.difficulty}</Badge></TableCell>
                  <TableCell className="capitalize text-sm">{q.creator_type}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(q.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="sm" variant="ghost"
                        onClick={() => setPreviewQuestion(q)}
                        className="gap-1 text-xs"
                      >
                        <Eye className="w-3 h-3" /> Preview
                      </Button>
                      <Button
                        size="sm" variant="outline"
                        onClick={() => handleApprove(q.id)}
                        disabled={isProcessing}
                        className="gap-1 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                      >
                        {isProcessing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                        Approve
                      </Button>
                      <Button
                        size="sm" variant="outline"
                        onClick={() => setRejectTarget(q)}
                        disabled={isProcessing}
                        className="gap-1 text-xs text-destructive border-destructive/30 hover:bg-destructive/5"
                      >
                        <XCircle className="w-3 h-3" /> Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Preview dialog */}
      <Dialog open={!!previewQuestion} onOpenChange={() => { setPreviewQuestion(null); setPreviewLang('en'); }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Question Preview</DialogTitle>
          </DialogHeader>
          {previewQuestion && (
            <>
              {/* Language switcher */}
              <div className="flex gap-2 mb-2">
                {(['en', 'hi', 'es'] as const).map(l => (
                  <button
                    key={l}
                    onClick={() => setPreviewLang(l)}
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase border transition-colors ${
                      previewLang === l
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {l}
                  </button>
                ))}
                <span className="ml-auto text-xs text-muted-foreground self-center">Preview language</span>
              </div>
              <EQQuestionPreview state={questionToWizardState(previewQuestion)} lang={previewLang} />
              {/* Smart Engine Report */}
              {(previewQuestion.question_data as QuestionData)._autoReview && (
                <AutoReviewPanel
                  autoReview={(previewQuestion.question_data as QuestionData)._autoReview!}
                />
              )}
            </>
          )}
          <div className="flex gap-2 justify-end mt-4">
            <Button
              onClick={() => { handleApprove(previewQuestion!.id); setPreviewQuestion(null); }}
              className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <CheckCircle className="w-4 h-4" /> Approve
            </Button>
            <Button
              variant="outline"
              onClick={() => { setRejectTarget(previewQuestion); setPreviewQuestion(null); }}
              className="gap-1 text-destructive"
            >
              <XCircle className="w-4 h-4" /> Reject
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={!!rejectTarget} onOpenChange={() => setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>🚫 Reject Question</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Provide a reason for rejection. This will be logged (creator not notified in current version).
          </p>
          <Textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Missing Hindi translation, tone is judgmental…"
            rows={3}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button
              onClick={handleReject}
              disabled={!rejectReason.trim()}
              className="bg-destructive text-destructive-foreground gap-1"
            >
              <XCircle className="w-4 h-4" /> Confirm Reject
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

