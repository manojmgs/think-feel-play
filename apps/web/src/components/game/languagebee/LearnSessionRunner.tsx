// @languagebee-mode
/**
 * LearnSessionRunner — plays a built SR queue, one concept at a time.
 *
 * Each step launches the game component for the queued item's format, focused to
 * exactly that concept (focusWordIds), captures its results, and advances. After
 * the final step it records the whole session through the SRRepository
 * (Decision D3: the Learn tab is the only SR writer).
 */
import { useCallback, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import type { AgeBand, TargetLanguage, LanguageGameResults } from '@pequemente/shared/types/languagebee';
import type { LanguageSessionKey, SupportLanguage } from './types/languageBeeLanguage';
import type { SRConceptResult, SRGameFormat, SRQueueItem } from './types/spacedRepetition';
import { FlashcardGame } from './FlashcardGame';
import { MeaningToWordGame } from './MeaningToWordGame';
import { PronunciationGame } from './PronunciationGame';
import { SentenceToWordGame } from './SentenceToWordGame';
import { srRepository } from './domain/srBootstrap';
import { toSRConceptResults } from './domain/srResultMapper';

type LearnGameComponent = ComponentType<{
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
  sessionKey?: LanguageSessionKey;
  focusWordIds?: readonly string[];
  uiLang?: string;
}>;

const GAME_BY_FORMAT: Record<SRGameFormat, LearnGameComponent> = {
  'flashcard': FlashcardGame,
  'meaning-to-word': MeaningToWordGame,
  'pronunciation': PronunciationGame,
  'sentence-to-word': SentenceToWordGame,
};

interface LearnSessionRunnerProps {
  readonly profileId: string;
  readonly ageBand: AgeBand;
  readonly language: TargetLanguage;
  readonly uiLang: string;
  readonly queue: readonly SRQueueItem[];
  readonly onFinish: (results: SRConceptResult[]) => void;
}

function buildSessionKey(
  item: SRQueueItem,
  ageBand: AgeBand,
  language: TargetLanguage,
  uiLang: string,
): LanguageSessionKey {
  return {
    ageBand,
    language,
    cefrLevel: item.concept.cefrLevel,
    supportLanguage: (uiLang !== language ? uiLang : 'en') as SupportLanguage,
    mode: 'learning',
  };
}

export function LearnSessionRunner({
  profileId,
  ageBand,
  language,
  uiLang,
  queue,
  onFinish,
}: LearnSessionRunnerProps) {
  const [index, setIndex] = useState(0);
  const resultsRef = useRef<SRConceptResult[]>([]);
  const item = queue[index];

  const finish = useCallback(() => {
    void srRepository
      .recordSessionResults(profileId, language, resultsRef.current)
      .finally(() => onFinish(resultsRef.current));
  }, [profileId, language, onFinish]);

  const handleStepComplete = useCallback(
    (gameResults: LanguageGameResults) => {
      resultsRef.current = [
        ...resultsRef.current,
        ...toSRConceptResults(gameResults, {
          language,
          format: item.format,
          stageAtTime: item.srState.stage,
        }),
      ];
      const next = index + 1;
      if (next < queue.length) setIndex(next);
      else finish();
    },
    [index, item, language, queue.length, finish],
  );

  if (!item) return null;

  const Game = GAME_BY_FORMAT[item.format];

  return (
    <Game
      key={index}
      profileId={profileId}
      ageBand={ageBand}
      sessionKey={buildSessionKey(item, ageBand, language, uiLang)}
      focusWordIds={[item.concept.conceptId]}
      uiLang={uiLang}
      onComplete={handleStepComplete}
      onExit={finish}
    />
  );
}
