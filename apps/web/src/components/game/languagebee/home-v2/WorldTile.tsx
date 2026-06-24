// @languagebee-mode
/**
 * WorldTile — one world rendered as an inviting place (Phase 1).
 *
 * Playable tiles are warm + tappable (spring feel); "coming soon" tiles are
 * gently dimmed with a soft tag — never a hard "locked" or shame framing.
 * All strings via tUI() (MODULE_BIBLE §13.4).
 */
import { motion } from 'framer-motion';
import { tUI, type LanguageBeeUIKey } from '../i18n/i18n';
import type { LanguageWorld } from '../domain/worldRegistry';
import type { CEFRLevel } from '@pequemente/shared/types/languagebee';

export interface WorldTileProps {
  readonly world: LanguageWorld;
  readonly comingSoon: boolean;
  readonly lang: string;
  readonly index: number;
  readonly large: boolean;
  readonly highMotion: boolean;
  /** CEFR level that will open this coming-soon world (null = not yet built). */
  readonly unlockLevel?: CEFRLevel | null;
  readonly onPlay: (world: LanguageWorld) => void;
}

export function WorldTile({
  world,
  comingSoon,
  lang,
  index,
  large,
  highMotion,
  unlockLevel = null,
  onPlay,
}: WorldTileProps) {
  const name = tUI(world.nameKey as LanguageBeeUIKey, lang);
  const emojiSize = large ? 'text-5xl' : 'text-4xl';
  const pad = large ? 'p-5' : 'p-4';
  const comingSoonTag = unlockLevel
    ? `${tUI('homeUnlocksAtLevel', lang)} ${unlockLevel} 🌱`
    : tUI('homeComingSoonTag', lang);

  return (
    <motion.button
      type="button"
      disabled={comingSoon}
      onClick={() => !comingSoon && onPlay(world)}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: highMotion ? index * 0.05 : 0,
        type: 'spring',
        stiffness: 280,
        damping: 22,
      }}
      whileHover={comingSoon ? undefined : { y: -4, scale: 1.03 }}
      whileTap={comingSoon ? undefined : { scale: 0.97 }}
      aria-label={comingSoon ? `${name} — ${comingSoonTag}` : name}
      className={`relative flex w-full flex-col items-center gap-2 rounded-3xl ${pad} text-center transition-colors ${
        comingSoon ? 'cursor-default opacity-55' : 'cursor-pointer'
      }`}
      style={{
        background: comingSoon
          ? 'var(--color-surface-2, rgba(255,255,255,0.5))'
          : 'linear-gradient(160deg, var(--theme-secondary, #fef3c7), var(--theme-accent, #fde68a))',
        border: '2px solid var(--color-border-soft, rgba(0,0,0,0.06))',
        boxShadow: comingSoon ? 'none' : 'var(--kid-shadow, 0 8px 20px rgba(0,0,0,0.08))',
        color: 'var(--color-heading, #1f2937)',
      }}
    >
      <span className={emojiSize} aria-hidden>{world.emoji}</span>
      <span className={`font-bold leading-tight ${large ? 'text-base' : 'text-sm'}`}>
        {name}
      </span>
      {comingSoon && (
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
          style={{ background: 'var(--color-card, #fff)', color: 'var(--color-text-secondary, #6b7280)' }}
        >
          {comingSoonTag}
        </span>
      )}
    </motion.button>
  );
}
