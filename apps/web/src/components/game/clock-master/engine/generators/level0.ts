import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

/**
 * Level 0 — Time Concepts (foundational).
 * PRD: Before/after, day parts, duration estimation, sequence ordering.
 * AGE_COGNITIVE_PROFILES ages 8-10: TIMELINE max 5-7 steps; MCQ max 5-6 options.
 * Interaction types: MCQ, TIMELINE (represented as ordered MCQ for MVP).
 * No clock face required — these are conceptual questions.
 */
export function createLevel0Questions(): HoraQuestion[] {
  return [
    // T0.1 — Before/after sequence
    questionFactory({
      level: 0,
      difficultyBand: 'easy',
      skillTag: 'time-concept',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Which comes first in the day?',
        hi: 'दिन में पहले क्या आता है?',
      },
      options: [
        { id: 'lunch', label: { en: '🍽️ Lunch', hi: '🍽️ दोपहर का खाना' }, isCorrect: false },
        { id: 'breakfast', label: { en: '🥣 Breakfast', hi: '🥣 सुबह का नाश्ता' }, isCorrect: true },
        { id: 'dinner', label: { en: '🌙 Dinner', hi: '🌙 रात का खाना' }, isCorrect: false },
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
          en: 'Think about when you wake up in the morning. What do you eat first?',
          hi: 'सोचो जब तुम सुबह उठते हो। पहले क्या खाते हो?',
        },
      },
    }),

    // T0.2 — Day parts
    questionFactory({
      level: 0,
      difficultyBand: 'easy',
      skillTag: 'time-concept',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: '3 PM — is that morning, afternoon, or evening?',
        hi: 'दोपहर 3 बजे — यह सुबह है, दोपहर है, या शाम है?',
      },
      options: [
        { id: 'morning', label: { en: '🌅 Morning', hi: '🌅 सुबह' }, isCorrect: false },
        { id: 'afternoon', label: { en: '☀️ Afternoon', hi: '☀️ दोपहर' }, isCorrect: true },
        { id: 'evening', label: { en: '🌇 Evening', hi: '🌇 शाम' }, isCorrect: false },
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
          en: 'Afternoon is from noon (12 PM) until about 6 PM.',
          hi: 'दोपहर 12 बजे से शाम 6 बजे तक होती है।',
        },
      },
    }),

    // T0.3 — Duration estimation (real-world reference, per pedagogy note)
    questionFactory({
      level: 0,
      difficultyBand: 'easy',
      skillTag: 'time-concept',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'About how long does it take to brush your teeth?',
        hi: 'दाँत साफ करने में लगभग कितना समय लगता है?',
      },
      options: [
        { id: '2s', label: { en: '2 seconds', hi: '2 सेकंड' }, isCorrect: false },
        { id: '2min', label: { en: '2 minutes', hi: '2 मिनट' }, isCorrect: true },
        { id: '2hr', label: { en: '2 hours', hi: '2 घंटे' }, isCorrect: false },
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
          en: 'Brushing teeth takes about as long as singing "Happy Birthday" twice!',
          hi: '"हैप्पी बर्थडे" दो बार गाने जितना समय लगता है — यानी लगभग 2 मिनट।',
        },
      },
    }),

    // T0.4 — Duration estimation (longer)
    questionFactory({
      level: 0,
      difficultyBand: 'medium',
      skillTag: 'time-concept',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A school day lasts about how long?',
        hi: 'एक स्कूल दिन लगभग कितने समय का होता है?',
      },
      options: [
        { id: '30min', label: { en: '30 minutes', hi: '30 मिनट' }, isCorrect: false },
        { id: '6hr', label: { en: '6 hours', hi: '6 घंटे' }, isCorrect: true },
        { id: '6days', label: { en: '6 days', hi: '6 दिन' }, isCorrect: false },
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
          en: 'Think: you arrive in the morning and leave in the afternoon. That is several hours.',
          hi: 'सोचो: सुबह आते हो और दोपहर को जाते हो। यानी कई घंटे।',
        },
      },
    }),

    // T0.5 — Sequence ordering (TIMELINE as MCQ: which is the correct order?)
    questionFactory({
      level: 0,
      difficultyBand: 'medium',
      skillTag: 'time-concept',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Put these in the right order: Dinner → School → Sleep → Breakfast. Which comes SECOND?',
        hi: 'इन्हें सही क्रम में लगाओ: रात का खाना → स्कूल → सोना → नाश्ता। दूसरा क्या आएगा?',
      },
      options: [
        { id: 'school', label: { en: '🏫 School', hi: '🏫 स्कूल' }, isCorrect: true },
        { id: 'dinner', label: { en: '🍽️ Dinner', hi: '🍽️ रात का खाना' }, isCorrect: false },
        { id: 'sleep', label: { en: '😴 Sleep', hi: '😴 सोना' }, isCorrect: false },
        { id: 'breakfast', label: { en: '🥣 Breakfast', hi: '🥣 नाश्ता' }, isCorrect: false },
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
          en: 'The correct daily order is: Breakfast → School → Dinner → Sleep. What comes after Breakfast?',
          hi: 'सही क्रम है: नाश्ता → स्कूल → रात का खाना → सोना। नाश्ते के बाद क्या आता है?',
        },
      },
    }),

    // T0.6 — Before/after with times
    questionFactory({
      level: 0,
      difficultyBand: 'hard',
      skillTag: 'time-concept',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Recess ends at 10:30. The next class starts at 10:45. How long is the break between them?',
        hi: 'छुट्टी 10:30 पर खत्म होती है। अगली क्लास 10:45 पर शुरू होती है। बीच में कितनी देर है?',
      },
      options: [
        { id: '5', label: { en: '5 minutes', hi: '5 मिनट' }, isCorrect: false },
        { id: '15', label: { en: '15 minutes', hi: '15 मिनट' }, isCorrect: true },
        { id: '45', label: { en: '45 minutes', hi: '45 मिनट' }, isCorrect: false },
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
          en: '10:30 to 10:45 — count forward: 10:30 → 10:35 → 10:40 → 10:45. That is 3 jumps of 5 minutes.',
          hi: '10:30 से 10:45 तक — आगे गिनो: 10:30 → 10:35 → 10:40 → 10:45। यानी 5-5 के 3 jump = 15 मिनट।',
        },
      },
    }),
  ];
}

