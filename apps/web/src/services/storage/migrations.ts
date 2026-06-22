import { storageService } from '@/services/storage/storageService';
import { isSystemQuestion } from '@/config/gameConfig';
import { Question } from '@/data/questions';
import { MultiLangQuestion } from '@/data/multiLangQuestions';

const MIGRATION_KEY = 'thinkfeel_migration_v1_cleanup_system_questions';
const MIGRATION_RUN_GUARD = '__pequemente_migration_guard_v1';

export const runMigrations = () => {
  // Avoid repeating logs/work if called multiple times in dev/HMR.
  if (typeof window !== 'undefined') {
    const w = window as unknown as Record<string, unknown>;
    if (w[MIGRATION_RUN_GUARD]) return;
    w[MIGRATION_RUN_GUARD] = true;
  }

  // If localStorage is blocked (Tracking Prevention), storageService.getItem will log.
  // In that case we just skip migrations silently; app can still run with in-memory defaults.
  const hasRun = storageService.getItem<boolean>(MIGRATION_KEY);
  if (hasRun) {
    // Important: don't spam console on every hot reload / mount.
    return;
  }

  try {
    // 1. Clean up single-language questions
    const storedQuestions = storageService.getItem<Question[]>('thinkfeel_questions');
    if (storedQuestions && Array.isArray(storedQuestions)) {
      const userQuestions = storedQuestions.filter(q => !isSystemQuestion(q.id));
      if (userQuestions.length !== storedQuestions.length) {
        storageService.setItem('thinkfeel_questions', userQuestions);
      }
    }

    // 2. Clean up multi-language questions
    const storedMultiLang = storageService.getItem<MultiLangQuestion[]>('thinkfeel_multilang_questions');
    if (storedMultiLang && Array.isArray(storedMultiLang)) {
      const userMultiLang = storedMultiLang.filter(q => !isSystemQuestion(q.id));
      if (userMultiLang.length !== storedMultiLang.length) {
        storageService.setItem('thinkfeel_multilang_questions', userMultiLang);
      }
    }

    // Mark migration as complete
    storageService.setItem(MIGRATION_KEY, true);
  } catch {
    // Swallow migration errors. Storage may be unavailable in some browsers/privacy modes.
  }
};
