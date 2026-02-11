/**
 * ResetSecurityQuestionsDialog
 *
 * Local-first reset UX for parent security questions. This is used when:
 * - parent wants to change their security questions, OR
 * - security questions were created in the wrong language / with typos, OR
 * - parent wants to disable security-question recovery on this device.
 */

import { useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  areSecurityQuestionsSet,
  clearSecurityQuestions,
  getSecurityQuestions,
  setSecurityQuestions,
} from '@/services/parent/parentPinService';
import ApiClient from '@/services/api/ApiClient';

type Step = 'choose' | 'rewrite' | 'confirm-clear';

export function ResetSecurityQuestionsDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { open, onOpenChange } = props;
  const { language } = useLanguage();

  const hasExisting = useMemo(() => {
    try {
      return areSecurityQuestionsSet();
    } catch {
      return false;
    }
  }, []);

  const existingQuestions = useMemo(() => {
    try {
      return getSecurityQuestions(language);
    } catch {
      return null;
    }
  }, [language]);

  const [step, setStep] = useState<Step>('choose');
  const [q1, setQ1] = useState('');
  const [a1, setA1] = useState('');
  const [q2, setQ2] = useState('');
  const [a2, setA2] = useState('');
  const [saving, setSaving] = useState(false);

  const close = () => {
    setStep('choose');
    setQ1('');
    setA1('');
    setQ2('');
    setA2('');
    setSaving(false);
    onOpenChange(false);
  };

  const toQuestionObj = (text: string) => {
    const normalized = text.trim();
    if (language === 'en') return { en: normalized };
    return { [language]: normalized, en: normalized } as { [k: string]: string };
  };

  const saveNew = async () => {
    if (q1.trim().length < 3 || q2.trim().length < 3) {
      toast.error('Please write your security questions');
      return;
    }
    if (!a1.trim() || !a2.trim()) {
      toast.error('Please answer your security questions');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        questions: [
          { question_i18n: toQuestionObj(q1), answer: a1 },
          { question_i18n: toQuestionObj(q2), answer: a2 },
        ],
      };

      const resp = await ApiClient.parentPin.setSecurityQuestions(payload);
      if (resp.error) {
        toast.error(resp.error);
        return;
      }

      // Keep local cache as fallback only
      await setSecurityQuestions([
        { question: toQuestionObj(q1), answer: a1 },
        { question: toQuestionObj(q2), answer: a2 },
      ]);
      toast.success('Security questions updated');
      close();
    } catch (e) {
      console.error('[ResetSecurityQuestionsDialog] saveNew failed', e);
      toast.error('Failed to update security questions');
    } finally {
      setSaving(false);
    }
  };

  const clearAll = async () => {
    setSaving(true);
    try {
      const resp = await ApiClient.parentPin.clearSecurityQuestions();
      if (resp.error) {
        toast.error(resp.error);
        return;
      }

      // Clear local fallback too
      clearSecurityQuestions();
      toast.success('Security questions removed');
      close();
    } catch (e) {
      console.error('[ResetSecurityQuestionsDialog] clearAll failed', e);
      toast.error('Failed to remove security questions');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
        else onOpenChange(true);
      }}
    >
      <DialogContent className="sm:max-w-md">
        {step === 'choose' && (
          <>
            <DialogHeader>
              <DialogTitle>Security questions</DialogTitle>
              <DialogDescription>
                Update or remove your security questions for PIN recovery.
              </DialogDescription>
            </DialogHeader>

            {hasExisting && existingQuestions && (
              <div className="rounded-md border p-3 text-sm space-y-1">
                <p className="font-medium">Currently set (this device)</p>
                <ul className="list-disc pl-5">
                  {existingQuestions.map((q, idx) => (
                    <li key={idx}>{q.question}</li>
                  ))}
                </ul>
              </div>
            )}

            {!hasExisting && (
              <div className="rounded-md border p-3 text-sm">
                No security questions are set on this device.
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={close}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={() => setStep('rewrite')}>
                {hasExisting ? 'Update' : 'Set up'}
              </Button>
            </div>

            {hasExisting && (
              <Button
                variant="ghost"
                className="w-full text-red-600 hover:text-red-700"
                onClick={() => setStep('confirm-clear')}
              >
                Remove security questions
              </Button>
            )}
          </>
        )}

        {step === 'rewrite' && (
          <>
            <DialogHeader>
              <DialogTitle>{hasExisting ? 'Update security questions' : 'Set security questions'}</DialogTitle>
              <DialogDescription>
                Write two questions and answers. Questions are saved in your selected language with an English fallback.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label>Question 1</Label>
                <Input value={q1} onChange={(e) => setQ1(e.target.value)} placeholder="e.g., What is my favorite food?" disabled={saving} />
                <Label className="mt-2 block">Answer 1</Label>
                <Input value={a1} onChange={(e) => setA1(e.target.value)} placeholder="Your answer" disabled={saving} />
              </div>

              <div>
                <Label>Question 2</Label>
                <Input value={q2} onChange={(e) => setQ2(e.target.value)} placeholder="e.g., What is my childhood nickname?" disabled={saving} />
                <Label className="mt-2 block">Answer 2</Label>
                <Input value={a2} onChange={(e) => setA2(e.target.value)} placeholder="Your answer" disabled={saving} />
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep('choose')} disabled={saving}>
                  Back
                </Button>
                <Button className="flex-1" onClick={() => void saveNew()} disabled={saving}>
                  {saving ? 'Saving…' : 'Save'}
                </Button>
              </div>
            </div>
          </>
        )}

        {step === 'confirm-clear' && (
          <>
            <DialogHeader>
              <DialogTitle>Remove security questions?</DialogTitle>
              <DialogDescription>
                This will disable security-question PIN recovery on this device.
              </DialogDescription>
            </DialogHeader>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep('choose')}>
                Cancel
              </Button>
              <Button variant="destructive" className="flex-1" onClick={clearAll}>
                Remove
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

