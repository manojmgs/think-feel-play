// @languagebee-mode
/**
 * LanguageBeeLearnPreview.tsx
 *
 * Dev/preview page at /languagebee-learn for the Learn tab (spaced repetition).
 * Mounts LanguageBeeLearn, which builds a real SR session via SRRepository and
 * renders the planned queue. Never linked in production UI — a preview seam only.
 *
 * URL search params:
 *   ?age=8-10    → age band (default: 5-7)
 *   ?lang=es     → target language being learned (default: en)
 *   ?ui=en       → UI language for labels (default: lang)
 *   ?profile=... → profile id (default: preview-child)
 */
import { LanguageBeeLearn } from '@/components/game/languagebee/LanguageBeeLearn';
import type { AgeBand, TargetLanguage } from '@pequemente/shared/types/languagebee';

const AGE_BANDS: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];
const LANGUAGES: TargetLanguage[] = ['en', 'es', 'fr', 'de', 'hi', 'ar'];

function paramOr<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export default function LanguageBeeLearnPreview() {
  const params = new URLSearchParams(window.location.search);
  const ageBand = paramOr(params.get('age'), AGE_BANDS, '5-7');
  const language = paramOr(params.get('lang'), LANGUAGES, 'en');
  const uiLang = params.get('ui') ?? language;
  const profileId = params.get('profile') ?? 'preview-child';

  return (
    <div
      data-testid="lb-learn-page"
      style={{ minHeight: '100vh', background: 'var(--color-bg, #fffdf5)' }}
    >
      <LanguageBeeLearn
        profileId={profileId}
        ageBand={ageBand}
        language={language}
        uiLang={uiLang}
      />
    </div>
  );
}
