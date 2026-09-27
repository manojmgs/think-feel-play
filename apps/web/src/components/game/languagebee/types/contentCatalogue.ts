// @languagebee-mode
/**
 * LanguageBee — fixed cast per target language (C4) and the can-do catalogue
 * per target language (C2/C3). Content data, reviewed like task packs.
 */
import type { AgeBand, CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { LanguageSkill } from './skillEvidence';

/** The guide character present in every cast. */
export const GUIDE_CHARACTER_ID = 'bee';

export type VoiceAge = 'child' | 'teen' | 'adult' | 'senior';

export interface CastMember {
  /** Stable id used as `speakerId` in audio scripts, e.g. 'bee', 'lucia'. */
  readonly id: string;
  readonly name: string;
  /** Short role, e.g. "classmate (9)", "grandmother". */
  readonly role: string;
  readonly voiceAge: VoiceAge;
  readonly voiceGender: 'female' | 'male';
  /** Personality note for authors and voice casting (not shown to children). */
  readonly personality: string;
  /** How this character is used in mediation tasks (e.g. "younger sibling who needs things explained"). */
  readonly mediationRole?: string;
  /** Build-time ElevenLabs voice id; assigned in voice casting, never needed at runtime. */
  readonly voiceId?: string;
}

export interface Cast {
  readonly targetLanguage: string;
  /** Voice variety for all speakers, e.g. 'es-ES' (D14b). */
  readonly variety: string;
  readonly members: readonly CastMember[];
}

export interface CanDoStatement {
  /** `${targetLanguage}.${level lower-case}.${skill}.${slug}`, e.g. 'es.a1.listening.instructions'. */
  readonly id: string;
  readonly skill: LanguageSkill;
  readonly level: CEFRLevel;
  readonly ageBands: readonly AgeBand[];
  /** Child-facing "I can…" in the target language ("Puedo…"). */
  readonly childTarget: string;
  /** Child-facing "I can…" in every support language except the target. */
  readonly childSupport: LocalizedString;
  /** Parent/teacher-facing description in every support language. */
  readonly parent: LocalizedString;
  /** CEFR scale this is based on (reference only — paraphrased, never verbatim). */
  readonly cefrScale: string;
  /** Optional Plan Curricular del Instituto Cervantes reference (syllabus backbone, C6). */
  readonly pcicRef?: string;
}

export interface CanDoCatalogue {
  readonly targetLanguage: string;
  readonly version: number;
  readonly statements: readonly CanDoStatement[];
}
