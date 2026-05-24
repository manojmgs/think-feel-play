import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
/**
 * DemoConversionScreen — intentionally standalone.
 * Reachable from: demo session end, re-engagement emails, Device B flow.
 * NOT wired into FTUEStepRenderer — this is by design.
 * See docs/01_ftue/01_demo_experience.md §6
 */
interface DemoConversionScreenProps {
  childNickname: string;
  onCreateAccount: () => void;
  onMaybeLater: () => void;
}

/** Gentle demo-to-account conversion screen with honest parent-facing value props. */
export function DemoConversionScreen({ childNickname, onCreateAccount, onMaybeLater }: DemoConversionScreenProps) {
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
          <Button onClick={onCreateAccount} className="min-h-12 rounded-2xl bg-amber-500 text-white hover:bg-amber-600">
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

export default DemoConversionScreen;

