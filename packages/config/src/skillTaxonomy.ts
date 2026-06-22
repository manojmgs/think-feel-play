/**
 * SKILL TAXONOMY — Single Source of Truth
 *
 * Every skill in the platform is defined here.
 * No module may invent a skill ID outside this file.
 *
 * Per ARCHITECT.md §19 and MODULE_BIBLE §3.
 * Updated: April 10, 2026 — Added TIME QUEST skills (DURATION_REASONING,
 * MULTI_EVENT_PLANNING, LIFE_TIME_STRATEGY)
 */

// ─── SKILL PILLARS ────────────────────────────────────────────────────────────

export type SkillPillar = 'LOGIC' | 'EQ' | 'FIN' | 'LIFE' | 'TECH' | 'CIVIC';

// ─── SKILL IDS ────────────────────────────────────────────────────────────────

/**
 * Clock / Time skills — LOGIC pillar
 * Used by: clock-master, time-quest
 */
export const CLOCK_SKILLS = {
  // Core time concepts (World 1 / L0)
  TIME_CONCEPT: 'time-concept',
  TIME_SEQUENCE_BASIC: 'time-sequence-basic',     // NEW: drag-drop day ordering

  // Analog & digital reading (World 2 / L1-L5)
  ANALOG_READ: 'analog-read',
  DIGITAL_READ: 'digital-read',
  ANALOG_DIGITAL_CONVERT: 'analog-digital-convert',

  // Advanced reading (World 3 / L6-L9)
  ROMAN_READ: 'roman-read',
  SECONDS_READ: 'seconds-read',
  SECONDS_READ_ADVANCED: 'seconds-read-advanced',
  SECONDS_ELAPSED: 'seconds-elapsed',
  ELAPSED_TIME: 'elapsed-time',
  DURATION_REASONING: 'duration-reasoning',       // NEW: "How long between X and Y?"

  // Language phrases (World 2-3 / L5-L8)
  ENGLISH_PHRASE: 'english-phrase',
  HINDI_PHRASE: 'hindi-phrase',
  SPANISH_PHRASE_UNDERSTAND: 'spanish-phrase-understand',
  SPANISH_PHRASE_PRODUCE: 'spanish-phrase-produce',
  ARABIC_PHRASE: 'arabic-phrase',
  GERMAN_PHRASE: 'german-phrase',

  // Global time (World 4 / L10-L11)
  TIMEZONE_CONVERT: 'timezone-convert',
  DST_AWARENESS: 'dst-awareness',
  MULTI_EVENT_PLANNING: 'multi-event-planning',   // NEW: schedule cross-timezone events

  // Systems / life (World 5 / L12+)
  SEASONAL_PREDICT: 'seasonal-predict',
  LIFE_TIME_STRATEGY: 'life-time-strategy',       // NEW: schedule design, life timeline
} as const;

export type ClockSkillId = typeof CLOCK_SKILLS[keyof typeof CLOCK_SKILLS];

/**
 * Logic skills — LOGIC pillar
 */
export const LOGIC_SKILLS = {
  PATTERN_RECOGNITION: 'pattern-recognition',
  CAUSE_EFFECT: 'cause-effect',
  SEQUENCE_ORDERING: 'sequence-ordering',
  DEDUCTIVE_REASONING: 'deductive-reasoning',
  SYSTEMS_THINKING: 'systems-thinking',
} as const;

export type LogicSkillId = typeof LOGIC_SKILLS[keyof typeof LOGIC_SKILLS];

/**
 * EQ skills — EQ pillar
 */
export const EQ_SKILLS = {
  EMOTION_RECOGNITION: 'emotion-recognition',
  PERSPECTIVE_TAKING: 'perspective-taking',
  EMPATHY_RESPONSE: 'empathy-response',
  SELF_REGULATION: 'self-regulation',
  CONFLICT_RESOLUTION: 'conflict-resolution',
} as const;

export type EqSkillId = typeof EQ_SKILLS[keyof typeof EQ_SKILLS];

/**
 * Financial skills — FIN pillar
 */
export const FIN_SKILLS = {
  BUDGETING: 'budgeting',
  SAVING_CONCEPT: 'saving-concept',
  SPENDING_DECISIONS: 'spending-decisions',
  TRADE_OFF_REASONING: 'trade-off-reasoning',
} as const;

export type FinSkillId = typeof FIN_SKILLS[keyof typeof FIN_SKILLS];

/**
 * Life skills — LIFE pillar
 */
export const LIFE_SKILLS = {
  DAILY_ROUTINE: 'daily-routine',
  GOAL_SETTING: 'goal-setting',
  PLANNING_EXECUTION: 'planning-execution',
  SELF_CARE_HABITS: 'self-care-habits',
} as const;

export type LifeSkillId = typeof LIFE_SKILLS[keyof typeof LIFE_SKILLS];

// ─── COMBINED TYPE ────────────────────────────────────────────────────────────

export type SkillId =
  | ClockSkillId
  | LogicSkillId
  | EqSkillId
  | FinSkillId
  | LifeSkillId;

// ─── SKILL METADATA ───────────────────────────────────────────────────────────

export interface SkillDefinition {
  id: SkillId;
  pillar: SkillPillar;
  minAge: number;
  maxAge: number;
  label: { en: string; hi: string; es?: string };
  description: { en: string; hi?: string };
}

/**
 * Complete skill definitions — minAge enforced by ContentRegistry and level gates.
 */
export const SKILL_DEFINITIONS: Record<string, SkillDefinition> = {
  // ── Time Concepts ──────────────────────────────────────────────────────────
  [CLOCK_SKILLS.TIME_CONCEPT]: {
    id: CLOCK_SKILLS.TIME_CONCEPT, pillar: 'LOGIC', minAge: 3, maxAge: 17,
    label: { en: 'Time Concepts', hi: 'समय की अवधारणाएँ', es: 'Conceptos de tiempo' },
    description: { en: 'Understanding before/after, day parts, time flow', hi: 'पहले/बाद, दिन के हिस्से, समय का प्रवाह' },
  },
  [CLOCK_SKILLS.TIME_SEQUENCE_BASIC]: {
    id: CLOCK_SKILLS.TIME_SEQUENCE_BASIC, pillar: 'LOGIC', minAge: 3, maxAge: 7,
    label: { en: 'Day Sequencing', hi: 'दिन का क्रम', es: 'Secuencia del día' },
    description: { en: 'Drag-and-drop daily routines in correct order', hi: 'रोज़ की गतिविधियाँ सही क्रम में रखना' },
  },
  // ── Clock Reading ──────────────────────────────────────────────────────────
  [CLOCK_SKILLS.ANALOG_READ]: {
    id: CLOCK_SKILLS.ANALOG_READ, pillar: 'LOGIC', minAge: 3, maxAge: 17,
    label: { en: 'Analog Clock Reading', hi: 'एनालॉग घड़ी पढ़ना', es: 'Leer reloj analógico' },
    description: { en: 'Reading time from clock hands', hi: 'घड़ी के हाथों से समय पढ़ना' },
  },
  [CLOCK_SKILLS.DIGITAL_READ]: {
    id: CLOCK_SKILLS.DIGITAL_READ, pillar: 'LOGIC', minAge: 5, maxAge: 17,
    label: { en: 'Digital Clock Reading', hi: 'डिजिटल घड़ी पढ़ना', es: 'Leer reloj digital' },
    description: { en: 'Reading HH:MM digital format', hi: 'HH:MM डिजिटल फ़ॉर्मैट पढ़ना' },
  },
  [CLOCK_SKILLS.ANALOG_DIGITAL_CONVERT]: {
    id: CLOCK_SKILLS.ANALOG_DIGITAL_CONVERT, pillar: 'LOGIC', minAge: 5, maxAge: 17,
    label: { en: 'Analog ↔ Digital Conversion', hi: 'एनालॉग ↔ डिजिटल रूपांतरण' },
    description: { en: 'Converting between analog and digital formats', hi: 'दोनों फ़ॉर्मैट के बीच बदलाव' },
  },
  // ── Advanced ───────────────────────────────────────────────────────────────
  [CLOCK_SKILLS.ROMAN_READ]: {
    id: CLOCK_SKILLS.ROMAN_READ, pillar: 'LOGIC', minAge: 8, maxAge: 17,
    label: { en: 'Roman Numeral Clock', hi: 'रोमन अंक घड़ी' },
    description: { en: 'Reading analog clocks with Roman numerals', hi: 'रोमन अंकों वाली घड़ी पढ़ना' },
  },
  [CLOCK_SKILLS.SECONDS_READ]: {
    id: CLOCK_SKILLS.SECONDS_READ, pillar: 'LOGIC', minAge: 8, maxAge: 17,
    label: { en: 'Seconds Reading', hi: 'सेकंड पढ़ना' },
    description: { en: 'Reading the second hand', hi: 'सेकंड हाथ पढ़ना' },
  },
  [CLOCK_SKILLS.SECONDS_READ_ADVANCED]: {
    id: CLOCK_SKILLS.SECONDS_READ_ADVANCED, pillar: 'LOGIC', minAge: 8, maxAge: 17,
    label: { en: 'Exact Seconds', hi: 'सटीक सेकंड' },
    description: { en: 'Reading exact seconds between tick marks', hi: 'टिक मार्क के बीच सटीक सेकंड' },
  },
  [CLOCK_SKILLS.SECONDS_ELAPSED]: {
    id: CLOCK_SKILLS.SECONDS_ELAPSED, pillar: 'LOGIC', minAge: 8, maxAge: 17,
    label: { en: 'Elapsed Seconds', hi: 'बीते हुए सेकंड' },
    description: { en: 'Calculating seconds elapsed between two positions', hi: 'दो जगहों के बीच बीते सेकंड' },
  },
  [CLOCK_SKILLS.ELAPSED_TIME]: {
    id: CLOCK_SKILLS.ELAPSED_TIME, pillar: 'LOGIC', minAge: 8, maxAge: 17,
    label: { en: 'Elapsed Time', hi: 'बीता हुआ समय' },
    description: { en: 'Calculating how long between two times', hi: 'दो समयों के बीच कितना समय' },
  },
  [CLOCK_SKILLS.DURATION_REASONING]: {
    id: CLOCK_SKILLS.DURATION_REASONING, pillar: 'LOGIC', minAge: 8, maxAge: 17,
    label: { en: 'Duration Reasoning', hi: 'अवधि की सोच', es: 'Razonamiento de duración' },
    description: { en: 'Multi-step "How long between X and Y?" problems', hi: 'X से Y के बीच कितना समय — बहु-चरण समस्याएँ' },
  },
  // ── Language Phrases ───────────────────────────────────────────────────────
  [CLOCK_SKILLS.SPANISH_PHRASE_UNDERSTAND]: {
    id: CLOCK_SKILLS.SPANISH_PHRASE_UNDERSTAND, pillar: 'LIFE', minAge: 5, maxAge: 17,
    label: { en: 'Spanish Time Phrases (Understand)', hi: 'स्पेनिश समय वाक्यांश (समझना)', es: 'Frases horarias en español (comprender)' },
    description: { en: 'Understanding spoken Spanish time phrases', hi: 'स्पेनिश समय वाक्यांश समझना' },
  },
  [CLOCK_SKILLS.SPANISH_PHRASE_PRODUCE]: {
    id: CLOCK_SKILLS.SPANISH_PHRASE_PRODUCE, pillar: 'LIFE', minAge: 8, maxAge: 17,
    label: { en: 'Spanish Time Phrases (Produce)', hi: 'स्पेनिश समय वाक्यांश (बोलना)', es: 'Frases horarias en español (producir)' },
    description: { en: 'Producing correct Spanish time phrases', hi: 'सही स्पेनिश समय वाक्यांश बनाना' },
  },
  [CLOCK_SKILLS.ENGLISH_PHRASE]: {
    id: CLOCK_SKILLS.ENGLISH_PHRASE, pillar: 'LIFE', minAge: 3, maxAge: 17,
    label: { en: 'English Time Phrases', hi: 'अंग्रेज़ी समय वाक्यांश' },
    description: { en: 'Quarter past, half past, quarter to', hi: 'सवा, साढ़े, पौने' },
  },
  [CLOCK_SKILLS.HINDI_PHRASE]: {
    id: CLOCK_SKILLS.HINDI_PHRASE, pillar: 'LIFE', minAge: 3, maxAge: 17,
    label: { en: 'Hindi Time Phrases', hi: 'हिंदी समय वाक्यांश' },
    description: { en: 'सवा, साढ़े, पौने, बज रहे हैं', hi: 'समय के हिंदी वाक्यांश' },
  },
  // ── Global Time ───────────────────────────────────────────────────────────
  [CLOCK_SKILLS.TIMEZONE_CONVERT]: {
    id: CLOCK_SKILLS.TIMEZONE_CONVERT, pillar: 'LOGIC', minAge: 11, maxAge: 17,
    label: { en: 'Timezone Conversion', hi: 'समय क्षेत्र रूपांतरण', es: 'Conversión de zona horaria' },
    description: { en: 'UTC offset calculations for global cities', hi: 'वैश्विक शहरों के लिए UTC ऑफ़सेट गणना' },
  },
  [CLOCK_SKILLS.DST_AWARENESS]: {
    id: CLOCK_SKILLS.DST_AWARENESS, pillar: 'LOGIC', minAge: 11, maxAge: 17,
    label: { en: 'Daylight Saving Time', hi: 'डेलाइट सेविंग टाइम', es: 'Horario de verano' },
    description: { en: 'Spring Forward / Fall Back, hemisphere awareness', hi: 'बसंत आगे / पतझड़ पीछे, गोलार्ध जागरूकता' },
  },
  [CLOCK_SKILLS.MULTI_EVENT_PLANNING]: {
    id: CLOCK_SKILLS.MULTI_EVENT_PLANNING, pillar: 'LIFE', minAge: 11, maxAge: 17,
    label: { en: 'Multi-Event Planning', hi: 'बहु-घटना योजना', es: 'Planificación de múltiples eventos' },
    description: { en: 'Scheduling events across multiple timezones simultaneously', hi: 'एक साथ कई समय क्षेत्रों में घटनाओं की योजना' },
  },
  [CLOCK_SKILLS.SEASONAL_PREDICT]: {
    id: CLOCK_SKILLS.SEASONAL_PREDICT, pillar: 'LOGIC', minAge: 14, maxAge: 17,
    label: { en: 'Seasonal Time Prediction', hi: 'मौसमी समय अनुमान' },
    description: { en: 'Cross-hemisphere DST + timezone flight problems', hi: 'पार-गोलार्ध DST + समय क्षेत्र उड़ान समस्याएँ' },
  },
  [CLOCK_SKILLS.LIFE_TIME_STRATEGY]: {
    id: CLOCK_SKILLS.LIFE_TIME_STRATEGY, pillar: 'LIFE', minAge: 14, maxAge: 17,
    label: { en: 'Life Time Strategy', hi: 'जीवन समय रणनीति', es: 'Estrategia de tiempo de vida' },
    description: { en: 'Designing schedules, optimizing time systems, life timeline exploration', hi: 'शेड्यूल डिज़ाइन, समय प्रणाली अनुकूलन, जीवन समयरेखा खोज' },
  },
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/** Get all skills for a given pillar. */
export function getSkillsByPillar(pillar: SkillPillar): SkillDefinition[] {
  return Object.values(SKILL_DEFINITIONS).filter((s) => s.pillar === pillar);
}

/** Get skills accessible for a given age. */
export function getSkillsForAge(age: number): SkillDefinition[] {
  return Object.values(SKILL_DEFINITIONS).filter(
    (s) => age >= s.minAge && age <= s.maxAge,
  );
}

/** Check if a skill ID is valid (exists in taxonomy). */
export function isValidSkillId(id: string): id is SkillId {
  return id in SKILL_DEFINITIONS;
}

