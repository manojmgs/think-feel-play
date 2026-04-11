/**
 * Clock Master — Level 12: Global Challenge (Cross-timezone word problems)
 *
 * CONSEQUENCE-BASED: Child drags clock hands to the correct arrival/local time.
 * InteractionType: DRAG_CLOCK (not MCQ — Commandment #1 compliant).
 *
 * Complex real-world scenarios: flight arrivals, seasonal DST offsets.
 */

import type { ClockMasterQuestion, LocalizedText, TimeModel } from '../../types/core';
import { CITIES, getCityName, type CityTimeZone } from '../data/worldClockData';

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pad2(n: number): string {
  return String(((n % 24) + 24) % 24).padStart(2, '0');
}

function pickTwoCities(): [CityTimeZone, CityTimeZone] {
  const shuffled = shuffleArray([...CITIES]);
  return [shuffled[0], shuffled[1]];
}

function buildCrossTimezoneQuestion(index: number): ClockMasterQuestion {
  const [cityA, cityB] = pickTwoCities();
  const departHour = Math.floor(Math.random() * 24);
  const flightHours = 4 + Math.floor(Math.random() * 12);

  const utcDepart = ((departHour - cityA.utcOffset + 24) % 24);
  const utcArrive = (utcDepart + flightHours) % 24;
  const localArrive = ((utcArrive + cityB.utcOffset + 24) % 24);
  const arriveMinute = cityB.utcOffset % 1 !== 0 ? 30 : 0;
  const arriveHour = Math.floor(localArrive);

  const cityAName = getCityName(cityA, 'en');
  const cityBName = getCityName(cityB, 'en');
  const offsetA = cityA.utcOffset >= 0 ? `+${cityA.utcOffset}` : `${cityA.utcOffset}`;
  const offsetB = cityB.utcOffset >= 0 ? `+${cityB.utcOffset}` : `${cityB.utcOffset}`;

  const prompt: LocalizedText = {
    en: `A flight departs ${cityAName} at ${pad2(departHour)}:00 local and flies ${flightHours}h to ${cityBName}. Drag the clock to show the landing time in ${cityBName}.`,
    es: `Un vuelo sale de ${getCityName(cityA, 'es')} a las ${pad2(departHour)}:00 local y vuela ${flightHours}h hasta ${getCityName(cityB, 'es')}. Arrastra las manecillas para la hora de llegada.`,
    hi: `उड़ान ${getCityName(cityA, 'hi')} से ${pad2(departHour)}:00 स्थानीय समय पर निकलती है, ${flightHours} घंटे उड़कर ${getCityName(cityB, 'hi')} पहुँचती है। पहुँचने का समय दिखाओ।`,
  };

  return {
    id: `l12-global-${index}`,
    level: 12,
    difficultyBand: 'hard',
    skillTag: 'seasonal-predict',
    interactionType: 'DRAG_CLOCK',
    localizedPrompt: prompt,
    canonicalTime: { hours: arriveHour, minutes: arriveMinute, seconds: 0 } as TimeModel,
    cityId: cityB.id,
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
        en: `Step 1: Convert ${cityAName} departure to UTC (UTC${offsetA}). Step 2: Add ${flightHours}h flight. Step 3: Convert to ${cityBName} local (UTC${offsetB}).`,
        es: `Paso 1: Convierte salida de ${getCityName(cityA, 'es')} a UTC (UTC${offsetA}). Paso 2: Suma ${flightHours}h. Paso 3: Convierte a hora local de ${getCityName(cityB, 'es')} (UTC${offsetB}).`,
        hi: `चरण 1: ${getCityName(cityA, 'hi')} का प्रस्थान UTC में बदलो (UTC${offsetA})। चरण 2: ${flightHours} घंटे जोड़ो। चरण 3: ${getCityName(cityB, 'hi')} के स्थानीय समय में बदलो (UTC${offsetB})।`,
      },
      highlightHand: 'both',
    },
    display: {
      digital12: `${pad2(arriveHour)}:${arriveMinute === 30 ? '30' : '00'}`,
      digital24: `${pad2(arriveHour)}:${arriveMinute === 30 ? '30' : '00'}`,
    },
  };
}

function buildSeasonalPredictQuestion(index: number): ClockMasterQuestion {
  const dstCities = CITIES.filter(c => c.observesDST);
  const city = dstCities[Math.floor(Math.random() * dstCities.length)];
  const isSummer = index % 2 === 0;
  const season = isSummer ? 'summer' : 'winter';
  const cityEn = getCityName(city, 'en');
  const cityHi = getCityName(city, 'hi');

  const isNorth = city.hemisphere === 'north';
  const dstActive = (isNorth && isSummer) || (!isNorth && !isSummer);

  const utcHour = Math.floor(Math.random() * 24);
  let offset = city.utcOffset;
  if (dstActive && city.dstOffset) offset += city.dstOffset;
  const localHour = Math.floor(((utcHour + offset + 24) % 24));
  const localMinute = offset % 1 !== 0 ? 30 : 0;

  const prompt: LocalizedText = {
    en: `It's ${season} in ${cityEn}. UTC is ${pad2(utcHour)}:00. Drag the clock to show the local time (including DST if active).`,
    es: `Es ${isSummer ? 'verano' : 'invierno'} en ${getCityName(city, 'es')}. UTC es ${pad2(utcHour)}:00. Arrastra las manecillas (incluye horario de verano si aplica).`,
    hi: `${cityHi} में ${isSummer ? 'गर्मी' : 'सर्दी'} है। UTC ${pad2(utcHour)}:00 है। स्थानीय समय दिखाओ (DST चालू हो तो शामिल करो)।`,
  };

  return {
    id: `l12-seasonal-${index}-${city.id}`,
    level: 12,
    difficultyBand: 'hard',
    skillTag: 'seasonal-predict',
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
          ? `${cityEn} is UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset}, but DST adds +${city.dstOffset ?? 1}h. Total offset: ${offset >= 0 ? '+' : ''}${offset}.`
          : `${cityEn} is UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset}. DST is not active in ${season}.`,
        hi: dstActive
          ? `${cityHi} UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset} पर है, DST +${city.dstOffset ?? 1} घंटा जोड़ता है। कुल: ${offset >= 0 ? '+' : ''}${offset}।`
          : `${cityHi} UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset} पर है। ${isSummer ? 'गर्मी' : 'सर्दी'} में DST चालू नहीं।`,
      },
      highlightHand: 'both',
    },
    display: {
      digital12: `${pad2(localHour)}:${localMinute === 30 ? '30' : '00'}`,
      digital24: `${pad2(localHour)}:${localMinute === 30 ? '30' : '00'}`,
    },
  };
}

export function generateLevel12Questions(count: number = 8): ClockMasterQuestion[] {
  const questions: ClockMasterQuestion[] = [];
  for (let i = 0; i < count; i++) {
    questions.push(i % 2 === 0 ? buildCrossTimezoneQuestion(i) : buildSeasonalPredictQuestion(i));
  }
  return questions;
}
