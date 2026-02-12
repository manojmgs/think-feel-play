// filepath: src/components/game/clock-quest/data.ts
// Clock Quest Data - Cities, Badges, Questions

import type { CityTimeZone, Badge, LessonStep, ClockQuestion, SeasonalChallenge, AgeTier } from './types';

// ========== WORLD CITIES WITH TIMEZONE DATA ==========
export const CITIES: CityTimeZone[] = [
  // North America
  { id: 'nyc', name: 'New York', country: 'USA', utcOffset: -5, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🗽' },
  { id: 'la', name: 'Los Angeles', country: 'USA', utcOffset: -8, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🌴' },
  { id: 'chicago', name: 'Chicago', country: 'USA', utcOffset: -6, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🌆' },

  // Europe
  { id: 'london', name: 'London', country: 'UK', utcOffset: 0, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🏰' },
  { id: 'paris', name: 'Paris', country: 'France', utcOffset: 1, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🗼' },
  { id: 'berlin', name: 'Berlin', country: 'Germany', utcOffset: 1, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🏛️' },
  { id: 'moscow', name: 'Moscow', country: 'Russia', utcOffset: 3, observesDST: false, hemisphere: 'north', emoji: '⛪' },

  // Asia
  { id: 'delhi', name: 'New Delhi', country: 'India', utcOffset: 5.5, observesDST: false, hemisphere: 'north', emoji: '🕌' },
  { id: 'mumbai', name: 'Mumbai', country: 'India', utcOffset: 5.5, observesDST: false, hemisphere: 'north', emoji: '🏙️' },
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', utcOffset: 9, observesDST: false, hemisphere: 'north', emoji: '🗾' },
  { id: 'beijing', name: 'Beijing', country: 'China', utcOffset: 8, observesDST: false, hemisphere: 'north', emoji: '🏯' },
  { id: 'singapore', name: 'Singapore', country: 'Singapore', utcOffset: 8, observesDST: false, hemisphere: 'equator', emoji: '🌃' },
  { id: 'dubai', name: 'Dubai', country: 'UAE', utcOffset: 4, observesDST: false, hemisphere: 'north', emoji: '🏜️' },

  // Australia & Oceania
  { id: 'sydney', name: 'Sydney', country: 'Australia', utcOffset: 10, observesDST: true, dstOffset: 1, hemisphere: 'south', emoji: '🦘' },
  { id: 'melbourne', name: 'Melbourne', country: 'Australia', utcOffset: 10, observesDST: true, dstOffset: 1, hemisphere: 'south', emoji: '🐨' },
  { id: 'auckland', name: 'Auckland', country: 'New Zealand', utcOffset: 12, observesDST: true, dstOffset: 1, hemisphere: 'south', emoji: '🥝' },

  // South America
  { id: 'saopaulo', name: 'São Paulo', country: 'Brazil', utcOffset: -3, observesDST: false, hemisphere: 'south', emoji: '🌴' },
  { id: 'buenosaires', name: 'Buenos Aires', country: 'Argentina', utcOffset: -3, observesDST: false, hemisphere: 'south', emoji: '💃' },

  // Africa
  { id: 'cairo', name: 'Cairo', country: 'Egypt', utcOffset: 2, observesDST: false, hemisphere: 'north', emoji: '🏛️' },
  { id: 'johannesburg', name: 'Johannesburg', country: 'South Africa', utcOffset: 2, observesDST: false, hemisphere: 'south', emoji: '🦁' },
];

// ========== BADGES ==========
export const BADGES: Badge[] = [
  // Tier 1 - Baby (3-5)
  { id: 'day_night_hero', name: 'Day & Night Hero', description: 'Learned about day and night!', emoji: '🌅', requirement: 'Complete Tier 1 lesson', tier: 'baby' },
  { id: 'hour_hand_master', name: 'Hour Hand Master', description: 'Can read the hour hand!', emoji: '👆', requirement: 'Read 5 hour-only clocks correctly', tier: 'baby' },

  // Tier 2 - Little (5-8)
  { id: '60_min_hero', name: '60 Minute Hero', description: 'Completed Fill the Hour without hints!', emoji: '⏱️', requirement: 'Complete Fill the Hour mini-game without hints', tier: 'little' },
  { id: 'minute_master', name: 'Minute Master', description: 'Knows minutes push hours!', emoji: '🔄', requirement: 'Complete Tier 2 lesson', tier: 'little' },

  // Tier 3 - Clever (9-12)
  { id: '24_hour_pilot', name: '24-Hour Pilot', description: 'Maps analog to 24h digital correctly!', emoji: '✈️', requirement: 'Map 5 analog → 24h digital correctly', tier: 'clever' },
  { id: 'second_hand_pro', name: 'Second Hand Pro', description: 'Mastered the second hand!', emoji: '⚡', requirement: 'Complete 10 exercises with seconds', tier: 'clever' },

  // Tier 4 - Master (12-15)
  { id: 'dst_time_traveler', name: 'DST Time Traveler', description: 'Demonstrated Spring/Fall shifts!', emoji: '🕰️', requirement: 'Demonstrate Spring/Fall shifts with explanation', tier: 'master' },
  { id: 'utc_global_master', name: 'UTC Global Master', description: '5 consecutive correct UTC conversions!', emoji: '🌍', requirement: '5 consecutive correct UTC conversions', tier: 'master' },
  { id: 'seasonal_champion', name: 'Seasonal Champion', description: 'Predicted DST changes for 10 cities!', emoji: '🏆', requirement: 'Predict DST changes for 10 cities correctly', tier: 'master' },

  // General
  { id: 'roman_scholar', name: 'Roman Scholar', description: 'Mastered Roman numerals on clocks!', emoji: '🏛️', requirement: 'Read 10 Roman numeral clocks correctly' },
  { id: 'streak_7', name: 'Week Warrior', description: '7-day learning streak!', emoji: '🔥', requirement: 'Play 7 days in a row' },
  { id: 'streak_30', name: 'Month Master', description: '30-day learning streak!', emoji: '💫', requirement: 'Play 30 days in a row' },
  { id: 'first_star', name: 'First Star', description: 'Earned your first star!', emoji: '⭐', requirement: 'Complete any quiz' },
  { id: 'time_expert', name: 'Time Expert', description: 'Completed all tiers!', emoji: '👑', requirement: 'Complete all 4 tiers at 100%' },
];

// ========== TIER-SPECIFIC LESSONS ==========
export const TIER_LESSONS: Record<AgeTier, LessonStep[]> = {
  // Tier 1: Baby (3-5) - "The Rhythm of Day"
  baby: [
    { id: 'baby-1', text: "Hello friend! Let's learn about TIME! ☀️🌙", time: { hour: 12, minute: 0 }, tips: "Time helps us know when to eat, play, and sleep!", showHourHandOnly: true },
    { id: 'baby-2', text: "When the sun is up, it's DAY time! ☀️", time: { hour: 10, minute: 0 }, tips: "We play and eat during the day!", showHourHandOnly: true, animation: 'day-night' },
    { id: 'baby-3', text: "When the moon comes out, it's NIGHT time! 🌙", time: { hour: 22, minute: 0 }, tips: "We sleep at night!", showHourHandOnly: true, animation: 'day-night' },
    { id: 'baby-4', text: "See this BIG hand? It's the HOUR BOSS! 👆", time: { hour: 3, minute: 0 }, tips: "The hour hand is short and thick!", showHourHandOnly: true },
    { id: 'baby-5', text: "When it points to 3, it's 3 o'clock! 🎉", time: { hour: 3, minute: 0 }, tips: "Try to find the number 3!", showHourHandOnly: true },
    { id: 'baby-6', text: "When it points to 6, it's 6 o'clock! Dinner time! 🍽️", time: { hour: 6, minute: 0 }, tips: "6 is at the bottom of the clock!", showHourHandOnly: true },
  ],

  // Tier 2: Little (5-8) - "The 60-Minute Loop"
  little: [
    { id: 'little-1', text: "Now let's meet the MINUTE hand! It's longer! 📏", time: { hour: 12, minute: 0 }, tips: "The minute hand is thin and long!" },
    { id: 'little-2', text: "There are 60 minutes in every hour! 🔢", time: { hour: 12, minute: 0 }, tips: "Count by 5s: 5, 10, 15, 20...", showMinuteRing: true },
    { id: 'little-3', text: "When the long hand points to 12, it's 'o'clock'!", time: { hour: 3, minute: 0 }, tips: "3 o'clock means exactly 3:00!" },
    { id: 'little-4', text: "When it points to 6, it's 'half past'! That's 30 minutes!", time: { hour: 3, minute: 30 }, tips: "Half of 60 is 30!", showMinuteRing: true },
    { id: 'little-5', text: "Watch! When minutes reach 60, the hour goes up! 🎯", time: { hour: 2, minute: 55 }, tips: "The hour hand moves a tiny bit every minute!", live: true },
    { id: 'little-6', text: "Now it's 3 o'clock! The minute hand completed a loop! 🔄", time: { hour: 3, minute: 0 }, tips: "60 minutes = 1 hour!" },
  ],

  // Tier 3: Clever (9-12) - "The 24-Hour Day"
  clever: [
    { id: 'clever-1', text: "There are actually 24 hours in a day! 🌍", time: { hour: 14, minute: 0 }, tips: "Morning hours: 1-12, Afternoon: 13-24", show24hToggle: true },
    { id: 'clever-2', text: "1 PM is the same as 13:00! Just add 12! ➕", time: { hour: 13, minute: 0 }, digital: "13:00", tips: "1 + 12 = 13", show24hToggle: true },
    { id: 'clever-3', text: "2 PM = 14:00, 3 PM = 15:00... See the pattern? 🧮", time: { hour: 15, minute: 30 }, digital: "15:30", show24hToggle: true },
    { id: 'clever-4', text: "Meet the SECOND hand! It's the fastest! ⚡", time: { hour: 12, minute: 0 }, tips: "60 seconds = 1 minute!", live: true },
    { id: 'clever-5', text: "Digital clocks can show 12h (2:30 PM) or 24h (14:30)! 📱", time: { hour: 14, minute: 30 }, digital: "14:30", show24hToggle: true },
    { id: 'clever-6', text: "Midnight is 00:00 or 12:00 AM. Noon is 12:00 or 12:00 PM! 🌓", time: { hour: 0, minute: 0 }, digital: "00:00", show24hToggle: true },
  ],

  // Tier 4: Master (12-15) - "The Global Clock"
  master: [
    { id: 'master-1', text: "Earth has 24 TIME ZONES! Each 15° apart! 🌍", time: { hour: 12, minute: 0 }, tips: "When it's noon here, it's different times elsewhere!" },
    { id: 'master-2', text: "UTC (Coordinated Universal Time) is the world's reference! 🎯", time: { hour: 12, minute: 0 }, tips: "London is at UTC+0 (or UTC+1 in summer)" },
    { id: 'master-3', text: "New York is UTC-5. When London is 17:00, NY is 12:00! 🗽", time: { hour: 12, minute: 0 }, digital: "12:00", tips: "Subtract 5 hours!" },
    { id: 'master-4', text: "India is UTC+5:30 - that's a HALF-HOUR offset! 🇮🇳", time: { hour: 17, minute: 30 }, digital: "17:30", tips: "Some places use 30 or 45 minute offsets!" },
    { id: 'master-5', text: "DST: In SPRING, clocks go FORWARD 1 hour! ⏰➡️", time: { hour: 2, minute: 0 }, tips: "Spring Forward! 2:00 AM becomes 3:00 AM!", showSeasonSlider: true, animation: 'spring-forward' },
    { id: 'master-6', text: "DST: In FALL, clocks go BACK 1 hour! ⏰⬅️", time: { hour: 2, minute: 0 }, tips: "Fall Back! 2:00 AM becomes 1:00 AM!", showSeasonSlider: true, animation: 'fall-back' },
    { id: 'master-7', text: "Not all countries use DST! India, Japan, China don't! 🌏", time: { hour: 12, minute: 0 }, tips: "Countries near the equator don't need DST!" },
    { id: 'master-8', text: "Southern hemisphere has OPPOSITE seasons! 🦘", time: { hour: 12, minute: 0 }, tips: "When it's summer in USA, it's winter in Australia!" },
  ],
};

// ========== ROMAN NUMERALS ==========
export const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// ========== GENERATE QUIZ QUESTIONS ==========
export function generateQuestions(tier: AgeTier, count: number = 10): ClockQuestion[] {
  const questions: ClockQuestion[] = [];

  switch (tier) {
    case 'baby':
      // Hour-only questions
      for (let i = 0; i < count; i++) {
        const hour = Math.floor(Math.random() * 12) + 1;
        questions.push({
          id: `baby-q-${i}`,
          question: `What hour is it? The big hand points to ${hour}!`,
          options: generateHourOptions(hour),
          answer: `${hour} o'clock`,
          time: { hour, minute: 0 },
          mode: 'analog',
          tier: 'baby',
          difficulty: 'easy',
          explanation: `The hour hand points to ${hour}, so it's ${hour} o'clock!`,
          type: 'read-time',
        });
      }
      break;

    case 'little':
      // Hour + Minute questions
      for (let i = 0; i < count; i++) {
        const hour = Math.floor(Math.random() * 12) + 1;
        const minuteOptions = [0, 15, 30, 45];
        const minute = minuteOptions[Math.floor(Math.random() * minuteOptions.length)];
        const timeStr = formatTime12h(hour, minute);
        questions.push({
          id: `little-q-${i}`,
          question: `What time does this clock show?`,
          options: generateTimeOptions(hour, minute),
          answer: timeStr,
          time: { hour, minute },
          mode: i % 3 === 0 ? 'digital' : 'analog',
          tier: 'little',
          difficulty: minute === 0 ? 'easy' : 'medium',
          explanation: `The hour hand is at ${hour} and the minute hand shows ${minute} minutes!`,
          type: 'read-time',
        });
      }
      break;

    case 'clever':
      // 24h and second-level questions
      for (let i = 0; i < count; i++) {
        const hour24 = Math.floor(Math.random() * 24);
        const minute = Math.floor(Math.random() * 12) * 5;
        const is24hQuestion = i % 2 === 0;

        if (is24hQuestion) {
          const time24 = `${hour24.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
          const hour12 = hour24 % 12 || 12;
          const period = hour24 < 12 ? 'AM' : 'PM';
          const time12 = `${hour12}:${minute.toString().padStart(2, '0')} ${period}`;

          questions.push({
            id: `clever-q-${i}`,
            question: `Convert ${time24} to 12-hour format:`,
            options: generate12hOptions(hour12, minute, period),
            answer: time12,
            time: { hour: hour24, minute },
            mode: 'digital',
            tier: 'clever',
            difficulty: 'medium',
            explanation: `${time24} in 24h = ${time12} in 12h format!`,
            type: 'convert',
          });
        } else {
          questions.push({
            id: `clever-q-${i}`,
            question: `What time is shown?`,
            options: generateTimeOptions(hour24 % 12 || 12, minute),
            answer: formatTime12h(hour24 % 12 || 12, minute),
            time: { hour: hour24, minute },
            mode: i % 3 === 0 ? 'roman' : 'analog',
            tier: 'clever',
            difficulty: 'medium',
            explanation: `The clock shows ${formatTime12h(hour24 % 12 || 12, minute)}!`,
            type: 'read-time',
          });
        }
      }
      break;

    case 'master':
      // UTC, timezone, DST questions
      for (let i = 0; i < count; i++) {
        const questionTypes = ['timezone', 'dst', 'convert'] as const;
        const qType = questionTypes[i % questionTypes.length];

        if (qType === 'timezone') {
          const city = CITIES[Math.floor(Math.random() * CITIES.length)];
          const utcHour = Math.floor(Math.random() * 24);
          const localHour = (utcHour + city.utcOffset + 24) % 24;
          const utcTime = `${utcHour.toString().padStart(2, '0')}:00 UTC`;
          const localTime = `${localHour.toString().padStart(2, '0')}:00`;

          questions.push({
            id: `master-q-${i}`,
            question: `If UTC is ${utcTime}, what time is it in ${city.name}?`,
            options: generateUTCOptions(localHour),
            answer: localTime,
            time: { hour: localHour, minute: 0 },
            mode: 'digital',
            tier: 'master',
            difficulty: Math.abs(city.utcOffset) % 1 !== 0 ? 'hard' : 'medium',
            explanation: `${city.name} is UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset}, so ${utcTime} = ${localTime} local time!`,
            type: 'timezone',
            cityId: city.id,
            utcTime,
          });
        } else if (qType === 'dst') {
          const dstCities = CITIES.filter(c => c.observesDST);
          const city = dstCities[Math.floor(Math.random() * dstCities.length)];

          questions.push({
            id: `master-q-${i}`,
            question: `Does ${city.name} observe Daylight Saving Time?`,
            options: ['Yes, it uses DST', 'No, it does not use DST'],
            answer: 'Yes, it uses DST',
            time: { hour: 12, minute: 0 },
            mode: 'digital',
            tier: 'master',
            difficulty: 'easy',
            explanation: `${city.name} observes DST! Clocks move forward in spring and back in fall.`,
            type: 'dst',
            cityId: city.id,
          });
        } else {
          const hour = Math.floor(Math.random() * 24);
          const minute = Math.floor(Math.random() * 12) * 5;
          const time24 = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
          const hour12 = hour % 12 || 12;
          const period = hour < 12 ? 'AM' : 'PM';
          const time12 = `${hour12}:${minute.toString().padStart(2, '0')} ${period}`;

          questions.push({
            id: `master-q-${i}`,
            question: `Convert ${time12} to 24-hour format:`,
            options: generate24hOptions(hour, minute),
            answer: time24,
            time: { hour, minute },
            mode: 'digital',
            tier: 'master',
            difficulty: 'medium',
            explanation: `${time12} = ${time24} in 24-hour format!`,
            type: 'convert',
          });
        }
      }
      break;
  }

  return questions;
}

// ========== GENERATE SEASONAL CHALLENGES ==========
export function generateSeasonalChallenges(count: number = 10): SeasonalChallenge[] {
  const challenges: SeasonalChallenge[] = [];
  const seasons: ('summer' | 'winter')[] = ['summer', 'winter'];

  for (let i = 0; i < count; i++) {
    const city = CITIES[Math.floor(Math.random() * CITIES.length)];
    const season = seasons[Math.floor(Math.random() * seasons.length)];
    const questionTypes = ['does-observe-dst', 'what-happens', 'predict-time'] as const;
    const qType = questionTypes[i % questionTypes.length];

    let correctAnswer: string | boolean;
    let explanation: string;

    if (qType === 'does-observe-dst') {
      correctAnswer = city.observesDST;
      explanation = city.observesDST
        ? `${city.name} observes DST! Clocks change twice a year.`
        : `${city.name} does NOT use DST. The time stays the same year-round.`;
    } else if (qType === 'what-happens') {
      if (!city.observesDST) {
        correctAnswer = 'stays-same';
        explanation = `${city.name} doesn't use DST, so clocks stay the same!`;
      } else {
        const isNorthernHemisphere = city.hemisphere === 'north';
        const isSummer = season === 'summer';
        // In northern hemisphere: summer = DST active (spring forward happened)
        // In southern hemisphere: summer = winter for DST purposes
        correctAnswer = (isNorthernHemisphere && isSummer) || (!isNorthernHemisphere && !isSummer)
          ? 'spring-forward'
          : 'fall-back';
        explanation = correctAnswer === 'spring-forward'
          ? `In ${season}, ${city.name} has sprung forward +1 hour!`
          : `In ${season}, ${city.name} has fallen back -1 hour!`;
      }
    } else {
      // predict-time: given UTC, predict local time with DST
      const utcHour = Math.floor(Math.random() * 24);
      let offset = city.utcOffset;
      if (city.observesDST) {
        const isNorthernHemisphere = city.hemisphere === 'north';
        const isSummer = season === 'summer';
        if ((isNorthernHemisphere && isSummer) || (!isNorthernHemisphere && !isSummer)) {
          offset += city.dstOffset || 1;
        }
      }
      const localHour = (utcHour + offset + 24) % 24;
      correctAnswer = `${localHour.toString().padStart(2, '0')}:00`;
      explanation = `UTC ${utcHour}:00 + offset ${offset} = ${correctAnswer} in ${city.name}!`;
    }

    challenges.push({
      id: `seasonal-${i}`,
      cityId: city.id,
      currentSeason: season,
      question: qType,
      correctAnswer,
      explanation,
      difficulty: city.observesDST && city.hemisphere === 'south' ? 'hard' : city.observesDST ? 'medium' : 'easy',
    });
  }

  return challenges;
}

// ========== HELPER FUNCTIONS ==========
function formatTime12h(hour: number, minute: number): string {
  const h = hour % 12 || 12;
  return minute === 0 ? `${h} o'clock` : `${h}:${minute.toString().padStart(2, '0')}`;
}

function generateHourOptions(correctHour: number): string[] {
  const options = new Set<string>();
  options.add(`${correctHour} o'clock`);
  while (options.size < 4) {
    const h = Math.floor(Math.random() * 12) + 1;
    options.add(`${h} o'clock`);
  }
  return shuffleArray([...options]);
}

function generateTimeOptions(hour: number, minute: number): string[] {
  const options = new Set<string>();
  options.add(formatTime12h(hour, minute));
  while (options.size < 4) {
    const h = Math.floor(Math.random() * 12) + 1;
    const m = [0, 15, 30, 45][Math.floor(Math.random() * 4)];
    options.add(formatTime12h(h, m));
  }
  return shuffleArray([...options]);
}

function generate12hOptions(hour: number, minute: number, period: string): string[] {
  const options = new Set<string>();
  const correct = `${hour}:${minute.toString().padStart(2, '0')} ${period}`;
  options.add(correct);
  while (options.size < 4) {
    const h = Math.floor(Math.random() * 12) + 1;
    const m = Math.floor(Math.random() * 12) * 5;
    const p = Math.random() > 0.5 ? 'AM' : 'PM';
    options.add(`${h}:${m.toString().padStart(2, '0')} ${p}`);
  }
  return shuffleArray([...options]);
}

function generate24hOptions(hour: number, minute: number): string[] {
  const options = new Set<string>();
  const correct = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  options.add(correct);
  while (options.size < 4) {
    const h = Math.floor(Math.random() * 24);
    const m = Math.floor(Math.random() * 12) * 5;
    options.add(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
  }
  return shuffleArray([...options]);
}

function generateUTCOptions(correctHour: number): string[] {
  const options = new Set<string>();
  options.add(`${correctHour.toString().padStart(2, '0')}:00`);
  while (options.size < 4) {
    const h = Math.floor(Math.random() * 24);
    options.add(`${h.toString().padStart(2, '0')}:00`);
  }
  return shuffleArray([...options]);
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

