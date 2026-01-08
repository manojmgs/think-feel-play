import { contentRepository } from '@/services/storage/contentRepository';
import { storageService } from '@/services/storage/storageService';
import { isSystemQuestion } from '@/config/gameConfig';
import { Question } from '@/data/questions';
import { MultiLangQuestion } from '@/data/multiLangQuestions';

const MIGRATION_KEY = 'thinkfeel_migration_v1_cleanup_system_questions';

export const runMigrations = () => {
  const hasRun = storageService.getItem<boolean>(MIGRATION_KEY);
  if (hasRun) {
    console.log('Migration already run: System questions cleanup');
    return;
  }

  console.log('Running migration: Cleaning up system questions from storage...');

  try {
    // 1. Clean up single-language questions
    const storedQuestions = storageService.getItem<Question[]>('thinkfeel_questions');
    if (storedQuestions && Array.isArray(storedQuestions)) {
      const userQuestions = storedQuestions.filter(q => !isSystemQuestion(q.id));
      if (userQuestions.length !== storedQuestions.length) {
        console.log(`Removed ${storedQuestions.length - userQuestions.length} system questions from single-lang storage.`);
        storageService.setItem('thinkfeel_questions', userQuestions);
      }
    }

    // 2. Clean up multi-language questions
    const storedMultiLang = storageService.getItem<MultiLangQuestion[]>('thinkfeel_multilang_questions');
    if (storedMultiLang && Array.isArray(storedMultiLang)) {
      const userMultiLang = storedMultiLang.filter(q => !isSystemQuestion(q.id));
      if (userMultiLang.length !== storedMultiLang.length) {
        console.log(`Removed ${storedMultiLang.length - userMultiLang.length} system questions from multi-lang storage.`);
        storageService.setItem('thinkfeel_multilang_questions', userMultiLang);
      }
    }

    // Mark migration as complete
    storageService.setItem(MIGRATION_KEY, true);
    console.log('Migration complete.');
  } catch (error) {
    console.error('Migration failed:', error);
  }
};

