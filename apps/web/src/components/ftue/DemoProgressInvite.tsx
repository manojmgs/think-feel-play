import { Button } from '@/components/ui/button';
import { AGE_BANDS, getAgeBandFromAge, type AgeBand } from '@/config/ageBands';
import { useLanguage } from '@/contexts/LanguageContext';

type InviteCopy = {
  title: string;
  body: string;
  primaryCta: string;
  secondaryCta: string;
};

const INVITE_COPY: Record<string, Record<AgeBand, InviteCopy>> = {
  en: {
    [AGE_BANDS.TINY_EXPLORERS]: {
      title: 'You thought like a real thinker today!',
      body: 'Want Bear to remember you?',
      primaryCta: 'Bear wants to remember me! 🐻',
      secondaryCta: 'Maybe later',
    },
    [AGE_BANDS.EARLY_EXPLORERS]: {
      title: 'You thought like a real thinker today.',
      body: 'Want to save your thinking and keep going?',
      primaryCta: 'Yes — save my thinking!',
      secondaryCta: 'Not yet',
    },
    [AGE_BANDS.YOUNG_THINKERS]: {
      title: 'You just thought like a real thinker.',
      body: 'Your ideas are worth keeping. Want to save your progress and keep going?',
      primaryCta: 'Save my progress →',
      secondaryCta: 'Not yet',
    },
    [AGE_BANDS.PRETEENS]: {
      title: 'You thought like a real thinker today.',
      body: 'Want to save your thinking and see how your ideas grow over time?',
      primaryCta: 'Save my thinking →',
      secondaryCta: 'Not yet',
    },
    [AGE_BANDS.TEENS]: {
      title: 'You thought like a real thinker today.',
      body: 'Want to build a record of how you think — and watch it grow?',
      primaryCta: 'Start my thinking record →',
      secondaryCta: 'Not yet',
    },
  },
  es: {
    [AGE_BANDS.TINY_EXPLORERS]: {
      title: '¡Hoy pensaste como un pensador de verdad!',
      body: '¿Quieres que Bear te recuerde?',
      primaryCta: '¡Bear quiere recordarme! 🐻',
      secondaryCta: 'Quizás después',
    },
    [AGE_BANDS.EARLY_EXPLORERS]: {
      title: 'Hoy pensaste como un pensador de verdad.',
      body: '¿Quieres guardar tu pensamiento y seguir?',
      primaryCta: 'Sí — ¡guarda mi pensamiento!',
      secondaryCta: 'Todavía no',
    },
    [AGE_BANDS.YOUNG_THINKERS]: {
      title: 'Acabas de pensar como un pensador de verdad.',
      body: 'Tus ideas merecen guardarse. ¿Quieres guardar tu progreso y seguir?',
      primaryCta: 'Guardar mi progreso →',
      secondaryCta: 'Todavía no',
    },
    [AGE_BANDS.PRETEENS]: {
      title: 'Hoy pensaste como un pensador de verdad.',
      body: '¿Quieres guardar tu pensamiento y ver cómo crecen tus ideas con el tiempo?',
      primaryCta: 'Guardar mi pensamiento →',
      secondaryCta: 'Todavía no',
    },
    [AGE_BANDS.TEENS]: {
      title: 'Hoy pensaste como un pensador de verdad.',
      body: '¿Quieres construir un registro de cómo piensas y verlo crecer?',
      primaryCta: 'Comenzar mi registro de pensamiento →',
      secondaryCta: 'Todavía no',
    },
  },
  hi: {
    [AGE_BANDS.TINY_EXPLORERS]: {
      title: 'आज तुमने सचमुच एक सोचने वाले की तरह सोचा!',
      body: 'क्या तुम चाहते हो कि Bear तुम्हें याद रखे?',
      primaryCta: 'Bear मुझे याद रखना चाहता है! 🐻',
      secondaryCta: 'शायद बाद में',
    },
    [AGE_BANDS.EARLY_EXPLORERS]: {
      title: 'आज तुमने सचमुच एक सोचने वाले की तरह सोचा।',
      body: 'क्या तुम अपनी सोच को सहेजकर आगे बढ़ना चाहते हो?',
      primaryCta: 'हाँ — मेरी सोच सहेजें!',
      secondaryCta: 'अभी नहीं',
    },
    [AGE_BANDS.YOUNG_THINKERS]: {
      title: 'तुमने अभी सचमुच एक सोचने वाले की तरह सोचा।',
      body: 'तुम्हारे विचार सहेजने लायक हैं। क्या तुम अपनी प्रगति सहेजकर आगे बढ़ना चाहते हो?',
      primaryCta: 'मेरी प्रगति सहेजें →',
      secondaryCta: 'अभी नहीं',
    },
    [AGE_BANDS.PRETEENS]: {
      title: 'आज तुमने सचमुच एक सोचने वाले की तरह सोचा।',
      body: 'क्या तुम अपनी सोच सहेजकर देखना चाहते हो कि तुम्हारे विचार समय के साथ कैसे बढ़ते हैं?',
      primaryCta: 'मेरी सोच सहेजें →',
      secondaryCta: 'अभी नहीं',
    },
    [AGE_BANDS.TEENS]: {
      title: 'आज तुमने सचमुच एक सोचने वाले की तरह सोचा।',
      body: 'क्या तुम अपनी सोच का एक रिकॉर्ड बनाकर उसे बढ़ते देखना चाहते हो?',
      primaryCta: 'मेरा सोच रिकॉर्ड शुरू करें →',
      secondaryCta: 'अभी नहीं',
    },
  },
};

interface DemoProgressInviteProps {
  age?: number;
  onAccept: () => void;
  onDismiss: () => void;
}

export function DemoProgressInvite({ age = 6, onAccept, onDismiss }: DemoProgressInviteProps) {
  const { language } = useLanguage();
  const ageBand = getAgeBandFromAge(age);
  const localized = INVITE_COPY[language] ?? INVITE_COPY.en;
  const copy = localized[ageBand] ?? INVITE_COPY.en[ageBand];

  return (
    <div className="rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-sm">
      <div className="text-center space-y-3">
        <div className="text-5xl">🐻</div>
        <h3 className="text-xl font-black text-amber-950">{copy.title}</h3>
        <p className="text-sm text-amber-900/80 max-w-xl mx-auto">{copy.body}</p>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <Button
          onClick={onAccept}
          className="min-h-14 rounded-2xl bg-amber-500 text-white hover:bg-amber-600"
        >
          {copy.primaryCta}
        </Button>
        <Button
          onClick={onDismiss}
          variant="outline"
          className="min-h-14 rounded-2xl border-2 border-amber-300 bg-white text-amber-900 hover:bg-amber-50"
        >
          {copy.secondaryCta}
        </Button>
      </div>
    </div>
  );
}

export default DemoProgressInvite;

