// @languagebee-mode
/**
 * LanguageBeeLearn — minimal Learn-tab session preview.
 *
 * Builds a spaced-repetition session via the SRRepository (Decision D3: the
 * Learn tab is the ONLY caller of SR) and renders the planned queue. Words are
 * sourced from authored content through the LangWord→Concept adapter, so no
 * separate concept dataset is needed.
 *
 * Scope: this slice shows the session Bee has planned (reviews + new words). The
 * playable per-item runner that maps SRQueueItem → game components is a later
 * slice; nothing here records SR results yet.
 */
import { useEffect, useState } from 'react';
import type { AgeBand, TargetLanguage } from '@pequemente/shared/types/languagebee';
import { CEFR_LEVELS_ORDER } from './types/languageBeeLanguage';
import { getWordsByTarget } from './data/words';
import { langWordsToConcepts } from './domain/conceptAdapter';
import { srRepository } from './domain/srBootstrap';
import type { BuildSessionQueueOutput } from './engine/SREngine';
import { tUI } from './i18n/i18n';

interface LanguageBeeLearnProps {
  readonly profileId: string;
  readonly ageBand: AgeBand;
  /** Target language the child is learning. */
  readonly language: TargetLanguage;
  readonly uiLang: string;
}

/** Gather every age-accessible concept for the language across CEFR levels. */
function collectConcepts(language: TargetLanguage, ageBand: AgeBand) {
  const words = CEFR_LEVELS_ORDER.flatMap(level => getWordsByTarget(language, level, ageBand));
  return langWordsToConcepts(words);
}

export function LanguageBeeLearn({ profileId, ageBand, language, uiLang }: LanguageBeeLearnProps) {
  const [session, setSession] = useState<BuildSessionQueueOutput | null>(null);

  useEffect(() => {
    let active = true;
    const concepts = collectConcepts(language, ageBand);
    void srRepository
      .buildSession(profileId, ageBand, language, concepts)
      .then(result => { if (active) setSession(result); });
    return () => { active = false; };
  }, [profileId, ageBand, language]);

  if (!session) {
    return <p style={styles.status}>{tUI('learnBuilding', uiLang)}</p>;
  }

  const { queue, summary } = session;

  return (
    <section data-testid="lb-learn" style={styles.wrap}>
      <h1 style={styles.title}>{tUI('learnTitle', uiLang)}</h1>

      {queue.length === 0 ? (
        <p style={styles.status}>{tUI('learnEmpty', uiLang)}</p>
      ) : (
        <>
          <p style={styles.summary}>
            {summary.reviewCount > 0 && `${summary.reviewCount} ${tUI('learnReviewsLabel', uiLang)}`}
            {summary.reviewCount > 0 && summary.newCount > 0 && ' · '}
            {summary.newCount > 0 && `${summary.newCount} ${tUI('learnNewLabel', uiLang)}`}
          </p>
          <ul style={styles.list}>
            {queue.map((item, i) => {
              const entry = item.concept.languages[language];
              const isReview = item.reason === 'review';
              return (
                <li key={`${item.concept.conceptId}-${i}`} style={styles.item}>
                  <span style={styles.emoji}>{item.concept.emoji ?? '🐝'}</span>
                  <span style={styles.word}>{entry?.word ?? item.concept.conceptId}</span>
                  <span style={isReview ? styles.badgeReview : styles.badgeNew}>
                    {tUI(isReview ? 'learnReason_review' : 'learnReason_new', uiLang)}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: { maxWidth: 560, margin: '0 auto', padding: '24px 16px' },
  title: { fontSize: 24, fontWeight: 700, color: '#1f7a4d', marginBottom: 12 },
  status: { textAlign: 'center', color: '#6b7280', padding: '48px 16px', fontSize: 18 },
  summary: { color: '#4b5563', fontSize: 16, marginBottom: 16 },
  list: { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  item: {
    display: 'flex', alignItems: 'center', gap: 12,
    background: '#fff', borderRadius: 14, padding: '12px 16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  },
  emoji: { fontSize: 26 },
  word: { flex: 1, fontSize: 18, fontWeight: 600, color: '#111827' },
  badgeReview: {
    fontSize: 13, fontWeight: 600, color: '#9a6700',
    background: '#fff4d6', borderRadius: 999, padding: '4px 10px',
  },
  badgeNew: {
    fontSize: 13, fontWeight: 600, color: '#1f7a4d',
    background: '#dcf5e7', borderRadius: 999, padding: '4px 10px',
  },
};
