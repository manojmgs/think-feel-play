import { TARGET_LANGUAGE_CODES, type LangWord } from '../types/languageBeeLanguage';

export function formatWordForLanguage(word: LangWord, language: string): string | undefined {
  const targetLanguage = TARGET_LANGUAGE_CODES.find((code) => code === language);
  if (!targetLanguage) return undefined;

  const translation = word.translations[targetLanguage];
  const text = word.language === targetLanguage ? word.target.word : translation?.word;
  if (!text) return undefined;

  const article = targetLanguage === 'es'
    ? word.language === 'es' ? word.target.article : translation?.article
    : undefined;
  return article ? `${article} ${text}` : text;
}
