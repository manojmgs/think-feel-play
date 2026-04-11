/**
 * COMMUNITY CRISIS SCREEN — TIME QUEST
 *
 * The synthesis challenge replacing "Boss Fight".
 * The community NEEDS the child's expertise.
 *
 * Design laws (from psychological review):
 * - NEVER "boss", "defeat", "health bar", "lives"
 * - ALWAYS "the community needs you", "you are the expert"
 * - Failure = encouragement + scaffolding hint (never "wrong" or "game over")
 * - Success = "you helped the community" (community impact, not personal score)
 *
 * State: setup → attempting → success | retrying
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import type { CrisisScenario, WorldDefinition } from '../../types/core';

type CrisisPhase = 'setup' | 'attempting' | 'success' | 'retry';

interface CommunityCrisisScreenProps {
  world: WorldDefinition;
  crisis: CrisisScenario;
  playerAge: number;
  language: string;
  /** Called when child is ready to attempt the crisis questions. */
  onBeginAttempt: () => void;
  /** Called when crisis is resolved (enough quality answers). */
  onCrisisResolved: () => void;
  /** Whether the last attempt was sufficient. */
  crisisResolved: boolean;
  /** Current quality answer count. */
  qualityAnswers: number;
  /** Total attempts so far. */
  attemptCount: number;
}

const TEXTS = {
  en: {
    communityNeeds: 'The Community Needs You!',
    challenge: 'Your Challenge',
    success: 'You Did It!',
    retry: "Let's Think Together",
    beginBtn: "I'm Ready to Help! →",
    tryAgainBtn: 'Try Again! →',
    continueBtn: 'Continue →',
    attemptLabel: 'Attempt',
  },
  hi: {
    communityNeeds: 'समुदाय को तुम्हारी ज़रूरत है!',
    challenge: 'तुम्हारी चुनौती',
    success: 'तुमने कर दिखाया!',
    retry: 'चलो साथ में सोचते हैं',
    beginBtn: 'मैं मदद के लिए तैयार हूँ! →',
    tryAgainBtn: 'फिर कोशिश करो! →',
    continueBtn: 'आगे बढ़ो →',
    attemptLabel: 'कोशिश',
  },
  es: {
    communityNeeds: '¡La Comunidad te Necesita!',
    challenge: 'Tu Desafío',
    success: '¡Lo Lograste!',
    retry: 'Pensemos Juntos',
    beginBtn: '¡Estoy listo para ayudar! →',
    tryAgainBtn: '¡Intentar de nuevo! →',
    continueBtn: 'Continuar →',
    attemptLabel: 'Intento',
  },
};

export function CommunityCrisisScreen({
  world,
  crisis,
  playerAge,
  language,
  onBeginAttempt,
  onCrisisResolved,
  crisisResolved,
  qualityAnswers,
  attemptCount,
}: CommunityCrisisScreenProps) {
  const t = TEXTS[language as keyof typeof TEXTS] ?? TEXTS.en;
  const [phase, setPhase] = useState<CrisisPhase>('setup');

  const crisisTitle = crisis.title[language as keyof typeof crisis.title] ?? crisis.title.en;
  const narrative = crisis.narrative[language as keyof typeof crisis.narrative] ?? crisis.narrative.en;
  const challenge = crisis.challenge[language as keyof typeof crisis.challenge] ?? crisis.challenge.en;
  const successNarrative = crisis.successNarrative[language as keyof typeof crisis.successNarrative] ?? crisis.successNarrative.en;
  const retryNarrative = crisis.retryNarrative[language as keyof typeof crisis.retryNarrative] ?? crisis.retryNarrative.en;

  const btnH = playerAge < 6 ? 'min-h-16' : 'min-h-12';

  const handleBegin = () => {
    setPhase('attempting');
    onBeginAttempt();
  };

  // When parent reports result, transition phase
  const handleResultCheck = () => {
    if (crisisResolved) {
      setPhase('success');
    } else {
      setPhase('retry');
    }
  };

  return (
    <div className={`flex min-h-dvh flex-col ${world.bgPattern}`}>
      {/* Crisis hero banner */}
      <div className={`${world.color} px-6 pb-6 pt-8 text-center`}>
        <motion.span
          animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="block text-5xl leading-none"
        >
          {crisis.emoji}
        </motion.span>
        <p className="mt-2 text-xs font-bold uppercase tracking-widest text-white/80">{t.communityNeeds}</p>
        <h2 className="mt-1 text-xl font-black leading-tight text-white drop-shadow">{crisisTitle}</h2>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 py-5">
        <AnimatePresence mode="wait">
          {/* SETUP: Show narrative + challenge */}
          {phase === 'setup' && (
            <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
              {/* Community problem narrative */}
              <div className="rounded-3xl bg-white p-4 shadow-sm">
                <p className="text-sm font-medium leading-relaxed text-slate-700">{narrative}</p>
              </div>
              {/* Child's challenge */}
              <div className="rounded-3xl border-2 border-dashed border-indigo-200 bg-indigo-50 p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">{t.challenge}</p>
                <p className="mt-1 text-sm font-semibold text-indigo-900">{challenge}</p>
              </div>
              <div className="flex-1" />
              <Button onClick={handleBegin} className={`w-full rounded-3xl ${world.color} font-black text-white ${btnH}`}>
                {t.beginBtn}
              </Button>
            </motion.div>
          )}

          {/* ATTEMPTING: Progress indicator while Clock Master engine runs */}
          {phase === 'attempting' && (
            <motion.div key="attempting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <div className="rounded-3xl bg-white p-4 text-center shadow-sm">
                <p className="text-sm font-semibold text-slate-600">{challenge}</p>
                {/* Progress dots — qualityAnswers vs threshold */}
                <div className="mt-3 flex justify-center gap-2">
                  {Array.from({ length: crisis.resolutionThreshold }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0.6 }}
                      animate={{ scale: i < qualityAnswers ? 1.1 : 1 }}
                      className={`h-4 w-4 rounded-full transition-colors ${
                        i < qualityAnswers ? 'bg-emerald-400' : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              {/* Check result button — in real integration, this is triggered by engine callback */}
              <Button onClick={handleResultCheck} variant="outline" className={`w-full rounded-3xl ${btnH} border-2 border-indigo-200 font-bold text-indigo-800`}>
                {t.continueBtn}
              </Button>
            </motion.div>
          )}

          {/* SUCCESS: Community helped! */}
          {phase === 'success' && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
              <div className="rounded-3xl bg-emerald-50 p-5 text-center shadow-md">
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  className="block text-5xl"
                >
                  🎉
                </motion.span>
                <h3 className="mt-2 text-xl font-black text-emerald-900">{t.success}</h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-emerald-800">{successNarrative}</p>
              </div>
              <Button onClick={onCrisisResolved} className={`w-full rounded-3xl bg-emerald-500 font-black text-white hover:bg-emerald-600 ${btnH}`}>
                {t.continueBtn} →
              </Button>
            </motion.div>
          )}

          {/* RETRY: Encouragement + scaffolding — NEVER "Wrong" or "Failed" */}
          {phase === 'retry' && (
            <motion.div key="retry" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <div className="rounded-3xl border-2 border-amber-200 bg-amber-50 p-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                  {t.retry} {attemptCount > 1 ? `(${t.attemptLabel} ${attemptCount})` : ''}
                </p>
                <p className="mt-1 text-sm font-medium leading-relaxed text-amber-900">{retryNarrative}</p>
              </div>
              <Button onClick={handleBegin} className={`w-full rounded-3xl ${world.color} font-black text-white ${btnH}`}>
                {t.tryAgainBtn}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

