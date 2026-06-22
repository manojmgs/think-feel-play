import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface DemoWelcomeBackProps {
  childNickname: string;
  insightGenerated?: string | null;
  questionsAnswered: number;
  onContinue: () => void;
  onStartFresh: () => void;
  onBack?: () => void;
}

/** Restores confidence by acknowledging a previously started demo. */
export function DemoWelcomeBack({
  childNickname,
  insightGenerated,
  questionsAnswered,
  onContinue,
  onStartFresh,
  onBack,
}: DemoWelcomeBackProps) {
  return (
    <Card className="w-full max-w-lg rounded-3xl border-2 border-emerald-200 bg-white/95 p-6 shadow-xl">
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
          🌱
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900">👋 Welcome back!</h2>
          <p className="text-sm text-slate-600">
            <span className="font-bold text-slate-900">{childNickname}</span> already explored <span className="font-bold text-slate-900">{questionsAnswered}</span> thinking questions.
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-50 p-4 text-left">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Latest insight</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {insightGenerated || 'Your child has already started showing a thinking pattern.'}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 p-4 text-left">
          <p className="text-sm font-black text-slate-900">The real app gives you:</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li>✅ 30 minutes free every day</li>
            <li>✅ Full thinking history saved</li>
            <li>✅ Works on all your devices</li>
            <li>✅ Parent dashboard with insights</li>
          </ul>
        </div>

        <div className="grid gap-3">
          <Button onClick={onContinue} className="min-h-12 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700">
            Create free account
          </Button>
          <Button onClick={onStartFresh} variant="outline" className="min-h-12 rounded-2xl border-2 text-sm">
            Continue demo on this device
          </Button>
        </div>

        {onBack ? (
          <button type="button" onClick={onBack} className="text-sm font-medium text-slate-500 hover:text-slate-900">
            ← Back
          </button>
        ) : null}
      </div>
    </Card>
  );
}

export default DemoWelcomeBack;

