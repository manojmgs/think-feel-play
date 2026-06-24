// @languagebee-mode
/**
 * MissionHeroCard — the "Today with Bee" hero (Phase 1, AC1.1).
 *
 * Shows Bee's *reason* for today ("Bee needs water for the garden") and the
 * day's small arc of worlds, with one warm CTA. NEVER "Question 1 of 5",
 * never points/score.
 */
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { tUI, type LanguageBeeUIKey } from '../i18n/i18n';
import type { DailyMission } from '../engine/dailyMission';
import type { LanguageWorld } from '../domain/worldRegistry';

export interface MissionHeroCardProps {
  readonly mission: DailyMission;
  readonly lang: string;
  readonly showMascot: boolean;
  readonly highMotion: boolean;
  readonly onStart: (firstWorld: LanguageWorld) => void;
}

export function MissionHeroCard({
  mission,
  lang,
  showMascot,
  highMotion,
  onStart,
}: MissionHeroCardProps) {
  const first = mission.worlds[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 24 }}
      className="relative overflow-hidden rounded-[2rem] p-6 sm:p-8"
      style={{
        background: 'linear-gradient(135deg, var(--theme-primary, #f59e0b), var(--theme-accent, #fbbf24))',
        boxShadow: 'var(--kid-shadow, 0 14px 36px rgba(0,0,0,0.14))',
        color: '#fff',
      }}
    >
      <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider opacity-90">
        <span>{tUI('homeTodayWithBee', lang)}</span>
      </div>

      <div className="mt-3 flex items-start gap-4">
        {showMascot && (
          <motion.span
            className="text-5xl sm:text-6xl"
            aria-hidden
            animate={highMotion ? { rotate: [0, -8, 8, 0], y: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          >
            🐝
          </motion.span>
        )}
        <h2 className="text-2xl font-extrabold leading-snug sm:text-3xl">
          {tUI(mission.themeKey as LanguageBeeUIKey, lang)}
        </h2>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {mission.worlds.map((world, i) => (
          <motion.span
            key={world.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 + i * 0.08 }}
            className="flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1.5 text-sm font-semibold backdrop-blur-sm"
          >
            <span aria-hidden>{world.emoji}</span>
            {tUI(world.nameKey as LanguageBeeUIKey, lang)}
          </motion.span>
        ))}
      </div>

      <Button
        size="lg"
        onClick={() => onStart(first)}
        className="mt-6 h-14 rounded-2xl px-8 text-lg font-bold"
        style={{ background: '#fff', color: 'var(--theme-primary, #b45309)' }}
      >
        {tUI('homeStartMission', lang)} →
      </Button>
    </motion.section>
  );
}
