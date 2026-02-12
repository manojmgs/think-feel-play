// Utility to merge generated placeholders with hand-edited translations
import esManual from './es/consequenceQuestions';
import esGen from './es/consequenceQuestions.generated';

import hiGen from './hi/consequenceQuestions.generated';
import arManual from './ar/consequenceQuestions';
import deManual from './de/consequenceQuestions';

export const mergedConsequenceES = { ...esGen, ...esManual };
export const mergedConsequenceHI = { ...hiGen };
export const mergedConsequenceAR = { ...arManual };
export const mergedConsequenceDE = { ...deManual };

export default {
  es: mergedConsequenceES,
  hi: mergedConsequenceHI,
  ar: mergedConsequenceAR,
  de: mergedConsequenceDE,
};
