/**
 * WORLD MAP SCREEN — TIME QUEST
 *
 * The macro navigation view. Shows all 5 worlds as a journey.
 * Per PEDAGOGY_REFERENCE §7 (Motivation): Mastery visualization,
 * not performance ranking.
 *
 * Worlds appear as:
 * - 🔒 Locked (age or narrative gate)
 * - 🌟 Available (can start)
 * - ⚡ In Progress (started, not complete)
 * - ✅ Complete (world solved, rank earned)
 *
 * Identity rank shown at top — "You are a Rhythm Keeper 🌿"
 */
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import type { WorldDefinition, WorldStatus, IdentityRank } from '../../types/core';
import type { WorldWithStatus } from '../../engine/worldGating';
import { getRankInfo } from '../../engine/identityEngine';

interface WorldMapScreenProps {
  playerName: string;
  playerAge: number;
  identityRank: IdentityRank;
  worlds: WorldWithStatus[];
  language: string;
  onSelectWorld: (worldId: string) => void;
}

const STATUS_STYLES: Record<WorldStatus, { ring: string; opacity: string; badge: string; badgeText: string }> = {
  locked: { ring: 'ring-slate-200', opacity: 'opacity-40', badge: 'bg-slate-100', badgeText: 'text-slate-400' },
  available: { ring: 'ring-2 ring-offset-2 ring-white/60', opacity: 'opacity-100', badge: 'bg-emerald-100', badgeText: 'text-emerald-700' },
  'in-progress': { ring: 'ring-2 ring-offset-2 ring-amber-400', opacity: 'opacity-100', badge: 'bg-amber-100', badgeText: 'text-amber-700' },
  complete: { ring: 'ring-2 ring-offset-2 ring-emerald-400', opacity: 'opacity-100', badge: 'bg-emerald-50', badgeText: 'text-emerald-800' },
};

const STATUS_LABELS = {
  locked: { en: 'Locked', hi: 'बंद', es: 'Bloqueado' },
  available: { en: 'Ready!', hi: 'तैयार!', es: '¡Listo!' },
  'in-progress': { en: 'In Progress', hi: 'जारी है', es: 'En progreso' },
  complete: { en: '✅ Complete', hi: '✅ पूरा', es: '✅ Completo' },
};

function WorldCard({ world, status, language, onSelect }: {
  world: WorldDefinition;
  status: WorldStatus;
  language: string;
  onSelect: () => void;
}) {
  const styles = STATUS_STYLES[status];
  const label = STATUS_LABELS[status][language as keyof typeof STATUS_LABELS.locked] ?? STATUS_LABELS[status].en;
  const name = world.name[language as keyof typeof world.name] ?? world.name.en;
  const theme = world.theme[language as keyof typeof world.theme] ?? world.theme.en;
  const isClickable = status !== 'locked';

  return (
    <motion.button
      whileHover={isClickable ? { scale: 1.03, y: -2 } : undefined}
      whileTap={isClickable ? { scale: 0.97 } : undefined}
      onClick={isClickable ? onSelect : undefined}
      disabled={!isClickable}
      className={`
        relative w-full rounded-3xl p-4 text-left shadow-lg transition-all
        ${world.color} ${styles.ring} ${styles.opacity}
        ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed'}
      `}
    >
      {/* Lock overlay */}
      {status === 'locked' && (
        <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-slate-900/20">
          <Lock className="h-8 w-8 text-slate-100/80" />
        </div>
      )}

      {/* World emoji & name */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-3xl leading-none">{world.emoji}</span>
          <p className="mt-1 text-base font-black leading-tight text-white drop-shadow">{name}</p>
          <p className="mt-0.5 text-xs font-semibold text-white/80">{theme}</p>
        </div>
        <span className={`mt-1 shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${styles.badge} ${styles.badgeText}`}>
          {label}
        </span>
      </div>

      {/* Age band label */}
      <p className="mt-2 text-xs font-medium text-white/70">
        Ages {world.minAge}–{world.maxAge}
      </p>
    </motion.button>
  );
}

const TEXTS = {
  en: { greeting: 'Your Journey', subtitle: 'Choose your next world', youAre: 'You are a' },
  hi: { greeting: 'तुम्हारी यात्रा', subtitle: 'अपना अगला विश्व चुनो', youAre: 'तुम हो एक' },
  es: { greeting: 'Tu Viaje', subtitle: 'Elige tu próximo mundo', youAre: 'Eres' },
};

export function WorldMapScreen({ playerName, playerAge: _playerAge, identityRank, worlds, language, onSelectWorld }: WorldMapScreenProps) {
  const t = TEXTS[language as keyof typeof TEXTS] ?? TEXTS.en;
  const rank = getRankInfo(identityRank);
  const rankTitle = rank.title[language as keyof typeof rank.title] ?? rank.title.en;

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-slate-900 to-indigo-950 px-4 py-6">
      {/* Identity rank header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 text-center"
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">{t.greeting}, {playerName}</p>
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-2xl">{rank.emoji}</span>
          <p className="text-lg font-black text-white">
            {t.youAre} <span className="text-amber-300">{rankTitle}</span>
          </p>
        </div>
        <p className="mt-1 text-xs font-medium text-indigo-300">{t.subtitle}</p>
      </motion.div>

      {/* World cards — journey path */}
      <div className="mx-auto w-full max-w-sm space-y-3">
        {worlds.map((item, i) => (
          <motion.div
            key={item.world.id}
            initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <WorldCard
              world={item.world}
              status={item.status}
              language={language}
              onSelect={() => onSelectWorld(item.world.id)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

