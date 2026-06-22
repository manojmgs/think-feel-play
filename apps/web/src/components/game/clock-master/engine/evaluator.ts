import { getHourDifference, getMinuteDifference, isWithinTolerance, normalizeHours24, serializeAnswerTime } from '../clock/timeMath';
import { fromRoman, isRomanSwapPair } from '../clock/roman';
import { parseSpanishTimePhrase } from '../i18n/timeParsing.es';
import type { ErrorSubType, EvaluationResult, HoraAnswer, HoraQuestion, LocalizedText, TimeModel } from '../types/core';

const SUPPORT_MESSAGES: Record<string, LocalizedText> = {
  perfect: {
    en: 'Great effort! You got it.',
    hi: 'बहुत बढ़िया मेहनत! सही हो गया।',
  },
  minuteRight: {
    en: 'Great effort! Your minutes are right—now look at the short hand.',
    hi: 'बहुत अच्छी कोशिश! मिनट सही हैं—अब छोटे हाथ को देखो।',
  },
  hourRight: {
    en: "Nice try—your hour is right. Let's count the minutes together.",
    hi: 'अच्छी कोशिश—घंटा सही है। अब मिनट साथ में गिनते हैं।',
  },
  secondWrong: {
    en: 'Hour and minute are right! Now count the small ticks for the second hand.',
    hi: 'घंटा और मिनट सही हैं! अब सेकंड हाथ के लिए छोटे टिक गिनो।',
  },
  close: {
    en: 'You are close. Let’s try another way.',
    hi: 'तुम बहुत करीब हो। चलो एक और तरीका आज़माते हैं।',
  },
  choice: {
    en: 'Nice try—look again and choose the idea that matches the clock best.',
    hi: 'अच्छी कोशिश—फिर से देखो और घड़ी से मिलता सही विचार चुनो।',
  },
};

function getExpectedAnswerLabel(question: HoraQuestion): string {
  if (question.canonicalTime) {
    return serializeAnswerTime(question.canonicalTime);
  }

  const correct = question.options?.find((option) => option.isCorrect);
  return correct?.label.en ?? '';
}

function classifyTimeError(expected: TimeModel, actual: TimeModel): ErrorSubType | undefined {
  const minuteDifference = getMinuteDifference(expected, actual);
  const expectedHour = normalizeHours24(expected.hours) % 12;
  const actualHour = normalizeHours24(actual.hours) % 12;

  if (minuteDifference > 0) {
    return minuteDifference % 5 === 0 ? 'minute_off_by_5' : 'minute_off_by_1';
  }

  if (expectedHour !== actualHour) {
    if ((expectedHour + 11) % 12 === actualHour) {
      return expected.minutes >= 45 ? 'between_numbers_misread' : 'hour_lagging';
    }
    if ((expectedHour + 1) % 12 === actualHour) {
      return 'hour_ahead';
    }
  }

  return undefined;
}

/**
 * Classifies a second-hand error (Level 9).
 * Returns second_off_by_5 when the error aligns with a 5-second mark,
 * second_off_by_1 for small offsets, second_hand_confusion when the wrong
 * hand was moved (minutes and hours are correct but seconds are wildly off).
 */
function classifySecondError(expected: TimeModel, actual: TimeModel): ErrorSubType {
  const expSec = ((expected.seconds % 60) + 60) % 60;
  const actSec = ((actual.seconds % 60) + 60) % 60;
  const diff = Math.min(Math.abs(expSec - actSec), 60 - Math.abs(expSec - actSec));

  // If the hour and minute are correctly set but seconds are badly off,
  // the child likely forgot about the second hand entirely.
  const hourDiff = getHourDifference(expected, actual);
  const minDiff  = getMinuteDifference(expected, actual);
  if (hourDiff === 0 && minDiff === 0 && diff > 20) {
    return 'second_hand_confusion';
  }
  return diff % 5 === 0 ? 'second_off_by_5' : 'second_off_by_1';
}

function evaluateTimeAnswer(question: HoraQuestion, answerTime: TimeModel): EvaluationResult {
  const expected = question.canonicalTime ?? { hours: 0, minutes: 0, seconds: 0 };
  const tolerance = question.toleranceRule?.minuteTolerance ?? 0;

  const hourCorrect = getHourDifference(expected, answerTime) <= (question.toleranceRule?.hourTolerance ?? 0);
  const minuteCorrect = isWithinTolerance(expected, answerTime, tolerance);

  // Second evaluation (Level 9+): tolerance is ±2 seconds when checkSecond is true
  const expSec = ((expected.seconds % 60) + 60) % 60;
  const actSec = ((answerTime.seconds % 60) + 60) % 60;
  const secDiff = Math.min(Math.abs(expSec - actSec), 60 - Math.abs(expSec - actSec));
  const secondCorrect = !question.evaluationConfig.checkSecond || secDiff <= 2;

  const correct = (!question.evaluationConfig.checkHour || hourCorrect)
    && (!question.evaluationConfig.checkMinute || minuteCorrect)
    && secondCorrect;

  let supportMessage: LocalizedText = SUPPORT_MESSAGES.close;
  if (correct) {
    supportMessage = SUPPORT_MESSAGES.perfect;
  } else if (minuteCorrect && !hourCorrect) {
    supportMessage = SUPPORT_MESSAGES.minuteRight;
  } else if (hourCorrect && !minuteCorrect) {
    supportMessage = SUPPORT_MESSAGES.hourRight;
  } else if (!secondCorrect && hourCorrect && minuteCorrect) {
    supportMessage = SUPPORT_MESSAGES.secondWrong;
  }

  // Classify error
  let errorSubType: ErrorSubType | undefined;
  if (!correct) {
    if (question.evaluationConfig.checkSecond && !secondCorrect) {
      errorSubType = classifySecondError(expected, answerTime);
    } else {
      errorSubType = classifyTimeError(expected, answerTime);
    }
  }

  return {
    qualityRank: correct ? 0 : 3,
    correct,
    hourCorrect,
    minuteCorrect,
    secondCorrect,
    formatCorrect: true,
    skillTag: question.skillTag,
    errorSubType,
    partialCorrect: !correct && (hourCorrect || minuteCorrect || secondCorrect),
    supportMessage,
  };
}

function classifyChoiceError(question: HoraQuestion, selectedId: string): ErrorSubType {
  // Level 6 Roman numeral questions: detect classic swap confusion (IV↔VI, IX↔XI)
  if (question.skillTag === 'roman-read' && question.canonicalTime) {
    const expectedHour = normalizeHours24(question.canonicalTime.hours) % 12 || 12;
    const selectedArabic = fromRoman(selectedId);
    if (selectedArabic !== null && isRomanSwapPair(expectedHour, selectedArabic)) {
      return 'roman_swap';
    }
    // Also check: selected option label might be the roman string itself (e.g. option id = 'IV')
    const correctOption = question.options?.find((o) => o.isCorrect);
    const correctArabic = correctOption ? fromRoman(correctOption.id) : null;
    const selectedArabicFromId = fromRoman(selectedId);
    if (correctArabic !== null && selectedArabicFromId !== null && isRomanSwapPair(correctArabic, selectedArabicFromId)) {
      return 'roman_swap';
    }
  }
  return 'format_confusion';
}

function evaluateChoiceAnswer(question: HoraQuestion, optionId: string): EvaluationResult {
  const selected = question.options?.find((option) => option.id === optionId);
  const correct = Boolean(selected?.isCorrect);

  return {
    qualityRank: correct ? 0 : 3,
    correct,
    hourCorrect: correct,
    minuteCorrect: correct,
    secondCorrect: true,
    formatCorrect: correct,
    skillTag: question.skillTag,
    partialCorrect: false,
    errorSubType: correct ? undefined : classifyChoiceError(question, optionId),
    supportMessage: correct ? SUPPORT_MESSAGES.perfect : SUPPORT_MESSAGES.choice,
  };
}

function evaluatePhraseAnswer(question: HoraQuestion, value: string): EvaluationResult {
  const parsed = parseSpanishTimePhrase(value);
  const expected = question.canonicalTime;
  const formatCorrect = Boolean(parsed);

  if (!parsed || !expected) {
    return {
      qualityRank: 3,
      correct: false,
      hourCorrect: false,
      minuteCorrect: false,
      secondCorrect: true,
      formatCorrect,
      skillTag: question.skillTag,
      partialCorrect: false,
      errorSubType: 'format_confusion',
      supportMessage: SUPPORT_MESSAGES.choice,
    };
  }

  const hourCorrect = getHourDifference(expected, parsed) === 0;
  const minuteCorrect = getMinuteDifference(expected, parsed) === 0;
  const correct = hourCorrect && minuteCorrect;

  return {
    qualityRank: correct ? 0 : 3,
    correct,
    hourCorrect,
    minuteCorrect,
    secondCorrect: true,
    formatCorrect,
    skillTag: question.skillTag,
    partialCorrect: !correct && (hourCorrect || minuteCorrect),
    errorSubType: correct ? undefined : classifyTimeError(expected, parsed) ?? 'direction_confusion',
    supportMessage: correct ? SUPPORT_MESSAGES.perfect : SUPPORT_MESSAGES.close,
  };
}

export function evaluateAnswer(question: HoraQuestion, answer: HoraAnswer): EvaluationResult {
  if (answer.type === 'time') {
    return evaluateTimeAnswer(question, answer.value);
  }

  if (answer.type === 'choice') {
    return evaluateChoiceAnswer(question, answer.optionId);
  }

  return evaluatePhraseAnswer(question, answer.value);
}

export function answerToStorageValue(answer: HoraAnswer): string {
  if (answer.type === 'time') return serializeAnswerTime(answer.value);
  if (answer.type === 'choice') return answer.optionId;
  return answer.value;
}

export function expectedAnswerToStorageValue(question: HoraQuestion): string {
  return getExpectedAnswerLabel(question);
}

