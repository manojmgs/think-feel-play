import { storageService } from './storageService';
import { GameSessionRecord } from '@/hooks/useLearningHistory';

const HISTORY_KEY = 'thinkfeel_learning_history';

export const historyRepository = {
  getHistory: (): GameSessionRecord[] => {
    return storageService.getItem<GameSessionRecord[]>(HISTORY_KEY) || [];
  },

  saveHistory: (history: GameSessionRecord[]): void => {
    storageService.setItem(HISTORY_KEY, history);
  }
};

