import { AGE_BANDS } from './appConfig';

// Main skills registry (extensible)
export const MAIN_SKILLS = {
  EQ: 'EQ',
  LOGIC: 'LOGIC',
} as const;

export type MainSkillId = typeof MAIN_SKILLS[keyof typeof MAIN_SKILLS];

// Sub-skill definitions
export const EQ_SUB_SKILLS = {
  EMOTION_AWARENESS: 'EQ_EMOTION_AWARENESS',
  SELF_AWARENESS: 'EQ_SELF_AWARENESS',
  EMOTION_UNDERSTANDING: 'EQ_EMOTION_UNDERSTANDING',
  SELF_REGULATION: 'EQ_SELF_REGULATION',
  EMPATHY: 'EQ_EMPATHY',
  SOCIAL_SKILLS: 'EQ_SOCIAL_SKILLS',
  CONFLICT_RESOLUTION: 'EQ_CONFLICT_RESOLUTION',
  RELATIONSHIPS: 'EQ_RELATIONSHIPS',
  ETHICS: 'EQ_ETHICS',
  RESILIENCE: 'EQ_RESILIENCE',
} as const;

export type EQSubSkillId = typeof EQ_SUB_SKILLS[keyof typeof EQ_SUB_SKILLS];

export const LOGIC_SUB_SKILLS = {
  CLASSIFICATION: 'LOGIC_CLASSIFICATION',
  PATTERNS: 'LOGIC_PATTERNS',
  COMPARING: 'LOGIC_COMPARING',
  CAUSE_EFFECT: 'LOGIC_CAUSE_EFFECT',
  CONDITIONAL: 'LOGIC_CONDITIONAL',
  PROBLEM_SOLVING: 'LOGIC_PROBLEM_SOLVING',
  DEDUCTIVE: 'LOGIC_DEDUCTIVE',
  INDUCTIVE: 'LOGIC_INDUCTIVE',
  SYSTEMS: 'LOGIC_SYSTEMS',
  CRITICAL: 'LOGIC_CRITICAL',
  HYPOTHESIS: 'LOGIC_HYPOTHESIS',
  STRATEGIC: 'LOGIC_STRATEGIC',
  METACOGNITION: 'LOGIC_METACOGNITION',
  FORMAL: 'LOGIC_FORMAL',
} as const;

export type LogicSubSkillId = typeof LOGIC_SUB_SKILLS[keyof typeof LOGIC_SUB_SKILLS];

// Metadata for subskills
export const SUB_SKILL_DETAILS: Record<string, {
  name: string;
  description: string;
  icon?: string;
  minAge: number;
  maxAge: number;
}> = {
  [EQ_SUB_SKILLS.EMOTION_AWARENESS]: {
    name: 'Emotion Awareness',
    description: 'Identify emotions, facial expressions, emotion words',
    icon: '😊',
    minAge: 3,
    maxAge: 17,
  },
  [EQ_SUB_SKILLS.SELF_AWARENESS]: {
    name: 'Self Awareness',
    description: 'Personal feelings, triggers, strengths, identity',
    icon: '🧠',
    minAge: 3,
    maxAge: 17,
  },
  [EQ_SUB_SKILLS.EMPATHY]: {
    name: 'Empathy',
    description: 'Understanding others feelings and perspective',
    icon: '🤝',
    minAge: 3,
    maxAge: 17,
  },
  // ...additional EQ details can be added here...

  [LOGIC_SUB_SKILLS.CLASSIFICATION]: {
    name: 'Classification & Categorization',
    description: 'Sorting, grouping, hierarchies',
    icon: '📦',
    minAge: 3,
    maxAge: 17,
  },
  [LOGIC_SUB_SKILLS.PATTERNS]: {
    name: 'Patterns & Sequences',
    description: 'ABAB patterns, number patterns, rules',
    icon: '🔁',
    minAge: 3,
    maxAge: 17,
  },
  // ...additional Logic details...
};

// Helper: get sub-skills applicable for an age and main skill
export function getSubSkillsForAge(age: number, mainSkill: MainSkillId): string[] {
  const result: string[] = [];
  for (const [id, meta] of Object.entries(SUB_SKILL_DETAILS)) {
    if (meta.minAge <= age && meta.maxAge >= age) {
      if (id.startsWith('EQ_') && mainSkill === MAIN_SKILLS.EQ) result.push(id);
      if (id.startsWith('LOGIC_') && mainSkill === MAIN_SKILLS.LOGIC) result.push(id);
    }
  }
  return result;
}

export function getSubSkillDetails(id: string) {
  return SUB_SKILL_DETAILS[id];
}

export default {
  MAIN_SKILLS,
  EQ_SUB_SKILLS,
  LOGIC_SUB_SKILLS,
  SUB_SKILL_DETAILS,
  getSubSkillsForAge,
  getSubSkillDetails,
};
