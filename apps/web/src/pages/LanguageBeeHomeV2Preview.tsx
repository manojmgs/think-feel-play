// @languagebee-mode
/**
 * LanguageBeeHomeV2Preview.tsx
 *
 * Dev/preview page at /languagebee-v2 for the Phase 1 "Today with Bee" home.
 * Mounts the REAL LanguageBee container with homeVariant="today-with-bee", so a
 * tapped world launches its actual session engine and reuses the existing
 * progress / reflection / results orchestration. Non-breaking: the production
 * default ('classic') home is untouched.
 *
 * URL search params:
 *   ?age=8-10     → age band (default: 5-7)
 *   ?lang=en      → UI language for labels (default: en)
 *   ?name=Aria    → child name for the greeting
 *
 * Never linked in production UI — exists only as a preview seam.
 */
import { LanguageBee } from '@/components/game/languagebee/LanguageBee';
import type { AgeBand } from '@pequemente/shared/types/languagebee';

const AGE_BANDS: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

function paramOr<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export default function LanguageBeeHomeV2Preview() {
  const params = new URLSearchParams(window.location.search);
  const ageBand = paramOr(params.get('age'), AGE_BANDS, '5-7');
  const lang = params.get('lang') ?? 'en';
  const childName = params.get('name') ?? '';

  return (
    <div
      data-testid="lb-home-v2"
      style={{ minHeight: '100vh', background: 'var(--color-bg, #fffdf5)' }}
    >
      {/* No homeVariant prop — exercises the promoted default ('today-with-bee'). */}
      <LanguageBee
        profileId="preview-child"
        childName={childName}
        ageBand={ageBand}
        uiLang={lang}
        onExit={() => window.location.reload()}
      />
    </div>
  );
}
