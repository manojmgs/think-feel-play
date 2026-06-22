/**
 * Clock Master — Level 10: World Clock (Timezone Conversion)
 *
 * CONSEQUENCE-BASED: Child drags clock hands to the correct local time.
 * InteractionType: DRAG_CLOCK (not MCQ — Commandment #1 compliant).
 */

import type { ClockMasterQuestion, LocalizedText, TimeModel } from '../../types/core';
import { CITIES, getCityName } from '../data/worldClockData';

function pad2(n: number): string {
  return String(((n % 24) + 24) % 24).padStart(2, '0');
}

function buildTimezoneQuestion(index: number): ClockMasterQuestion {
  const city = CITIES[index % CITIES.length];
  const utcHour = Math.floor(Math.random() * 24);
  const localHour = ((utcHour + city.utcOffset + 24) % 24);
  const localMinute = city.utcOffset % 1 !== 0 ? 30 : 0;
  const localHourFloor = Math.floor(localHour);

  const utcTimeStr = `${pad2(utcHour)}:00 UTC`;
  const cityNameEn = getCityName(city, 'en');
  const cityNameEs = getCityName(city, 'es');
  const cityNameHi = getCityName(city, 'hi');
  const offsetStr = city.utcOffset >= 0 ? `+${city.utcOffset}` : `${city.utcOffset}`;

  const prompt: LocalizedText = {
    en: `It is ${utcTimeStr}. Drag the clock hands to show the time in ${cityNameEn} (UTC${offsetStr}).`,
    es: `Son las ${utcTimeStr}. Arrastra las manecillas para mostrar la hora en ${cityNameEs} (UTC${offsetStr}).`,
    hi: `UTC ${utcTimeStr} है। ${cityNameHi} (UTC${offsetStr}) का समय दिखाने के लिए घड़ी की सुइयाँ खींचो।`,
  };

  return {
    id: `l10-tz-${index}-${city.id}`,
    level: 10,
    difficultyBand: Math.abs(city.utcOffset) % 1 !== 0 ? 'hard' : 'medium',
    skillTag: 'timezone-convert',
    interactionType: 'DRAG_CLOCK',
    localizedPrompt: prompt,
    canonicalTime: { hours: localHourFloor, minutes: localMinute, seconds: 0 } as TimeModel,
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
        en: `${cityNameEn} is UTC${offsetStr}. Start from ${utcTimeStr} and add ${offsetStr} hours.`,
        es: `${cityNameEs} está en UTC${offsetStr}. Empieza desde ${utcTimeStr} y suma ${offsetStr} horas.`,
        hi: `${cityNameHi} UTC${offsetStr} पर है। ${utcTimeStr} से शुरू करो और ${offsetStr} घंटे जोड़ो।`,
      },
      highlightHand: 'both',
    },
    display: {
      digital12: `${pad2(localHourFloor)}:${localMinute === 30 ? '30' : '00'}`,
      digital24: `${pad2(localHourFloor)}:${localMinute === 30 ? '30' : '00'}`,
    },
  };
}

export function generateLevel10Questions(count: number = 8): ClockMasterQuestion[] {
  return Array.from({ length: count }, (_, i) => buildTimezoneQuestion(i));
}
