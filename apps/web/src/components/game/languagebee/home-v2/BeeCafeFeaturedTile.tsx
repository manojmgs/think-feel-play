// @languagebee-mode
/**
 * BeeCafeFeaturedTile — Step 4: flagship Bee Café spotlight on home-v2.
 *
 * Surfaces the end-to-end Bee Café experience (adaptive engine, mistake-aware
 * repair/retry, authored off-target content) as a featured tile near the top of
 * "Today with Bee". Reuses the existing WorldTile primitive — no layout redesign.
 *
 * NOTE: the hook line is intentional inline copy scoped to this spotlight; it is
 * NOT routed through tUI so Step 4 leaves the i18n catalog untouched.
 */
import type { LanguageWorld } from '../domain/worldRegistry';
import { WorldTile } from './WorldTile';

/** Child-safe flagship hook for the Bee Café spotlight. */
const BEE_CAFE_HOOK_LINE = 'Bee Café: try, retry, your way';

export interface BeeCafeFeaturedTileProps {
  readonly world: LanguageWorld;
  readonly lang: string;
  readonly large: boolean;
  readonly highMotion: boolean;
  readonly onPlay: (world: LanguageWorld) => void;
}

export function BeeCafeFeaturedTile({
  world,
  lang,
  large,
  highMotion,
  onPlay,
}: BeeCafeFeaturedTileProps) {
  return (
    <section data-testid="lb-bee-cafe-featured" className="space-y-2">
      <p
        className="px-1 text-base font-bold"
        style={{ color: 'var(--color-heading, #1f2937)' }}
      >
        {BEE_CAFE_HOOK_LINE}
      </p>
      <div className={`grid ${large ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3 sm:grid-cols-4'}`}>
        <WorldTile
          world={world}
          comingSoon={false}
          lang={lang}
          index={0}
          large={large}
          highMotion={highMotion}
          onPlay={onPlay}
        />
      </div>
    </section>
  );
}
