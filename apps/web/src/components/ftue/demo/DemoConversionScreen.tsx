import { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { readDemoSessionMetadata } from '@/components/ftue/ftueState';
import { safeStorage } from '@/lib/safeStorage';
import type { DemoQuestionAnswer } from '@/services/storage/demoKidStore';

/** Rule-based insight displayed on the demo conversion screen. */
export interface DemoInsight {
  patternName: string;
  emoji: string;
  text: string;
}

/** Minimal answer shape used to derive the demo conversion insight. */
export interface DemoInsightAnswer extends Pick<DemoQuestionAnswer, 'helpfulness' | 'thinkingPattern' | 'emotionalProximity'> {
  skill?: string;
}

/** Generate a specific, rule-based insight from actual demo answers. */
export function generateInsight(childName: string, answers: readonly DemoInsightAnswer[]): DemoInsight {
  if (answers.length === 0) {
    return {
      patternName: 'The Explorer',
      emoji: '🧭',
      text: `${childName} is still discovering their thinking style — that is where strong thinkers begin.`,
    };
  }

  const avgHelpfulness = answers.reduce((sum, answer) => sum + answer.helpfulness, 0) / answers.length;
  const labels = answers.map((answer) => (answer.thinkingPattern ?? '').toLowerCase());
  const hasEmpathy = labels.some((label) => label.includes('empathy') || label.includes('compassion') || label.includes('connect'));
  const hasKindness = labels.some((label) => label.includes('help') || label.includes('kind') || label.includes('compassion'));
  const hasSharing = labels.some((label) => label.includes('share') || label.includes('fair'));

  if (avgHelpfulness >= 4 && (hasEmpathy || hasKindness || answers.some((answer) => answer.emotionalProximity === 'stranger' && answer.helpfulness >= 4))) {
    return {
      patternName: 'The Connector',
      emoji: '🔗',
      text: `${childName} thought about other people first — especially when someone they did not know needed help.`,
    };
  }

  if (avgHelpfulness >= 4 && hasSharing) {
    return {
      patternName: 'The Fair One',
      emoji: '⚖️',
      text: `${childName} looked for choices that worked for everyone, not just one person.`,
    };
  }

  if (avgHelpfulness >= 3.5) {
    return {
      patternName: 'The Deep Thinker',
      emoji: '🧠',
      text: `${childName} paused to consider what each choice would mean before acting.`,
    };
  }

  return {
    patternName: 'The Explorer',
    emoji: '🧭',
    text: `${childName} is discovering their thinking style by trying different ways forward.`,
  };
}

/**
 * DemoConversionScreen — intentionally standalone.
 * Reachable from: demo session end, re-engagement emails, Device B flow.
 * NOT wired into FTUEStepRenderer — this is by design.
 * See docs/01_ftue/01_demo_experience.md §6
 */
/** Props for the standalone demo conversion screen. */
interface DemoConversionScreenProps {
  childNickname: string;
  insight?: DemoInsight;
  onCreateAccount: () => void;
  onMaybeLater: () => void;
}

/** Gentle demo-to-account conversion screen with honest parent-facing value props. */
export function DemoConversionScreen({ childNickname, insight, onCreateAccount, onMaybeLater }: DemoConversionScreenProps) {
  const generatedInsight = insight ?? generateInsight(childNickname, []);
  const handleCreateAccount = useCallback(() => {
    safeStorage.set('demo_converting', 'true');

    const demoMeta = readDemoSessionMetadata();
    if (demoMeta?.demo_session_id) {
      safeStorage.set('pending_demo_migration', demoMeta.demo_session_id);
    }

    onCreateAccount();
  }, [onCreateAccount]);

  return (
    <Card className="w-full max-w-xl rounded-3xl border-2 border-amber-200 bg-white/95 p-6 shadow-xl">
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl">
          🌟
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900">Save {childNickname}&rsquo;s thinking session</h2>
          <p className="text-sm text-slate-600">
            Create a free parent account to keep this progress, unlock the real dashboard, and continue with cloud-backed sessions.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Thinking insight</p>
          <div className="mt-3 flex items-start gap-3">
            <span className="text-3xl">{generatedInsight.emoji}</span>
            <div>
              <p className="text-sm font-black text-slate-900">{generatedInsight.patternName}</p>
              <p className="mt-1 text-sm text-slate-700">{generatedInsight.text}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 text-left sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-black text-slate-900">Parent dashboard</p>
            <p className="mt-1 text-xs text-slate-600">See patterns, reflections, and gentle guidance for your child.</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-black text-slate-900">Free 30 minutes daily</p>
            <p className="mt-1 text-xs text-slate-600">Keep exploring every day without points, pressure, or ads.</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-black text-slate-900">Real progress tracking</p>
            <p className="mt-1 text-xs text-slate-600">Save growth over time and continue across devices when you choose.</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button onClick={handleCreateAccount} className="min-h-12 rounded-2xl bg-amber-500 text-white hover:bg-amber-600">
            Create free account
          </Button>
          <Button onClick={onMaybeLater} variant="outline" className="min-h-12 rounded-2xl border-2">
            Maybe later
          </Button>
        </div>
      </div>
    </Card>
  );
}


