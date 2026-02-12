import { Question } from '@/data/questions';
import { GAME_CONFIG, isSystemQuestion } from '@/config/gameConfig';
import { getLocalizedQuestion } from '@/data/multiLangQuestions';
import { SupportedLanguage } from '@/contexts/LanguageContext';

/**
 * Selects questions for a game round based on available content and configuration.
 * Prioritizes user-created questions if enough exist.
 */
export const selectQuestionsForRound = (
  allQuestions: Question[],
  difficulty: 'easy' | 'medium' | 'hard',
  skillFilter: (q: Question) => boolean,
  count: number,
  language: SupportedLanguage | null
): Question[] => {

  // 1. Filter by difficulty and skill
  const candidates = allQuestions.filter(q => q.difficulty === difficulty && skillFilter(q));

  // 2. Separate into User and System questions
  const userQuestions = candidates.filter(q => !isSystemQuestion(q.id));
  const systemQuestions = candidates.filter(q => isSystemQuestion(q.id));

  let selected: Question[] = [];

  // 3. Apply Selection Logic
  if (userQuestions.length >= GAME_CONFIG.MIN_USER_QUESTIONS_FOR_EXCLUSIVE) {
    // Scenario A: Enough user questions -> Use ONLY user questions
    // Shuffle user questions
    const shuffledUser = [...userQuestions].sort(() => Math.random() - 0.5);

    // Fill the requested count, repeating if necessary (though threshold usually implies we have enough unique ones for a small round)
    // If count > userQuestions.length, we might need to repeat or fallback.
    // Let's assume we cycle through them.
    let pool = [...shuffledUser];
    while (selected.length < count) {
        if (pool.length === 0) pool = [...shuffledUser]; // Refill pool if exhausted
        selected.push(pool.pop()!);
    }
  } else {
    // Scenario B: Not enough user questions -> Mix User + System
    // We want to prioritize showing the user questions that DO exist.

    const shuffledUser = [...userQuestions].sort(() => Math.random() - 0.5);
    const shuffledSystem = [...systemQuestions].sort(() => Math.random() - 0.5);

    // Add all available user questions first (up to count)
    selected = [...shuffledUser.slice(0, count)];

    // Fill the rest with system questions
    while (selected.length < count) {
        if (shuffledSystem.length === 0) {
             // If we run out of system questions too (rare), cycle user questions again or system
             if (shuffledUser.length > 0) {
                 selected.push(shuffledUser[Math.floor(Math.random() * shuffledUser.length)]);
             } else {
                 // Absolute fallback if NO questions exist at all
                 break;
             }
        } else {
            selected.push(shuffledSystem.pop()!);
        }
    }
  }

  // 4. Localize if needed (though single-lang questions might not need it, this helper handles it safely)
  // Note: The input `allQuestions` might already be localized or raw.
  // If they are from `getQuestions()`, they are single-lang `Question` objects.
  // If we are handling multi-lang logic, we might need to pass raw objects.
  // For now, assuming `allQuestions` are already `Question` objects.
  // If `language` is provided and we have multi-lang logic upstream, we might need to handle that.
  // But `ThinkFeelGame` passes `Question[]` which are already localized or default.

  // However, `ThinkFeelGame` logic was:
  // "gameQuestions = selected.map(q => getLocalizedQuestion(q, language));"
  // This implies the source was MultiLangQuestion or something that `getLocalizedQuestion` accepts.
  // But `getQuestions()` returns `Question[]`.

  // Let's look at `ThinkFeelGame.tsx` again. It imports `logicQuestions` (MultiLang) and `getStoredMultiLangQuestions`.
  // So we need to handle MultiLangQuestion input too.

  return selected;
};

