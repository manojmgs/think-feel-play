import { questionFactory } from '../questionFactory';
import { generateSpanishPhrases } from '../../i18n/timePhrasing.es';
import { generateEnglishPhrases } from '../../i18n/timePhrasing.en';
import type { HoraQuestion } from '../../types/core';

export function createLevel2Questions(): HoraQuestion[] {
  const threeFifteen = generateSpanishPhrases({ hours: 3, minutes: 15, seconds: 0 });
  const threeThirty = generateSpanishPhrases({ hours: 3, minutes: 30, seconds: 0 });
  const fourFortyFive = generateSpanishPhrases({ hours: 4, minutes: 45, seconds: 0 });
  const english315 = generateEnglishPhrases({ hours: 3, minutes: 15, seconds: 0 });

  return [
    questionFactory({
      level: 2,
      difficultyBand: 'easy',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to half past 3.',
        hi: 'घड़ी को 3 बजकर 30 मिनट पर सेट करो।',
      },
      canonicalTime: { hours: 3, minutes: 30, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'Half past means the long hand points to 6.',
          hi: 'आधा मतलब लंबा हाथ 6 पर होता है।',
        },
        highlightHand: 'minute',
      },
    }),
    questionFactory({
      level: 2,
      difficultyBand: 'medium',
      skillTag: 'spanish-phrase-understand',
      interactionType: 'MATCH',
      localizedPrompt: {
        en: `Match 3:15 with the Spanish phrase. English help: ${english315.conversational}.`,
        hi: `3:15 को सही स्पैनिश वाक्य से मिलाओ। English help: ${english315.conversational}.`,
      },
      canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
      options: [
        { id: 'correct-conv', label: { en: threeFifteen.conversational, hi: threeFifteen.conversational }, isCorrect: true },
        { id: 'half', label: { en: threeThirty.conversational, hi: threeThirty.conversational }, isCorrect: false },
        { id: 'quarter-to', label: { en: fourFortyFive.conversational, hi: fourFortyFive.conversational }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: true,
        acceptBothSpanishFormats: true,
      },
      support: {
        hint: {
          en: `3:15 can be ${threeFifteen.conversational} or ${threeFifteen.numeric}.`,
          hi: `3:15 को ${threeFifteen.conversational} या ${threeFifteen.numeric} कह सकते हैं।`,
        },
      },
    }),
    questionFactory({
      level: 2,
      difficultyBand: 'medium',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to quarter to 5.',
        hi: 'घड़ी को 5 बजने में पंद्रह मिनट कम पर सेट करो।',
      },
      canonicalTime: { hours: 4, minutes: 45, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'Quarter to 5 means 4:45. The long hand points to 9.',
          hi: '5 बजने में चौथाई मतलब 4:45। लंबा हाथ 9 पर होगा।',
        },
        highlightHand: 'both',
      },
    }),
    questionFactory({
      level: 2,
      difficultyBand: 'easy',
      skillTag: 'spanish-phrase-understand',
      interactionType: 'MATCH',
      localizedPrompt: {
        en: 'Which Spanish phrase also means 3:15?',
        hi: 'कौन सा स्पैनिश वाक्य भी 3:15 का मतलब देता है?',
      },
      canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
      options: [
        { id: 'conv', label: { en: threeFifteen.conversational, hi: threeFifteen.conversational }, isCorrect: true },
        { id: 'numeric', label: { en: threeFifteen.numeric, hi: threeFifteen.numeric }, isCorrect: true },
        { id: 'wrong', label: { en: threeThirty.numeric, hi: threeThirty.numeric }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: true,
        acceptBothSpanishFormats: true,
      },
      support: {
        hint: {
          en: 'Spanish can say the same time in two correct ways.',
          hi: 'स्पैनिश में एक ही समय को दो सही तरीकों से कहा जा सकता है।',
        },
      },
    }),
  ];
}

