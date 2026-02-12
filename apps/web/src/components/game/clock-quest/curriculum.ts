// filepath: src/components/game/clock-quest/curriculum.ts
// Clock Quest - World-Class Time Learning Curriculum
// Designed by child education psychology principles

import type { AgeTier, ClockQuestion, LessonStep } from './types';

/**
 * CLOCK QUEST CURRICULUM
 * =====================
 *
 * Philosophy: Progressive mastery from concrete to abstract concepts
 *
 * TIER 1: TINY (Ages 3-5) - "The Rhythm of Day"
 * ------------------------------------------------
 * Learning Goals:
 * - Understand day vs. night cycle (sun/moon)
 * - Recognize the clock as a time-telling device
 * - Identify the hour hand (the "boss hand")
 * - Read o'clock times (1:00 to 12:00)
 *
 * Teaching Approach:
 * - ONLY show hour hand (simplest visual)
 * - Large, colorful numbers (1-12)
 * - Associate times with daily activities (breakfast, lunch, bedtime)
 * - Sun/Moon icons sync with time
 * - Interactive dragging of hour hand
 *
 * Assessment:
 * - Match hour hand position to number
 * - Identify "morning" vs "evening" times
 * - Simple o'clock recognition
 *
 *
 * TIER 2: LITTLE (Ages 5-8) - "The 60-Minute Loop"
 * ------------------------------------------------
 * Learning Goals:
 * - Understand minutes (0-59)
 * - Learn that 60 minutes = 1 hour
 * - Read half-past (:30) and quarter times (:15, :45)
 * - See how minute hand "pushes" hour hand
 * - Count by 5s on clock face
 *
 * Teaching Approach:
 * - Add minute hand (thinner, longer)
 * - Inner minute ring showing 0, 5, 10...55
 * - Visual animation: minute hand completing a loop advances hour
 * - "Fill the Hour" mini-game: drag minute hand from 0 to 60
 * - Discrete (tick-tick) second movement for focus
 *
 * Assessment:
 * - Read times like 3:30, 7:15, 11:45
 * - Match analog to digital display
 * - Predict "what time will it be in 30 minutes?"
 *
 *
 * TIER 3: CLEVER (Ages 9-12) - "The 24-Hour Day"
 * ------------------------------------------------
 * Learning Goals:
 * - Master 12-hour to 24-hour conversion
 * - Understand AM/PM concept
 * - Read and use the second hand
 * - Understand time duration and elapsed time
 * - Learn Roman numeral clock faces
 *
 * Teaching Approach:
 * - Toggle between 12h and 24h digital display
 * - Second hand with continuous sweep motion (realistic)
 * - Duration problems: "How long between 2:15 and 4:45?"
 * - Roman numeral mode (I, II, III, IV, V, VI, VII, VIII, IX, X, XI, XII)
 * - Time arithmetic exercises
 *
 * Assessment:
 * - Convert 14:30 ↔ 2:30 PM
 * - Calculate elapsed time
 * - Read Roman numeral clocks
 * - Expert mode: guess time from brief clock glimpse
 *
 *
 * TIER 4: MASTER (Ages 12-15) - "The Global Clock"
 * ------------------------------------------------
 * Learning Goals:
 * - Understand UTC (Coordinated Universal Time)
 * - Learn time zones and offsets
 * - Master Daylight Saving Time (DST)
 * - Convert between cities/zones
 * - Understand date line crossing
 *
 * Teaching Approach:
 * - World map with timezone lines
 * - City clocks showing different times
 * - Season slider: Spring Forward / Fall Back animations
 * - Explain WHY DST exists (energy, daylight)
 * - Half-hour offsets (India +5:30, Nepal +5:45)
 * - Southern hemisphere DST differences
 *
 * Assessment:
 * - "If it's 3 PM in London, what time is it in Tokyo?"
 * - Predict DST changes for different cities
 * - Schedule a meeting across 3 time zones
 * - Global Seasonal Challenge mini-game
 *
 *
 * CONTINUOUS VS DISCRETE SECOND HAND
 * ===================================
 *
 * DISCRETE (Baby/Little tiers):
 * - Tick-tick-tick movement (like quartz watches)
 * - Easier to follow for young children
 * - Each tick = exactly 1 second (countable)
 * - Reduces cognitive load
 *
 * CONTINUOUS (Clever/Master tiers):
 * - Smooth sweep motion (like mechanical watches)
 * - More realistic representation of time flow
 * - Teaches that time is continuous, not discrete
 * - Better for precise time reading
 *
 *
 * GAMIFICATION ELEMENTS
 * =====================
 *
 * XP System:
 * - Correct answer: +10-25 XP (based on difficulty)
 * - Streak bonus: +5/+10/+15 for 2/3/4+ correct in a row
 * - Time bonus: Faster answers = more XP
 *
 * Coins:
 * - Earn coins from XP (1 coin per 5 XP)
 * - Use to unlock clock themes (classic, neon, wooden, digital)
 *
 * Badges:
 * - Milestone achievements encourage continued learning
 * - Display proudly on profile
 *
 * Daily Quests:
 * - "Read 5 clocks correctly"
 * - "Complete a lesson in Tier 2"
 * - "Get a 3-answer streak"
 *
 *
 * ACCESSIBILITY
 * =============
 * - All times announced via screen reader
 * - High contrast mode available
 * - Reduced motion option (no animations)
 * - Touch targets ≥44px for motor accessibility
 * - Keyboard navigation (arrows for time adjustment)
 */

// Enhanced question bank with educational scaffolding
export const ENHANCED_QUESTIONS: Record<AgeTier, ClockQuestion[]> = {
  baby: [
    // Level 1: Recognize hours on the 12
    { id: 'b1', question: "Where is the hour hand pointing?", options: ["3", "6", "9", "12"], answer: "3", time: { hour: 3, minute: 0 }, mode: 'analog', tier: 'baby', difficulty: 'easy', explanation: "The short hand points to 3!", type: 'read-time' },
    { id: 'b2', question: "What number does the big hand show?", options: ["12", "3", "6", "9"], answer: "12", time: { hour: 12, minute: 0 }, mode: 'analog', tier: 'baby', difficulty: 'easy', explanation: "It's at the very top - 12!", type: 'read-time' },
    { id: 'b3', question: "The hand points to the bottom. What number?", options: ["6", "12", "3", "9"], answer: "6", time: { hour: 6, minute: 0 }, mode: 'analog', tier: 'baby', difficulty: 'easy', explanation: "6 is at the bottom of the clock!", type: 'read-time' },

    // Level 2: O'clock times
    { id: 'b4', question: "What time is it?", options: ["2 o'clock", "3 o'clock", "4 o'clock", "5 o'clock"], answer: "3 o'clock", time: { hour: 3, minute: 0 }, mode: 'analog', tier: 'baby', difficulty: 'easy', explanation: "The hour hand is on 3, so it's 3 o'clock!", type: 'read-time' },
    { id: 'b5', question: "Bedtime! The clock shows...", options: ["7 o'clock", "8 o'clock", "9 o'clock", "10 o'clock"], answer: "8 o'clock", time: { hour: 8, minute: 0 }, mode: 'analog', tier: 'baby', difficulty: 'easy', explanation: "8 o'clock - time for bed! 🌙", type: 'read-time' },

    // Level 3: Day/Night association
    { id: 'b6', question: "🌞 Breakfast time! Which clock?", options: ["7 o'clock", "12 o'clock", "6 o'clock", "10 o'clock"], answer: "7 o'clock", time: { hour: 7, minute: 0 }, mode: 'analog', tier: 'baby', difficulty: 'easy', explanation: "We eat breakfast at 7 in the morning!", type: 'read-time' },
    { id: 'b7', question: "🌙 Is this day or night time?", options: ["Day ☀️", "Night 🌙"], answer: "Night 🌙", time: { hour: 21, minute: 0 }, mode: 'analog', tier: 'baby', difficulty: 'easy', explanation: "9 o'clock at night - stars are out!", type: 'read-time' },
  ],

  little: [
    // Level 1: Half-past times
    { id: 'l1', question: "The long hand is on 6. What does that mean?", options: ["Half past", "O'clock", "Quarter past", "Quarter to"], answer: "Half past", time: { hour: 3, minute: 30 }, mode: 'analog', tier: 'little', difficulty: 'easy', explanation: "When the minute hand is on 6, it's 'half past'!", type: 'read-time' },
    { id: 'l2', question: "What time is half past 3?", options: ["3:00", "3:15", "3:30", "3:45"], answer: "3:30", time: { hour: 3, minute: 30 }, mode: 'analog', tier: 'little', difficulty: 'easy', explanation: "Half past 3 = 3:30 (30 minutes after 3)", type: 'read-time' },

    // Level 2: Quarter times
    { id: 'l3', question: "Quarter past 4 means...", options: ["4:00", "4:15", "4:30", "4:45"], answer: "4:15", time: { hour: 4, minute: 15 }, mode: 'analog', tier: 'little', difficulty: 'medium', explanation: "A quarter is 15 minutes, so quarter past 4 = 4:15!", type: 'read-time' },
    { id: 'l4', question: "What time is quarter to 5?", options: ["4:45", "5:15", "5:45", "4:15"], answer: "4:45", time: { hour: 4, minute: 45 }, mode: 'analog', tier: 'little', difficulty: 'medium', explanation: "Quarter TO 5 means 15 minutes BEFORE 5, so 4:45!", type: 'read-time' },

    // Level 3: Counting by 5s
    { id: 'l5', question: "The minute hand is on 4. How many minutes?", options: ["4", "20", "40", "15"], answer: "20", time: { hour: 2, minute: 20 }, mode: 'analog', tier: 'little', difficulty: 'medium', explanation: "Each number = 5 minutes. 4 × 5 = 20 minutes!", type: 'read-time' },
    { id: 'l6', question: "It's 7:35. Where is the minute hand?", options: ["On 5", "On 6", "On 7", "On 8"], answer: "On 7", time: { hour: 7, minute: 35 }, mode: 'analog', tier: 'little', difficulty: 'medium', explanation: "35 ÷ 5 = 7, so minute hand is on the 7!", type: 'read-time' },

    // Level 4: Digital matching
    { id: 'l7', question: "Match this analog clock to digital:", options: ["2:30", "3:30", "2:00", "3:00"], answer: "2:30", time: { hour: 2, minute: 30 }, mode: 'analog', tier: 'little', difficulty: 'medium', explanation: "Hour hand near 2, minute hand on 6 = 2:30!", type: 'read-time' },
  ],

  clever: [
    // Level 1: 24-hour time
    { id: 'c1', question: "2:00 PM in 24-hour time is:", options: ["02:00", "12:00", "14:00", "22:00"], answer: "14:00", time: { hour: 14, minute: 0 }, mode: 'digital', tier: 'clever', difficulty: 'medium', explanation: "PM hours: add 12! 2 + 12 = 14:00", type: 'convert' },
    { id: 'c2', question: "What is 18:30 in 12-hour time?", options: ["6:30 AM", "6:30 PM", "8:30 PM", "8:30 AM"], answer: "6:30 PM", time: { hour: 18, minute: 30 }, mode: 'digital', tier: 'clever', difficulty: 'medium', explanation: "18 - 12 = 6, and 18 is afternoon, so 6:30 PM!", type: 'convert' },

    // Level 2: Elapsed time
    { id: 'c3', question: "From 2:15 PM to 4:45 PM is how long?", options: ["2 hours", "2.5 hours", "2 hours 30 min", "3 hours"], answer: "2 hours 30 min", time: { hour: 14, minute: 15 }, mode: 'digital', tier: 'clever', difficulty: 'hard', explanation: "4:45 - 2:15 = 2 hours and 30 minutes!", type: 'convert' },

    // Level 3: Roman numerals
    { id: 'c4', question: "On a Roman clock, VII means:", options: ["4", "6", "7", "9"], answer: "7", time: { hour: 7, minute: 0 }, mode: 'roman', tier: 'clever', difficulty: 'medium', explanation: "VII = V (5) + II (2) = 7!", type: 'read-time' },
    { id: 'c5', question: "What Roman numeral is 9?", options: ["XI", "IX", "IV", "VI"], answer: "IX", time: { hour: 9, minute: 0 }, mode: 'roman', tier: 'clever', difficulty: 'medium', explanation: "IX = 10 - 1 = 9 (the I before X means subtract)", type: 'read-time' },

    // Level 4: Second hand
    { id: 'c6', question: "How many seconds in 2 minutes?", options: ["60", "100", "120", "200"], answer: "120", time: { hour: 12, minute: 2 }, mode: 'digital', tier: 'clever', difficulty: 'easy', explanation: "60 seconds × 2 minutes = 120 seconds!", type: 'convert' },
  ],

  master: [
    // Level 1: Time zones basics
    { id: 'm1', question: "London is UTC+0. New York is UTC-5. If London is 15:00, what time is New York?", options: ["10:00", "20:00", "15:00", "12:00"], answer: "10:00", time: { hour: 10, minute: 0 }, mode: 'digital', tier: 'master', difficulty: 'medium', explanation: "15:00 - 5 hours = 10:00 in New York!", type: 'timezone' },

    // Level 2: Half-hour offsets
    { id: 'm2', question: "India is UTC+5:30. If London is 12:00, what's the time in Delhi?", options: ["17:00", "17:30", "18:00", "6:30"], answer: "17:30", time: { hour: 17, minute: 30 }, mode: 'digital', tier: 'master', difficulty: 'hard', explanation: "12:00 + 5:30 = 17:30 in India!", type: 'timezone' },

    // Level 3: DST concepts
    { id: 'm3', question: "In Spring, clocks 'Spring Forward'. This means:", options: ["Lose 1 hour", "Gain 1 hour", "Stay same", "Lose 30 min"], answer: "Lose 1 hour", time: { hour: 3, minute: 0 }, mode: 'analog', tier: 'master', difficulty: 'medium', explanation: "Spring Forward: 2 AM becomes 3 AM. We 'lose' an hour of sleep!", type: 'dst' },
    { id: 'm4', question: "Which country does NOT use DST?", options: ["USA", "UK", "Japan", "Australia"], answer: "Japan", time: { hour: 12, minute: 0 }, mode: 'digital', tier: 'master', difficulty: 'hard', explanation: "Japan, China, India and most equatorial countries don't use DST!", type: 'dst' },

    // Level 4: Cross-date calculations
    { id: 'm5', question: "It's Monday 23:00 in London. What day is it in Sydney (UTC+11)?", options: ["Monday", "Tuesday", "Sunday", "Wednesday"], answer: "Tuesday", time: { hour: 10, minute: 0 }, mode: 'digital', tier: 'master', difficulty: 'hard', explanation: "23:00 + 11 hours = 10:00 next day = Tuesday in Sydney!", type: 'timezone' },

    // Level 5: Real-world scenarios
    { id: 'm6', question: "Your flight departs Tokyo (UTC+9) at 14:00 and flies for 12 hours to London (UTC+0). What local time do you land?", options: ["02:00", "17:00", "14:00", "05:00"], answer: "17:00", time: { hour: 17, minute: 0 }, mode: 'digital', tier: 'master', difficulty: 'hard', explanation: "14:00 Tokyo = 05:00 UTC. +12 hours flight = 17:00 UTC = 17:00 London!", type: 'timezone' },
  ],
};

// Learning milestones for each tier
export const LEARNING_MILESTONES = {
  baby: [
    "🌟 Recognize day vs. night",
    "🌟 Find numbers 1-12 on clock",
    "🌟 Read o'clock times",
    "🌟 Identify the hour hand",
  ],
  little: [
    "⭐ Understand 60 minutes = 1 hour",
    "⭐ Read half-past times (:30)",
    "⭐ Read quarter times (:15, :45)",
    "⭐ Count by 5s on clock",
    "⭐ Match analog to digital",
  ],
  clever: [
    "💫 Convert 12h to 24h time",
    "💫 Calculate elapsed time",
    "💫 Read Roman numeral clocks",
    "💫 Use the second hand",
    "💫 Understand AM/PM",
  ],
  master: [
    "🏆 Understand UTC and time zones",
    "🏆 Convert between cities",
    "🏆 Explain Daylight Saving Time",
    "🏆 Handle half-hour offsets",
    "🏆 Solve real-world time problems",
  ],
};

// Export curriculum summary
export const CURRICULUM_SUMMARY = {
  totalTiers: 4,
  ageRange: "3-15 years",
  totalLessons: 26, // 6+6+6+8
  totalExercises: "60+",
  concepts: [
    "Day/Night cycle",
    "Hour reading",
    "Minute reading",
    "Second hand",
    "Digital time",
    "24-hour format",
    "Roman numerals",
    "Time zones",
    "UTC",
    "Daylight Saving Time",
    "World clock",
  ],
  assessmentTypes: [
    "Read analog time",
    "Read digital time",
    "Convert formats",
    "Calculate duration",
    "Timezone conversion",
    "DST prediction",
    "Expert guessing mode",
  ],
};

