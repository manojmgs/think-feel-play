// @languagebee-mode
/**
 * LanguageBee — Spanish (es-ES) cast (C4).
 *
 * DRAFT content: authored with a Spanish-trained AI from agent prompts, quality-verified,
 * pending native-teacher review. Can-do statements are paraphrased from CEFR Companion
 * Volume (2020) scales (reference names only), never verbatim descriptors.
 */
import type { Cast } from '../../types/contentCatalogue';

export const ES_CAST: Cast = {
  "targetLanguage": "es",
  "variety": "es-ES",
  "members": [
    {
      "id": "bee",
      "name": "Bee",
      "role": "friendly guide",
      "voiceAge": "adult",
      "voiceGender": "female",
      "personality": "Warm, patient and curious; offers choices without taking over.",
      "mediationRole": "Models simple rephrasing and helps the child notice what information can be shared."
    },
    {
      "id": "lucia",
      "name": "Lucía",
      "role": "classmate (9)",
      "voiceAge": "child",
      "voiceGender": "female",
      "personality": "Cheerful and imaginative; enjoys animals, drawing and playground games.",
      "mediationRole": "Creates peer conversations about shared plans, preferences and classroom activities."
    },
    {
      "id": "hugo",
      "name": "Hugo",
      "role": "Lucía's younger brother (6)",
      "voiceAge": "child",
      "voiceGender": "male",
      "personality": "Curious and playful; asks for simple explanations without being helpless.",
      "mediationRole": "Invites the child to explain familiar words and game rules more simply."
    },
    {
      "id": "abuela-pilar",
      "name": "Abuela Pilar",
      "role": "Lucía's grandmother",
      "voiceAge": "senior",
      "voiceGender": "female",
      "personality": "Kind and lively; enjoys family stories, cooking and learning new words.",
      "mediationRole": "Supports cross-language tasks involving short Spanish signs, invitations and messages."
    },
    {
      "id": "marcos",
      "name": "Marcos",
      "role": "café owner",
      "voiceAge": "adult",
      "voiceGender": "male",
      "personality": "Friendly and attentive; speaks clearly and gives children time to choose.",
      "mediationRole": "Provides everyday exchanges about snacks, quantities and simple choices."
    },
    {
      "id": "alex",
      "name": "Álex",
      "role": "Lucía's cousin (13)",
      "voiceAge": "teen",
      "voiceGender": "male",
      "personality": "Calm and creative; likes clothes, music, crafts and helping with family plans.",
      "mediationRole": "Creates natural situations for passing on messages and helping characters agree."
    }
  ]
};
