import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { uiStrings } from '@/contexts/i18n';

interface ValuePropStepProps {
  onContinue: () => void;
  onBack: () => void;
  onTryDemo: () => void;
}

const DEFAULT_VALUE_CARDS = [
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
export function ValuePropStep({ onContinue, onBack, onTryDemo }: ValuePropStepProps) {
  const { language } = useLanguage();
  const localized = ((uiStrings[language]?.common?.ftue) as any)?.valueProp ?? (uiStrings['en']?.common?.ftue as any)?.valueProp;
  const cards = localized?.cards ?? DEFAULT_VALUE_CARDS;
  const title = localized?.title ?? 'A calmer way to understand growth';
  const subtitle = localized?.subtitle ?? 'pequeMente helps you notice how your child is learning to think, regulate, and reflect — then turns those insights into practical support for home.';
  const continueLabel = localized?.continueBtn ?? 'Continue setup';
  const tryDemoLabel = localized?.tryDemoBtn ?? 'Try parent demo instead';
  const backLabel = localized?.backBtn ?? uiStrings[language]?.common?.back ?? uiStrings['en']?.common?.back ?? 'Back';

  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl"
      >
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-200">
            🧠
          </div>
          <h1 className="text-2xl font-black text-foreground">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <Card className="rounded-3xl border bg-card p-5 shadow-xl shadow-black/5 dark:border-white/10 dark:bg-slate-950/80">
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-3">
              {cards.map((card, idx) => (
                <div key={idx} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-left dark:border-white/10 dark:bg-slate-900/60">
                  <div className="text-3xl">{card.icon}</div>
                  <h3 className="mt-3 text-lg font-black text-slate-900 dark:text-slate-50">{card.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{card.body}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Button onClick={onContinue} className="h-12 rounded-xl bg-violet-600 text-white hover:bg-violet-700">
                {continueLabel}
              </Button>
              <Button onClick={onTryDemo} variant="outline" className="h-12 rounded-xl border-2">
                {tryDemoLabel}
              </Button>
            </div>
          </div>
        </Card>

        <button
          type="button"
          onClick={onBack}
          className="mx-auto mt-6 block text-sm text-muted-foreground hover:text-foreground"
        >
          ← {backLabel}
        </button>
      </motion.div>
    </div>
  );
}

export default ValuePropStep;

