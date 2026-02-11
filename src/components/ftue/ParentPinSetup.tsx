import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { setSecurityQuestions } from '@/services/parent/parentPinService';
import { setSecurityQuestionsOnServer } from '@/services/parent/parentPinApi';
import { useLanguage } from '@/contexts/LanguageContext';

interface ParentPinSetupProps {
  onComplete: (pin: string) => void;
  onBack?: () => void;
}

export function ParentPinSetup({ onComplete, onBack }: ParentPinSetupProps) {
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');

  const { language } = useLanguage();

  const [q1, setQ1] = useState('');
  const [a1, setA1] = useState('');
  const [q2, setQ2] = useState('');
  const [a2, setA2] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const canSubmit = useMemo(() => {
    const pinOk = /^\d{4}$/.test(pin) && confirm === pin;
    const qaOk = q1.trim().length >= 3 && a1.trim().length >= 1 && q2.trim().length >= 3 && a2.trim().length >= 1;
    return pinOk && qaOk && !isSaving;
  }, [pin, confirm, q1, a1, q2, a2, isSaving]);

  const submit = async () => {
    if (!/^\d{4}$/.test(pin)) {
      toast.error('PIN must be 4 digits');
      return;
    }
    if (confirm !== pin) {
      toast.error("PINs don't match");
      return;
    }

    if (q1.trim().length < 3 || q2.trim().length < 3) {
      toast.error('Please write your security questions');
      return;
    }
    if (!a1.trim() || !a2.trim()) {
      toast.error('Please answer your security questions');
      return;
    }

    setIsSaving(true);
    try {
      // Store questions in current UI language and provide English fallback if not English.
      const toQuestionObj = (text: string) => {
        const normalized = text.trim();
        if (language === 'en') return { en: normalized };
        return { [language]: normalized, en: normalized } as { [k: string]: string };
      };

      // Persist to DB (source of truth). Requires verified email on backend.
      await setSecurityQuestionsOnServer([
        { question: toQuestionObj(q1), answer: a1 },
        { question: toQuestionObj(q2), answer: a2 },
      ]);

      // Also store local-first as a UX fallback (offline / backend down).
      // This does not affect server truth.
      await setSecurityQuestions([
        { question: toQuestionObj(q1), answer: a1 },
        { question: toQuestionObj(q2), answer: a2 },
      ]);

      onComplete(pin);
    } catch (e) {
      console.error('[ParentPinSetup] Failed to save security questions', e);
      toast.error('Failed to save security questions');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-orange-50 via-amber-50 to-white p-4 flex items-start justify-center safe-area-inset">
      <Card className="w-full max-w-lg p-6 flex flex-col max-h-[92dvh]">
        <div className="text-center space-y-2 mb-6">
          <div className="flex items-center justify-center gap-2">
            <Lock className="w-6 h-6 text-orange-600" />
            <h1 className="text-2xl font-black">Set Parent PIN</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            This keeps parent settings safe from curious kids.
          </p>
        </div>

        <div className="space-y-4 flex-1 min-h-0 overflow-y-auto pb-2">
          <div>
            <p className="text-sm font-medium mb-1">Choose a 4-digit PIN</p>
            <Input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              onKeyDown={(e) => e.key === 'Enter' && void submit()}
              autoFocus
              disabled={isSaving}
            />
          </div>

          <div>
            <p className="text-sm font-medium mb-1">Confirm PIN</p>
            <Input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              onKeyDown={(e) => e.key === 'Enter' && void submit()}
              disabled={isSaving}
            />
          </div>

          <div className="pt-2 border-t border-orange-100">
            <p className="text-sm font-semibold mb-2">Security Questions (for PIN recovery)</p>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium mb-1">Question 1</p>
                <Input
                  type="text"
                  value={q1}
                  onChange={(e) => setQ1(e.target.value)}
                  placeholder="e.g., What is my favorite food?"
                  disabled={isSaving}
                />
                <p className="text-sm font-medium mt-2 mb-1">Answer 1</p>
                <Input
                  type="text"
                  value={a1}
                  onChange={(e) => setA1(e.target.value)}
                  placeholder="Your answer"
                  disabled={isSaving}
                />
              </div>

              <div>
                <p className="text-sm font-medium mb-1">Question 2</p>
                <Input
                  type="text"
                  value={q2}
                  onChange={(e) => setQ2(e.target.value)}
                  placeholder="e.g., What is my childhood nickname?"
                  disabled={isSaving}
                />
                <p className="text-sm font-medium mt-2 mb-1">Answer 2</p>
                <Input
                  type="text"
                  value={a2}
                  onChange={(e) => setA2(e.target.value)}
                  placeholder="Your answer"
                  disabled={isSaving}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            {onBack && (
              <Button variant="outline" className="flex-1" onClick={onBack} disabled={isSaving}>
                Back
              </Button>
            )}
            <Button className="flex-1 bg-orange-600 hover:bg-orange-700" onClick={() => void submit()} disabled={!canSubmit}>
              {isSaving ? 'Saving…' : 'Save PIN'}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Tip: Don’t use a guessable PIN like 0000.
          </p>
        </div>
      </Card>
    </div>
  );
}
