import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

/**
 * Level 5 — Digital time reading, analog↔digital, 12h/24h.
 * Focus error subtypes: format_confusion, am_pm_swap, leading_zero_omit
 */
export function createLevel5Questions(mode: 'kids' | 'challenge'): HoraQuestion[] {
  const questions: HoraQuestion[] = [
    // Q1 — Easy: read digital display
    questionFactory({
      level: 5,
      difficultyBand: 'easy',
      skillTag: 'digital-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A digital clock shows 09:05. How do you say this time?',
        hi: 'एक डिजिटल घड़ी 09:05 दिखाती है। यह समय कैसे बोलते हैं?',
      },
      canonicalTime: { hours: 9, minutes: 5, seconds: 0 },
      options: [
        { id: 'a', label: { en: 'Nine o\'clock five', hi: 'नौ बजकर पाँच मिनट' }, isCorrect: true },
        { id: 'b', label: { en: 'Nine fifty', hi: 'नौ पचास' }, isCorrect: false },
        { id: 'c', label: { en: 'Zero nine zero five', hi: 'शून्य नौ शून्य पाँच' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: '09:05 → the leading zero just fills the display. Read it as "nine oh five".',
          hi: '09:05 में शुरू का शून्य सिर्फ डिस्प्ले भरता है। इसे "नौ बजकर पाँच मिनट" पढ़ो।',
        },
      },
    }),

    // Q2 — Easy: leading zeros emphasis
    questionFactory({
      level: 5,
      difficultyBand: 'easy',
      skillTag: 'digital-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Which digital display is written correctly for "six minutes past three"?',
        hi: '"तीन बजकर छह मिनट" के लिए कौन सा डिजिटल डिस्प्ले सही है?',
      },
      canonicalTime: { hours: 3, minutes: 6, seconds: 0 },
      options: [
        { id: 'a', label: { en: '3:6', hi: '3:6' }, isCorrect: false },
        { id: 'b', label: { en: '03:06', hi: '03:06' }, isCorrect: true },
        { id: 'c', label: { en: '3:06', hi: '3:06' }, isCorrect: true },
        { id: 'd', label: { en: '30:6', hi: '30:6' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'Minutes always use two digits on a digital clock: 06 not 6.',
          hi: 'डिजिटल घड़ी पर मिनट हमेशा दो अंकों में होते हैं: 06 न कि 6।',
        },
      },
    }),

    // Q3 — Medium: match analog to digital (MATCH via MCQ)
    questionFactory({
      level: 5,
      difficultyBand: 'medium',
      skillTag: 'analog-digital-convert',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the analog clock to match 07:42.',
        hi: 'एनालॉग घड़ी को 07:42 से मिलाओ।',
      },
      canonicalTime: { hours: 7, minutes: 42, seconds: 0 },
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
          en: '42 minutes: count 8 five-minute marks (=40) then 2 extra ticks.',
          hi: '42 मिनट: 8 पाँच-मिनट के निशान (=40) फिर 2 अलग निशान।',
        },
        highlightHand: 'both',
      },
    }),

    // Q4 — Medium: digital to analog match (read from shown time)
    questionFactory({
      level: 5,
      difficultyBand: 'medium',
      skillTag: 'digital-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A clock shows the hands at 10:08. Which digital display is correct?',
        hi: 'एक घड़ी की सुइयाँ 10:08 दिखाती हैं। कौन सा डिजिटल डिस्प्ले सही है?',
      },
      canonicalTime: { hours: 10, minutes: 8, seconds: 0 },
      options: [
        { id: 'a', label: { en: '10:08', hi: '10:08' }, isCorrect: true },
        { id: 'b', label: { en: '10:8', hi: '10:8' }, isCorrect: false },
        { id: 'c', label: { en: '10:80', hi: '10:80' }, isCorrect: false },
        { id: 'd', label: { en: '1:08', hi: '1:08' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'Single-digit minutes always need a leading zero: 08 not 8.',
          hi: 'एक अंक वाले मिनट में हमेशा शुरू में शून्य लगाते हैं: 08 न कि 8।',
        },
      },
    }),
  ];

  // Q5 — Challenge mode only: 24-hour conversion
  if (mode === 'challenge') {
    questions.push(
      questionFactory({
        level: 5,
        difficultyBand: 'hard',
        skillTag: 'digital-read',
        interactionType: 'MCQ',
        localizedPrompt: {
          en: 'A 24-hour clock shows 14:30. What is this in 12-hour time?',
          hi: '24-घंटे की घड़ी 14:30 दिखाती है। 12-घंटे के समय में यह क्या है?',
        },
        canonicalTime: { hours: 14, minutes: 30, seconds: 0 },
        options: [
          { id: 'a', label: { en: '2:30 AM', hi: '2:30 सुबह' }, isCorrect: false },
          { id: 'b', label: { en: '2:30 PM', hi: '2:30 दोपहर' }, isCorrect: true },
          { id: 'c', label: { en: '4:30 PM', hi: '4:30 शाम' }, isCorrect: false },
          { id: 'd', label: { en: '14:30 AM', hi: '14:30 सुबह' }, isCorrect: false },
        ],
        evaluationConfig: {
          checkHour: false,
          checkMinute: false,
          checkSecond: false,
          checkFormat: true,
          acceptBothSpanishFormats: false,
        },
        support: {
          hint: {
            en: 'For 24h → 12h: subtract 12 from any hour > 12, and add PM. 14 - 12 = 2 PM.',
            hi: '24h → 12h: 12 से ज़्यादा घंटे में से 12 घटाओ और PM जोड़ो। 14 - 12 = 2 PM।',
          },
        },
      }),
    );

    questions.push(
      questionFactory({
        level: 5,
        difficultyBand: 'hard',
        skillTag: 'digital-read',
        interactionType: 'MCQ',
        localizedPrompt: {
          en: 'Convert 8:45 PM to 24-hour format.',
          hi: '8:45 PM को 24-घंटे के फॉर्मेट में बदलो।',
        },
        canonicalTime: { hours: 20, minutes: 45, seconds: 0 },
        options: [
          { id: 'a', label: { en: '08:45', hi: '08:45' }, isCorrect: false },
          { id: 'b', label: { en: '18:45', hi: '18:45' }, isCorrect: false },
          { id: 'c', label: { en: '20:45', hi: '20:45' }, isCorrect: true },
          { id: 'd', label: { en: '08:55', hi: '08:55' }, isCorrect: false },
        ],
        evaluationConfig: {
          checkHour: false,
          checkMinute: false,
          checkSecond: false,
          checkFormat: true,
          acceptBothSpanishFormats: false,
        },
        support: {
          hint: {
            en: 'For PM → 24h: add 12 to hours. 8 + 12 = 20.',
            hi: 'PM → 24h: घंटों में 12 जोड़ो। 8 + 12 = 20।',
          },
        },
      }),
    );
  } else {
    // Kids mode: simpler AM/PM awareness instead of 24h
    questions.push(
      questionFactory({
        level: 5,
        difficultyBand: 'medium',
        skillTag: 'digital-read',
        interactionType: 'MCQ',
        localizedPrompt: {
          en: 'School starts at 8:00 in the morning. Is that AM or PM?',
          hi: 'स्कूल सुबह 8:00 बजे शुरू होता है। यह AM है या PM?',
        },
        canonicalTime: { hours: 8, minutes: 0, seconds: 0 },
        options: [
          { id: 'a', label: { en: 'AM (morning)', hi: 'AM (सुबह)' }, isCorrect: true },
          { id: 'b', label: { en: 'PM (afternoon/evening)', hi: 'PM (दोपहर/शाम)' }, isCorrect: false },
        ],
        evaluationConfig: {
          checkHour: false,
          checkMinute: false,
          checkSecond: false,
          checkFormat: true,
          acceptBothSpanishFormats: false,
        },
        support: {
          hint: {
            en: 'AM = before noon (midnight to 12 noon). Morning is AM.',
            hi: 'AM = दोपहर से पहले (रात 12 से दोपहर 12 तक)। सुबह AM होती है।',
          },
        },
      }),
    );
  }

  return questions;
}

