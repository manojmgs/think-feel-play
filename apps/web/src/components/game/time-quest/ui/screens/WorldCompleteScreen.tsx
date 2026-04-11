/**
 * WORLD COMPLETE SCREEN — TIME QUEST
 *
 * Shown after Community Crisis is resolved.
 * Reveals the new Identity Rank — "You ARE a Rhythm Keeper!"
 *
 * NEVER: "You scored X points." "You earned badge."
 * ALWAYS: Identity statement. Community impact. Next journey preview.
 *
 * Per Erikson (§2.2): Identity is conferred ("You ARE"), not earned ("You GOT").
 */
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import type { WorldDefinition } from '../../types/core';
import type { IdentityRankInfo } from '../../types/core';

interface WorldCompleteScreenProps {
  world: WorldDefinition;
  rankEarned: IdentityRankInfo;
  playerName: string;
  playerAge: number;
  language: string;
  hasNextWorld: boolean;
  onContinue: () => void;
}

const TEXTS = {
  en: { youAreNow: 'You are now', congratulation: 'World Complete!', nextJourney: 'Ready for the next world?', continueBtn: 'Continue the Journey →', mapBtn: 'Back to World Map' },
  hi: { youAreNow: 'अब तुम हो', congratulation: 'विश्व पूरा!', nextJourney: 'अगली दुनिया के लिए तैयार?', continueBtn: 'यात्रा जारी रखो →', mapBtn: 'विश्व मानचित्र पर वापस' },
  es: { youAreNow: 'Ahora eres', congratulation: '¡Mundo Completo!', nextJourney: '¿Listo para el próximo mundo?', continueBtn: 'Continuar el viaje →', mapBtn: 'Volver al mapa' },
};

export function WorldCompleteScreen({ world, rankEarned, playerName, playerAge, language, hasNextWorld, onContinue }: WorldCompleteScreenProps) {
  const t = TEXTS[language as keyof typeof TEXTS] ?? TEXTS.en;
  const rankTitle = rankEarned.title[language as keyof typeof rankEarned.title] ?? rankEarned.title.en;
  const rankDesc = rankEarned.description[language as keyof typeof rankEarned.description] ?? rankEarned.description.en;

  const btnH = playerAge < 6 ? 'min-h-16 text-base' : 'min-h-12 text-sm';

  return (
    <div className={`flex min-h-dvh flex-col items-center justify-center ${world.bgPattern} px-5 py-8`}>
      {/* Celebration */}
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 350, damping: 18 }}
        className="mb-6 text-center"
      >
        <span className="block text-7xl leading-none">{rankEarned.emoji}</span>
        <p className="mt-3 text-xs font-bold uppercase tracking-widest text-indigo-500">{t.congratulation}</p>
        <h2 className="mt-1 text-3xl font-black text-slate-900">
          {world.name[language as keyof typeof world.name] ?? world.name.en}
        </h2>
      </motion.div>

      {/* Identity revelation */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={`w-full max-w-sm rounded-3xl ${world.color} p-6 text-center shadow-xl`}
      >
        <p className="text-sm font-semibold text-white/80">{playerName}, {t.youAreNow}</p>
        <p className="mt-1 text-3xl font-black text-white drop-shadow-lg">{rankTitle}</p>
        <p className="mt-2 text-sm font-medium leading-relaxed text-white/90">{rankDesc}</p>
      </motion.div>

      {/* Next step */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-6 w-full max-w-sm space-y-3"
      >
        {hasNextWorld && (
          <p className="text-center text-sm font-semibold text-slate-500">{t.nextJourney}</p>
        )}
        <Button
          onClick={onContinue}
          className={`w-full rounded-3xl ${world.color} font-black text-white shadow-lg ${btnH}`}
        >
          {hasNextWorld ? t.continueBtn : t.mapBtn}
        </Button>
      </motion.div>
    </div>
  );
}

