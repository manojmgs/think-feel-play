/**
 * SplashScreen — Thinking OS for Kids Game Boot Screen
 *
 * UX:
 *  - Mobile-first gamified splash screen for ages 3–17.
 *  - Theme: "Loading Thinking OS for Kids".
 *  - Brain mascot as hero character.
 *  - XP-style Brain Power progress bar.
 *  - Power modules activate as progress increases.
 *  - Auto-advances when progress fills.
 *  - Tap anywhere after 80% to skip.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTTS } from '@/hooks/useTTS';
import Sparkles from '@/components/game/Sparkles';

interface SplashScreenProps {
  onComplete: () => void;
  duration?: number;
}

const SPLASH_COPY = {
  en: {
    title: 'Thinking OS',
    subtitle: 'for Kids',
    tagline: 'Think. Feel. Play. Grow.',
    loading: 'Loading Thinking OS for Kids…',
    tap: 'Tap to launch ✨',
    booting: 'Booting kid mode',
    powerLabel: 'Brain Power',
    footer: 'Think better · Feel better · Play smarter',
  },
  es: {
    title: 'Thinking OS',
    subtitle: 'para Niños',
    tagline: 'Piensa. Siente. Juega. Crece.',
    loading: 'Cargando Thinking OS para niños…',
    tap: 'Toca para lanzar ✨',
    booting: 'Iniciando modo niño',
    powerLabel: 'Poder Mental',
    footer: 'Piensa mejor · Siente mejor · Juega mejor',
  },
  hi: {
    title: 'Thinking OS',
    subtitle: 'बच्चों के लिए',
    tagline: 'सोचो. महसूस करो. खेलो. बढ़ो.',
    loading: 'बच्चों के लिए Thinking OS लोड हो रहा है…',
    tap: 'लॉन्च करने के लिए टैप करें ✨',
    booting: 'किड मोड शुरू हो रहा है',
    powerLabel: 'ब्रेन पावर',
    footer: 'बेहतर सोचो · बेहतर महसूस करो · स्मार्ट खेलो',
  },
  ar: {
    title: 'Thinking OS',
    subtitle: 'للأطفال',
    tagline: 'فكّر. اشعر. العب. انمُ.',
    loading: 'جارٍ تحميل Thinking OS للأطفال…',
    tap: 'اضغط للانطلاق ✨',
    booting: 'جارٍ تشغيل وضع الأطفال',
    powerLabel: 'قوة الدماغ',
    footer: 'فكّر أفضل · اشعر أفضل · العب بذكاء',
  },
  de: {
    title: 'Thinking OS',
    subtitle: 'für Kinder',
    tagline: 'Denken. Fühlen. Spielen. Wachsen.',
    loading: 'Thinking OS für Kinder wird geladen…',
    tap: 'Zum Starten tippen ✨',
    booting: 'Kindermodus startet',
    powerLabel: 'Gehirn-Power',
    footer: 'Besser denken · Besser fühlen · Klüger spielen',
  },
  fr: {
    title: 'Thinking OS',
    subtitle: 'pour Enfants',
    tagline: 'Pense. Ressens. Joue. Grandis.',
    loading: 'Chargement de Thinking OS pour enfants…',
    tap: 'Appuie pour lancer ✨',
    booting: 'Démarrage du mode enfant',
    powerLabel: 'Pouvoir du Cerveau',
    footer: 'Mieux penser · Mieux ressentir · Mieux jouer',
  },
} as const;

interface Floater {
  emoji: string;
  top: string;
  left?: string;
  right?: string;
  duration: number;
  delay: number;
  size: string;
  opacity: number;
}

const FLOATERS: Floater[] = [
  { emoji: '🚀', top: '9%', left: '8%', duration: 4, delay: 0, size: 'text-4xl', opacity: 0.8 },
  { emoji: '🧩', top: '17%', right: '8%', duration: 3.6, delay: 0.3, size: 'text-4xl', opacity: 0.75 },
  { emoji: '⭐', top: '58%', left: '5%', duration: 5, delay: 0.6, size: 'text-3xl', opacity: 0.65 },
  { emoji: '💡', top: '68%', right: '7%', duration: 4.4, delay: 0.2, size: 'text-4xl', opacity: 0.7 },
  { emoji: '🎮', top: '38%', right: '3%', duration: 4.2, delay: 0.9, size: 'text-3xl', opacity: 0.55 },
  { emoji: '🌈', top: '35%', left: '4%', duration: 4.8, delay: 0.5, size: 'text-3xl', opacity: 0.55 },
];

const POWER_MODULES = [
  { icon: '🧠', label: 'Focus' },
  { icon: '💛', label: 'Feel' },
  { icon: '💡', label: 'Imagine' },
  { icon: '🎮', label: 'Play' },
];

export function SplashScreen({ onComplete, duration = 2800 }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [showTap, setShowTap] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const { playMagic } = useDeviceFeedback();
  const { language } = useLanguage();

  /**
   * Keep your existing TTS ageGroup if your hook only supports limited values.
   * The visual UX is designed for 3–17.
   */
  const { speak, ttsAvailable } = useTTS({ language, ageGroup: '3-5' });

  const hasStartedRef = useRef(false);
  const hasNarratedRef = useRef(false);
  const hasCompletedRef = useRef(false);

  const copy = SPLASH_COPY[language as keyof typeof SPLASH_COPY] ?? SPLASH_COPY.en;

  const finishSplash = useCallback(() => {
    if (hasCompletedRef.current) return;

    hasCompletedRef.current = true;
    setIsVisible(false);

    setTimeout(onComplete, 450);
  }, [onComplete]);

  useEffect(() => {
    if (hasStartedRef.current) return undefined;

    hasStartedRef.current = true;
    playMagic();

    if (ttsAvailable && !hasNarratedRef.current) {
      hasNarratedRef.current = true;

      setTimeout(() => {
        void speak(copy.tagline, { lang: language }).catch(() => undefined);
      }, 300);
    }

    const step = duration / 50;

    const interval = setInterval(() => {
      setProgress(prev => {
        const next = Math.min(prev + 2, 100);

        if (next >= 80) {
          setShowTap(true);
        }

        if (next >= 100) {
          clearInterval(interval);
        }

        return next;
      });
    }, step);

    const timer = setTimeout(finishSplash, duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScreenTap = () => {
    if (progress >= 80) {
      finishSplash();
    }
  };

  const activeModuleCount = Math.min(
      POWER_MODULES.length,
      Math.ceil((progress / 100) * POWER_MODULES.length)
  );

  return (
      <AnimatePresence>
        {isVisible && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.45 }}
                onClick={handleScreenTap}
                className="
            fixed inset-0 z-50 flex min-h-screen cursor-pointer select-none
            flex-col items-center justify-center overflow-hidden px-5
          "
                style={{
                  background:
                      'radial-gradient(circle at 50% 18%, #FFF7AD 0%, #FFD36E 28%, #FF8A4C 58%, #7C3AED 100%)',
                }}
            >
              <Sparkles count={38} />

              {/* Background glow blob one */}
              <motion.div
                  animate={{
                    scale: [1, 1.08, 1],
                    rotate: [0, 6, 0],
                  }}
                  transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="
              absolute -top-24 -left-24 h-72 w-72 rounded-full
              bg-yellow-300/40 blur-3xl
            "
              />

              {/* Background glow blob two */}
              <motion.div
                  animate={{
                    scale: [1, 1.12, 1],
                    rotate: [0, -8, 0],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="
              absolute -bottom-28 -right-20 h-80 w-80 rounded-full
              bg-fuchsia-400/40 blur-3xl
            "
              />

              {/* Floating decorations */}
              {FLOATERS.map(({ emoji, top, left, right, duration: floaterDuration, delay, size, opacity }, index) => (
                  <motion.span
                      key={`${emoji}-${index}`}
                      animate={{
                        y: [-10, 10, -10],
                        rotate: [-6, 6, -6],
                        scale: [1, 1.08, 1],
                      }}
                      transition={{
                        duration: floaterDuration,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay,
                      }}
                      className={`absolute pointer-events-none drop-shadow-lg ${size}`}
                      style={{
                        top,
                        ...(left ? { left } : {}),
                        ...(right ? { right } : {}),
                        opacity,
                      }}
                  >
                    {emoji}
                  </motion.span>
              ))}

              {/* Main game card */}
              <motion.div
                  initial={{ y: 24, opacity: 0, scale: 0.92 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 220,
                    damping: 18,
                    delay: 0.1,
                  }}
                  className="
              relative z-10 w-full max-w-sm rounded-[2rem]
              border-4 border-white/70 bg-white/25 p-5 text-center
              shadow-2xl shadow-purple-950/25 backdrop-blur-xl
            "
              >
                {/* Boot badge */}
                <motion.div
                    initial={{ y: -8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.25 }}
                    className="
                mx-auto mb-3 inline-flex items-center gap-2 rounded-full
                bg-white/85 px-4 py-2 text-xs font-black uppercase
                tracking-widest text-purple-700 shadow-md
              "
                >
                  <span>⚡</span>
                  <span>{copy.booting}</span>
                </motion.div>

                {/* Brain mascot */}
                <motion.div
                    animate={{
                      y: [0, -8, 0],
                      rotate: [0, -5, 5, 0],
                      scale: [1, 1.06, 1],
                    }}
                    transition={{
                      duration: 2.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="relative mx-auto mb-3 flex h-32 w-32 items-center justify-center"
                >
                  <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 12,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      className="
                  absolute inset-0 rounded-full border-[10px]
                  border-dashed border-yellow-300/80
                "
                  />

                  <motion.div
                      animate={{
                        boxShadow: [
                          '0 0 0px rgba(255,255,255,0.4)',
                          '0 0 34px rgba(255,255,255,0.9)',
                          '0 0 0px rgba(255,255,255,0.4)',
                        ],
                      }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                      }}
                      className="
                  flex h-24 w-24 items-center justify-center rounded-full
                  bg-gradient-to-br from-white to-yellow-100 text-6xl
                  shadow-xl
                "
                  >
                    🧠
                  </motion.div>

                  <motion.span
                      animate={{
                        y: [-2, -12, -2],
                        opacity: [0.7, 1, 0.7],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                      }}
                      className="absolute -right-1 top-3 text-3xl"
                  >
                    ✨
                  </motion.span>
                </motion.div>

                {/* Title */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                >
                  <h1
                      className="
                  text-4xl font-black leading-none text-white
                  drop-shadow-[0_4px_0_rgba(88,28,135,0.45)]
                  sm:text-5xl
                "
                  >
                    {copy.title}
                  </h1>

                  <div
                      className="
                  mx-auto mt-2 inline-block rounded-2xl
                  bg-purple-700 px-4 py-1 text-lg font-black
                  text-yellow-200 shadow-lg
                "
                  >
                    {copy.subtitle}
                  </div>

                  <motion.p
                      animate={{
                        scale: [1, 1.04, 1],
                      }}
                      transition={{
                        duration: 1.2,
                        repeat: Infinity,
                      }}
                      className="
                  mt-4 text-xl font-black text-white
                  drop-shadow-md
                "
                  >
                    {copy.tagline}
                  </motion.p>
                </motion.div>

                {/* Power modules */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                    className="mt-5 grid grid-cols-4 gap-2"
                >
                  {POWER_MODULES.map((module, index) => {
                    const isActive = index < activeModuleCount;

                    return (
                        <motion.div
                            key={module.label}
                            animate={
                              isActive
                                  ? {
                                    scale: [1, 1.08, 1],
                                    y: [0, -3, 0],
                                  }
                                  : {}
                            }
                            transition={{
                              duration: 0.6,
                              repeat: isActive ? Infinity : 0,
                              repeatDelay: 1.2,
                              delay: index * 0.08,
                            }}
                            className={`
                      rounded-2xl px-1 py-2 text-center shadow-md
                      transition-all duration-300
                      ${
                                isActive
                                    ? 'bg-white text-purple-800'
                                    : 'bg-white/25 text-white/60'
                            }
                    `}
                        >
                          <div className="text-2xl">{module.icon}</div>
                          <div className="mt-1 text-[10px] font-black uppercase leading-none">
                            {module.label}
                          </div>
                        </motion.div>
                    );
                  })}
                </motion.div>
              </motion.div>

              {/* Progress section */}
              <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.75 }}
                  className="relative z-10 mt-6 w-full max-w-sm px-2 text-center"
              >
                <div
                    className="
                rounded-[1.5rem] border-4 border-white/60
                bg-white/30 p-3 shadow-xl backdrop-blur-md
              "
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-sm font-black text-white drop-shadow">
                  {copy.powerLabel}
                </span>

                    <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-purple-700">
                  {progress}%
                </span>
                  </div>

                  <div className="h-5 w-full overflow-hidden rounded-full bg-purple-950/25 p-1">
                    <motion.div
                        className="
                    h-full rounded-full bg-gradient-to-r
                    from-yellow-300 via-orange-400 to-pink-500
                    shadow-[0_0_18px_rgba(255,221,87,0.9)]
                  "
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.12 }}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    {showTap ? (
                        <motion.p
                            key="tap"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{
                              opacity: [0.65, 1, 0.65],
                              y: 0,
                              scale: [1, 1.04, 1],
                            }}
                            exit={{ opacity: 0 }}
                            transition={{
                              opacity: {
                                duration: 1.1,
                                repeat: Infinity,
                              },
                              scale: {
                                duration: 1.1,
                                repeat: Infinity,
                              },
                              y: {
                                duration: 0.25,
                              },
                            }}
                            className="mt-3 text-base font-black text-white drop-shadow-md"
                        >
                          {copy.tap}
                        </motion.p>
                    ) : (
                        <motion.p
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="mt-3 text-sm font-bold text-white/90 drop-shadow"
                        >
                          {copy.loading}
                        </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Footer */}
              <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.9 }}
                  transition={{ delay: 1 }}
                  className="
              absolute bottom-3 left-0 right-0 z-10 px-5 text-center
              text-xs font-bold text-white/80
            "
              >
                🎯 {copy.footer}
              </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
  );
}

export default SplashScreen;