import { Card, CardContent } from '@/components/ui/card';

type HydrationLoadingCardProps = {
  title?: string;
  description?: string;
  tip?: string;
};

export function HydrationLoadingCard({
  title = 'Restoring your setup…',
  description = "We’re checking your device so you don’t have to repeat onboarding.",
  tip = 'Tip: If you’re offline, this may take a moment the first time.',
}: HydrationLoadingCardProps) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <Card className="rounded-2xl border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div
                className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-slate-700 animate-spin"
                aria-label="Loading"
                role="status"
              />
              <div className="flex-1">
                <div className="text-slate-900 font-semibold text-lg">{title}</div>
                <div className="text-slate-600 text-sm mt-1">{description}</div>
              </div>
            </div>

            <div className="mt-5 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full w-2/3 bg-slate-300 animate-pulse" />
            </div>

            <div className="mt-4 text-xs text-slate-500">{tip}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

