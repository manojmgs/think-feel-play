import { migrateSingleToMultiLang } from '@/data/multiLangQuestions';
import { TranslationRequestService } from './TranslationRequestService';
import { SupportedLanguage } from '@/contexts/LanguageContext';

/**
 * Run migration from single-lang questions to multi-lang format.
 * This function migrates existing questions and optionally queues translation requests
 * for target languages (machine-translation draft step).
 */
export const runMigrationAndQueueTranslations = (queueLanguages: SupportedLanguage[] = ['es', 'hi']) => {
  const migrated = migrateSingleToMultiLang();
  if (!migrated || migrated.length === 0) {
    console.info('[migrationRunner] No questions migrated');
    return { migratedCount: 0 };
  }

  // Queue translation requests for each migrated question for requested languages
  migrated.forEach(q => {
    queueLanguages.forEach(lang => {
      try {
        TranslationRequestService.requestTranslation(q.id, lang, null, 'system', 'low');
      } catch (e) {
        console.warn('[migrationRunner] Failed to queue translation for', q.id, lang, e);
      }
    });
  });

  console.info(`[migrationRunner] Migrated ${migrated.length} questions and queued translations for ${queueLanguages.join(',')}`);
  return { migratedCount: migrated.length };
};
