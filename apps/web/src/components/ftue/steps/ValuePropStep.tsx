import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface ValuePropStepProps {
  onContinue: () => void;
  onTryDemo: () => void;
}

const VALUE_CARDS = [
  {
    icon: '💛',
    title: 'Understand your child more deeply',
    body: 'See gentle patterns in how your child thinks, feels, and reflects — without pressure or shame.',
  },
  {
    icon: '📈',
    title: 'Track real growth over time',
    body: 'Follow progress across sessions so you can notice how confidence and careful thinking are developing.',
  },
  {
    icon: '🧭',
    title: 'Get guidance you can use at home',
    body: 'Receive clear next steps and conversation starters that help you support your child in everyday moments.',
  },
] as const;

/** Intro step shown before the parent persona enters verification and consent. */
export function ValuePropStep({ onContinue, onTryDemo }: ValuePropStepProps) {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-3xl rounded-3xl border-2 border-violet-200 bg-white/95 p-6 shadow-xl">
        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-3xl">🧠</div>
            <h2 className="text-3xl font-black text-slate-900">A calmer way to understand growth</h2>
            <p className="mx-auto max-w-2xl text-sm text-slate-600">
              pequeMente helps you notice how your child is learning to think, regulate, and reflect — then turns those insights into practical support for home.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {VALUE_CARDS.map((card) => (
              <div key={card.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-left">
                <div className="text-3xl">{card.icon}</div>
                <h3 className="mt-3 text-lg font-black text-slate-900">{card.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{card.body}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Button onClick={onContinue} className="min-h-12 rounded-2xl bg-violet-600 text-white hover:bg-violet-700">
              Continue setup
            </Button>
            <Button onClick={onTryDemo} variant="outline" className="min-h-12 rounded-2xl border-2">
              Try parent demo instead
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default ValuePropStep;

