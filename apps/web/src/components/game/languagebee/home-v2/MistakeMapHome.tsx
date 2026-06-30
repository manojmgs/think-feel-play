// @languagebee-mode
/**
 * MistakeMapHome — "Mistake Map Lite" as a calm home tab (PRD §9.3).
 *
 * Shows the child's open mistakes as four warm, growth-framed buckets ("Words to
 * grow", "Sentence patterns", "Sounds to tune", "Sentences to build") plus a
 * short prioritised "practice next" queue. Tapping an item launches a repair in
 * a *different* format (the engine routes it). Purely presentational — all data
 * is computed by the container from the Mistake Map engine.
 *
 * ⚠️ MODULE_BIBLE: no "wrong/mistake" wording, no scores/badges (Commandments 1,
 *   3 & 4). Counts are "things to grow", a gentle hint — never a streak or point.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { tUI } from '../i18n/i18n';
import type {
  MistakeCategory,
  MistakeCategorySummary,
  RevisionQueueItem,
} from '../engine/mistakes';
import { repairThreshold } from '../engine/mistakes';
import type { MistakeEvent } from '../types/mistakes';
import type { AgeBand } from '@pequemente/shared/types/languagebee';

type TUIKey = Parameters<typeof tUI>[0];

/** A revision-queue item enriched with the concept's display word. */
export interface MistakeMapQueueItem extends RevisionQueueItem {
  readonly word: string;
}

export interface MistakeMapHomeProps {
  readonly categories: readonly MistakeCategorySummary[];
  readonly queue: readonly MistakeMapQueueItem[];
  readonly lang: string;
  readonly ageBand: AgeBand;
  readonly onPractice: (event: MistakeEvent) => void;
}

const CATEGORY_META: Record<MistakeCategory, { emoji: string; key: TUIKey }> = {
  'words-i-forget':     { emoji: '🌱', key: 'mmCatWords' },
  'grammar-i-miss':     { emoji: '🧩', key: 'mmCatGrammar' },
  'sounds-i-confuse':   { emoji: '👂', key: 'mmCatSounds' },
  'sentences-i-rebuild': { emoji: '🧱', key: 'mmCatSentences' },
};

export function MistakeMapHome({ categories, queue, lang, ageBand, onPractice }: MistakeMapHomeProps) {
  const reduce = useReducedMotion();

  return (
    <div
      className="mx-auto max-w-3xl space-y-6 px-4 py-6"
      style={{ color: 'var(--color-text, #1f2937)' }}
    >
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold" style={{ color: 'var(--color-heading, #1f2937)' }}>
          {tUI('mmTitle', lang)}
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
          {tUI('mmSubtitle', lang)}
        </p>
      </header>

      {categories.length === 0 ? (
        <EmptyState lang={lang} />
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map(summary => (
              <CategoryCard key={summary.category} summary={summary} lang={lang} />
            ))}
          </section>

          {queue.length > 0 && (
            <section className="space-y-3">
              <h2 className="px-1 text-lg font-bold" style={{ color: 'var(--color-heading, #1f2937)' }}>
                {tUI('mmQueueTitle', lang)}
              </h2>
              <ul className="space-y-2">
                {queue.map((item, index) => (
                  <QueueRow
                    key={item.event.id}
                    item={item}
                    lang={lang}
                    ageBand={ageBand}
                    index={index}
                    reduce={!!reduce}
                    onPractice={onPractice}
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function CategoryCard({ summary, lang }: { summary: MistakeCategorySummary; lang: string }) {
  const meta = CATEGORY_META[summary.category];
  return (
    <div
      className="flex flex-col items-center gap-1 rounded-2xl p-4 text-center"
      style={{
        background: 'var(--color-card, #fff)',
        border: '2px solid var(--color-border-soft, rgba(0,0,0,0.06))',
      }}
    >
      <span className="text-3xl" aria-hidden>{meta.emoji}</span>
      <span className="text-sm font-bold" style={{ color: 'var(--color-heading, #1f2937)' }}>
        {tUI(meta.key, lang)}
      </span>
      <span className="text-xs" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
        {summary.openCount} {tUI('mmCount', lang)}
      </span>
    </div>
  );
}

function QueueRow({
  item,
  lang,
  ageBand,
  index,
  reduce,
  onPractice,
}: {
  item: MistakeMapQueueItem;
  lang: string;
  ageBand: AgeBand;
  index: number;
  reduce: boolean;
  onPractice: (event: MistakeEvent) => void;
}) {
  const meta = CATEGORY_META[item.category];
  // When the bloom barrier needs more than one good repair (8+ band), a child who
  // already landed one should see that just one practice remains — a calm, growth
  // cue, never a score (Commandments 1, 3).
  const remaining = repairThreshold(ageBand) - item.event.repairSuccesses;
  const showOneMore = item.event.repairSuccesses > 0 && remaining === 1;
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduce ? 0 : index * 0.05 }}
      className="flex items-center gap-3 rounded-2xl p-3"
      style={{
        background: 'var(--color-card, #fff)',
        border: '2px solid var(--color-border-soft, rgba(0,0,0,0.06))',
      }}
    >
      <span className="text-2xl" aria-hidden>{meta.emoji}</span>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-base font-bold" style={{ color: 'var(--color-heading, #1f2937)' }}>
          {item.word}
        </div>
        <div className="text-xs" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
          {tUI(meta.key, lang)}
        </div>
        {showOneMore && (
          <div
            className="mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold"
            style={{
              background: 'var(--color-surface-2, #ecfccb)',
              color: 'var(--color-heading, #1f2937)',
            }}
          >
            {tUI('mmOneMoreToGo', lang)}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => onPractice(item.event)}
        className="shrink-0 rounded-full px-4 py-2 text-sm font-bold text-white transition-transform active:scale-95"
        style={{ background: 'var(--color-primary, #7c3aed)' }}
      >
        {tUI('mmPractice', lang)}
      </button>
    </motion.li>
  );
}

function EmptyState({ lang }: { lang: string }) {
  return (
    <div
      className="rounded-3xl p-8 text-center"
      style={{
        background: 'linear-gradient(160deg, var(--color-surface-2, #ecfccb), var(--color-card, #fff))',
        border: '2px solid var(--color-border-soft, rgba(0,0,0,0.06))',
      }}
    >
      <p className="text-xl font-bold" style={{ color: 'var(--color-heading, #1f2937)' }}>
        {tUI('mmEmptyTitle', lang)}
      </p>
      <p className="mt-2 text-sm" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
        {tUI('mmEmptyBody', lang)}
      </p>
    </div>
  );
}
