/**
 * LanguageBeeTestHarness.tsx
 *
 * Dev/test-only page at /languagebee-test
 * Mounts a single LanguageBee game in a fixed, deterministic language context so
 * Playwright e2e can verify the cross-language production flow without driving the
 * full FTUE/auth journey.
 *
 * URL search params:
 *   ?game=flashcard      → which game to mount (default: flashcard)
 *   ?learn=es            → TARGET language the child is learning (default: es)
 *   ?support=en          → SUPPORT language for prompts/hints (default: en)
 *   ?age=8-10            → age band (default: 8-10)
 *   ?cefr=A1             → CEFR level (default: A1)
 *   ?sessions=4          → completed-session offset for deterministic pilot coverage
 *
 * Used by e2e/languagebee/en-to-es.spec.ts to assert that an EN-support → ES-learn
 * session shows the English support word with "How do you say" framing and never
 * leaks the Spanish answer into the question.
 *
 * Never linked in production UI — exists only as a test seam.
 */
import { FlashcardGame } from '@/components/game/languagebee/FlashcardGame';
import { MeaningToWordGame } from '@/components/game/languagebee/MeaningToWordGame';
import { SentenceToWordGame } from '@/components/game/languagebee/SentenceToWordGame';
import { EmotionMatchingGame } from '@/components/game/languagebee/EmotionMatchingGame';
import { PronunciationGame } from '@/components/game/languagebee/PronunciationGame';
import { BeeCafeGame } from '@/components/game/languagebee/BeeCafeGame';
import { getPilotStoryId } from '@/components/game/languagebee/domain/pilotConfig';
import type { LanguageSessionKey, TargetLanguage, CEFRLevel, SupportLanguage } from '@/components/game/languagebee/types/languageBeeLanguage';
import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';

const AGE_BANDS: AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];
const TARGETS: TargetLanguage[] = ['en', 'es', 'fr', 'hi'];
const CEFRS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
const GAMES: LanguageGameType[] = ['flashcard', 'meaning-to-word', 'sentence-to-word', 'emotion-matching', 'pronunciation', 'bee-cafe'];

function paramOr<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export default function LanguageBeeTestHarness() {
  const params = new URLSearchParams(window.location.search);

  const learn = paramOr(params.get('learn'), TARGETS, 'es');
  const support = paramOr(params.get('support'), TARGETS, 'en') as SupportLanguage;
  const ageBand = paramOr(params.get('age'), AGE_BANDS, '8-10');
  const cefrLevel = paramOr(params.get('cefr'), CEFRS, 'A1');
  const game = paramOr(params.get('game'), GAMES, 'flashcard');
  const parsedSessions = Number(params.get('sessions') ?? 0);
  const completedSessions =
    Number.isSafeInteger(parsedSessions) && parsedSessions >= 0 ? parsedSessions : 0;

  const sessionKey: LanguageSessionKey = {
    ageBand,
    language: learn,
    cefrLevel,
    supportLanguage: support,
  };

  const gameProps = {
    profileId: 'e2e-harness',
    ageBand,
    sessionKey,
    uiLang: support,
    completedSessions,
    onComplete: () => undefined,
    onExit: () => undefined,
  };

  return (
    <div data-testid="lb-harness" data-game={game} data-learn={learn} data-support={support}>
      {game === 'flashcard' && <FlashcardGame {...gameProps} />}
      {game === 'meaning-to-word' && <MeaningToWordGame {...gameProps} />}
      {game === 'sentence-to-word' && <SentenceToWordGame {...gameProps} />}
      {game === 'emotion-matching' && <EmotionMatchingGame {...gameProps} />}
      {game === 'pronunciation' && <PronunciationGame {...gameProps} />}
      {game === 'bee-cafe' && (
        <BeeCafeGame {...gameProps} pilotStoryId={getPilotStoryId(completedSessions)} />
      )}
    </div>
  );
}
