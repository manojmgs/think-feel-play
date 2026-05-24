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

/** Restores confidence by acknowledging an email-linked demo already exists. */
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
          <h2 className="text-2xl font-black text-slate-900">Welcome back</h2>
          <p className="text-sm text-slate-600">
            We found an active demo for <span className="font-bold text-slate-900">{childNickname}</span>.
          </p>
        </div>

        <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 text-left sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Questions explored</p>
            <p className="mt-1 text-2xl font-black text-slate-900">{questionsAnswered}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Latest insight</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{insightGenerated || 'Your child has already started showing a thinking pattern.'}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button onClick={onContinue} className="min-h-12 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700">
            Continue demo
          </Button>
          <Button onClick={onStartFresh} variant="outline" className="min-h-12 rounded-2xl border-2">
            Start fresh instead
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

