import { storageService } from './storageService';
import { Question, GameSettings, defaultQuestions, defaultGameSettings } from '@/data/questions';
import { MultiLangQuestion, sampleMultiLangQuestions } from '@/data/multiLangQuestions';
import { isSystemQuestion } from '@/config/gameConfig';

const QUESTIONS_KEY = 'thinkfeel_questions';
const SETTINGS_KEY = 'thinkfeel_settings';
const MULTI_LANG_QUESTIONS_KEY = 'thinkfeel_multilang_questions';

export const contentRepository = {
  getQuestions: (): Question[] => {
    // Get user questions from storage
    const storedQuestions = storageService.getItem<Question[]>(QUESTIONS_KEY) || [];

    // Filter out any system questions that might have been accidentally saved
    const userQuestions = storedQuestions.filter(q => !isSystemQuestion(q.id));

    // Return merged list: System Defaults + User Custom
    return [...defaultQuestions, ...userQuestions];
  },

  saveQuestions: (questions: Question[]): void => {
    // Only save user questions to storage
    const userQuestions = questions.filter(q => !isSystemQuestion(q.id));
    storageService.setItem(QUESTIONS_KEY, userQuestions);
  },

  getSettings: (): GameSettings => {
    return storageService.getItem<GameSettings>(SETTINGS_KEY) || defaultGameSettings;
  },

  saveSettings: (settings: GameSettings): void => {
    storageService.setItem(SETTINGS_KEY, settings);
  },

  getMultiLangQuestions: (): MultiLangQuestion[] => {
    const storedQuestions = storageService.getItem<MultiLangQuestion[]>(MULTI_LANG_QUESTIONS_KEY) || [];
    const userQuestions = storedQuestions.filter(q => !isSystemQuestion(q.id));
    return [...sampleMultiLangQuestions, ...userQuestions];
  },

  saveMultiLangQuestions: (questions: MultiLangQuestion[]): void => {
    const userQuestions = questions.filter(q => !isSystemQuestion(q.id));
    storageService.setItem(MULTI_LANG_QUESTIONS_KEY, userQuestions);
  }
};
