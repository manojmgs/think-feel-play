// @languagebee-mode
/**
 * RegionRow — a themed region with its playable world tiles (Phase 1).
 * Tile count is already capped upstream by the working-memory limit.
 */
import { tUI, type LanguageBeeUIKey } from '../i18n/i18n';
import { REGION_NAME_KEYS, type LanguageWorld, type WorldRegion } from '../domain/worldRegistry';
import { WorldTile } from './WorldTile';

export interface RegionRowProps {
  readonly region: WorldRegion;
  readonly worlds: readonly LanguageWorld[];
  readonly lang: string;
  readonly large: boolean;
  readonly highMotion: boolean;
  readonly onPlay: (world: LanguageWorld) => void;
}

export function RegionRow({ region, worlds, lang, large, highMotion, onPlay }: RegionRowProps) {
  return (
    <section className="space-y-3">
      <h3
        className="px-1 text-lg font-bold"
        style={{ color: 'var(--color-heading, #1f2937)' }}
      >
        {tUI(REGION_NAME_KEYS[region] as LanguageBeeUIKey, lang)}
      </h3>
      <div
        className={`grid gap-3 ${large ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3 sm:grid-cols-4'}`}
      >
        {worlds.map((world, index) => (
          <WorldTile
            key={world.id}
            world={world}
            comingSoon={false}
            lang={lang}
            index={index}
            large={large}
            highMotion={highMotion}
            onPlay={onPlay}
          />
        ))}
      </div>
    </section>
  );
}
