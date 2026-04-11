/**
 * Clock Master — Level 11: DST Explorer (Daylight Saving Time)
 *
 * CONSEQUENCE-BASED: Child drags clock hands to the DST-adjusted time.
 * InteractionType: DRAG_CLOCK (not MCQ — Commandment #1 compliant).
 *
 * Question types:
 * 1. "It's 2:00 AM and clocks spring forward. Drag the clock to show the new time." → 3:00
 * 2. "City X is UTC+N. In summer, DST adds +1. If UTC is HH:00, set the local time." → DRAG
 */

import type { ClockMasterQuestion, LocalizedText, TimeModel } from '../../types/core';
import { CITIES, getCityName } from '../data/worldClockData';

function pad2(n: number): string {
  return String(((n % 24) + 24) % 24).padStart(2, '0');
}

/**
 * Spring/Fall scenario: child must set the clock to the adjusted time.
 * "It's 2:00 AM and clocks spring forward. What does the clock show now?"
 * Child drags hands to 3:00 AM.
 */
function buildSpringFallDragQuestion(index: number): ClockMasterQuestion {
  const dstCities = CITIES.filter(c => c.observesDST);
  const city = dstCities[index % dstCities.length];
  const cityEn = getCityName(city, 'en');
  const cityHi = getCityName(city, 'hi');
  const isSpring = index % 2 === 0;

  // Before DST change it's 2:00 AM
  const beforeHour = 2;
  // Spring forward: 2→3 (skip ahead). Fall back: 2→1 (go back).
  const afterHour = isSpring ? 3 : 1;

  const prompt: LocalizedText = {
    en: isSpring
      ? `In ${cityEn}, it's 2:00 AM and clocks "spring forward." Drag the clock to show the new time.`
      : `In ${cityEn}, it's 2:00 AM and clocks "fall back." Drag the clock to show the new time.`,
    es: isSpring
      ? `En ${getCityName(city, 'es')}, son las 2:00 AM y los relojes "adelantan." Arrastra las manecillas para mostrar la nueva hora.`
      : `En ${getCityName(city, 'es')}, son las 2:00 AM y los relojes "atrasan." Arrastra las manecillas para mostrar la nueva hora.`,
    hi: isSpring
      ? `${cityHi} में रात 2:00 बजे हैं और घड़ी "आगे बढ़ती है।" नया समय दिखाने के लिए सुइयाँ खींचो।`
      : `${cityHi} में रात 2:00 बजे हैं और घड़ी "पीछे जाती है।" नया समय दिखाने के लिए सुइयाँ खींचो।`,
  };

  return {
    id: `l11-sf-${index}-${city.id}`,
    level: 11,
    difficultyBand: 'medium',
    skillTag: 'dst-awareness',
    interactionType: 'DRAG_CLOCK',
    localizedPrompt: prompt,
    canonicalTime: { hours: afterHour, minutes: 0, seconds: 0 } as TimeModel,
    cityId: city.id,
    toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
    evaluationConfig: {
      checkHour: true,
      checkMinute: true,
      checkSecond: false,
      checkFormat: false,
      acceptBothTimeFormats: true,
    },
    support: {
      hint: {
        en: isSpring
          ? 'Spring Forward: 2 AM jumps to 3 AM. The clock skips one hour ahead!'
          : 'Fall Back: 2 AM goes back to 1 AM. The clock repeats one hour!',
        hi: isSpring
          ? 'स्प्रिंग फॉरवर्ड: 2 बजे से 3 बजे हो जाते हैं। घड़ी एक घंटा आगे कूदती है!'
          : 'फॉल बैक: 2 बजे वापस 1 बजे हो जाते हैं। घड़ी एक घंटा दोहराती है!',
      },
      highlightHand: 'hour',
    },
    display: {
      digital12: `${pad2(afterHour)}:00`,
      digital24: `${pad2(afterHour)}:00`,
    },
  };
}

/**
 * DST offset scenario: given UTC time + city with DST active,
 * child drags clock to show the correct local time.
 */
function buildDSTOffsetDragQuestion(index: number): ClockMasterQuestion {
  const dstCities = CITIES.filter(c => c.observesDST);
  const city = dstCities[index % dstCities.length];
  const cityEn = getCityName(city, 'en');
  const cityHi = getCityName(city, 'hi');

  const utcHour = Math.floor(Math.random() * 24);
  const dstActive = index % 3 !== 0; // 2/3 of questions have DST active
  let totalOffset = city.utcOffset;
  if (dstActive && city.dstOffset) totalOffset += city.dstOffset;

  const localHour = Math.floor(((utcHour + totalOffset + 24) % 24));
  const localMinute = totalOffset % 1 !== 0 ? 30 : 0;

  const seasonLabel = dstActive ? 'summer' : 'winter';
  const seasonLabelEs = dstActive ? 'verano' : 'invierno';
  const seasonLabelHi = dstActive ? 'गर्मी' : 'सर्दी';

  const prompt: LocalizedText = {
    en: `It's ${seasonLabel} in ${cityEn}. UTC is ${pad2(utcHour)}:00. Drag the clock to show ${cityEn}'s local time${dstActive ? ' (DST active)' : ''}.`,
    es: `Es ${seasonLabelEs} en ${getCityName(city, 'es')}. UTC es ${pad2(utcHour)}:00. Arrastra las manecillas para mostrar la hora local${dstActive ? ' (horario de verano)' : ''}.`,
    hi: `${cityHi} में ${seasonLabelHi} है। UTC ${pad2(utcHour)}:00 है। ${cityHi} का स्थानीय समय दिखाओ${dstActive ? ' (DST चालू)' : ''}।`,
  };

  const offsetStr = totalOffset >= 0 ? `+${totalOffset}` : `${totalOffset}`;

  return {
    id: `l11-dst-${index}-${city.id}`,
    level: 11,
    difficultyBand: dstActive && city.hemisphere === 'south' ? 'hard' : 'medium',
    skillTag: 'dst-awareness',
    interactionType: 'DRAG_CLOCK',
    localizedPrompt: prompt,
    canonicalTime: { hours: localHour, minutes: localMinute, seconds: 0 } as TimeModel,
    cityId: city.id,
    toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
    evaluationConfig: {
      checkHour: true,
      checkMinute: true,
      checkSecond: false,
      checkFormat: false,
      acceptBothTimeFormats: true,
    },
    support: {
      hint: {
        en: dstActive
          ? `${cityEn}'s standard offset is UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset}. DST adds +${city.dstOffset ?? 1}h. Total: UTC${offsetStr}.`
          : `${cityEn} is UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset}. DST is not active — use the standard offset.`,
        hi: dstActive
          ? `${cityHi} का सामान्य ऑफ़सेट UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset} है। DST +${city.dstOffset ?? 1} घंटा जोड़ता है। कुल: UTC${offsetStr}।`
          : `${cityHi} UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset} पर है। DST चालू नहीं — सामान्य ऑफ़सेट लगाओ।`,
      },
      highlightHand: 'both',
    },
    display: {
      digital12: `${pad2(localHour)}:${localMinute === 30 ? '30' : '00'}`,
      digital24: `${pad2(localHour)}:${localMinute === 30 ? '30' : '00'}`,
    },
  };
}

export function generateLevel11Questions(count: number = 8): ClockMasterQuestion[] {
  const questions: ClockMasterQuestion[] = [];
  for (let i = 0; i < count; i++) {
    // Alternate: spring/fall drag questions and DST offset drag questions
    questions.push(i % 2 === 0 ? buildSpringFallDragQuestion(i) : buildDSTOffsetDragQuestion(i));
  }
  return questions;
}
