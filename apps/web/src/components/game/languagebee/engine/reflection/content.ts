// @languagebee-mode
/**
 * LanguageBee — Reflection prompt content (MODULE-OWNED).
 *
 * All copy is LocalizedString (en + hi + es + fr) per MODULE_BIBLE i18n rules.
 * Copy is shame-free and informational: it celebrates reflecting, never judges.
 * Word-learning framed: prompts are about HOW the child remembered/figured out
 * words, not about being right or wrong.
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import { tField } from '@pequemente/shared/types/localizedString';
import type { ReflectionMode, ReflectionOption } from './types';

interface RawOption {
  readonly id: string;
  readonly emoji: string;
  readonly label: LocalizedString;
}

interface ReflectionContentPack {
  readonly title: LocalizedString;
  readonly subtitle: LocalizedString;
  readonly celebrate: LocalizedString;
  readonly skipLabel: LocalizedString;
  readonly doneLabel: LocalizedString;
  /** Selectable options (empty for 'text' mode). */
  readonly options: readonly RawOption[];
  /** Placeholder for 'text' mode only. */
  readonly placeholder?: LocalizedString;
}

const CONTENT: Record<ReflectionMode, ReflectionContentPack> = {
  // ── 3-5: proto-metacognition, tap-a-face. No "why". ────────────────────────
  confidence: {
    title: { en: 'How did that feel?', hi: 'कैसा लगा?', es: '¿Cómo se sintió?', fr: "C'était comment ?" },
    subtitle: { en: 'Tap the face that matches!', hi: 'जो चेहरा मिलता है उसे छुओ!', es: '¡Toca la cara que coincida!', fr: 'Touche le visage qui correspond !' },
    celebrate: { en: 'Knowing how you feel helps you learn! 🧠✨', hi: 'कैसा लगा यह जानना सीखने में मदद करता है! 🧠✨', es: '¡Saber cómo te sientes ayuda a aprender! 🧠✨', fr: "Savoir ce que tu ressens t'aide à apprendre ! 🧠✨" },
    skipLabel: { en: 'Next →', hi: 'आगे →', es: 'Siguiente →', fr: 'Suivant →' },
    doneLabel: { en: 'Done! ✓', hi: 'हो गया! ✓', es: '¡Listo! ✓', fr: 'Terminé ! ✓' },
    options: [
      { id: 'easy', emoji: '😊', label: { en: 'Easy!', hi: 'आसान!', es: '¡Fácil!', fr: 'Facile !' } },
      { id: 'thinking', emoji: '🤔', label: { en: 'I had to think!', hi: 'सोचना पड़ा!', es: '¡Tuve que pensar!', fr: "J'ai dû réfléchir !" } },
      { id: 'tricky', emoji: '😅', label: { en: 'That was tricky!', hi: 'मुश्किल था!', es: '¡Fue difícil!', fr: "C'était délicat !" } },
    ],
  },

  // ── 5-7: binary metacognition. Both answers celebrated. ────────────────────
  'know-guess': {
    title: { en: 'Did you know or guess?', hi: 'तुम्हें पता था या अंदाज़ा लगाया?', es: '¿Lo sabías o adivinaste?', fr: 'Tu savais ou tu as deviné ?' },
    subtitle: { en: "It's okay either way! Both help your brain grow.", hi: 'दोनों सही हैं! दोनों से दिमाग बढ़ता है।', es: '¡Ambos están bien! Los dos ayudan a tu cerebro.', fr: 'Les deux sont bien ! Les deux aident ton cerveau.' },
    celebrate: { en: 'Knowing HOW you got it makes your brain stronger! 💪', hi: 'कैसे हल किया यह जानना दिमाग को और मज़बूत बनाता है! 💪', es: '¡Saber CÓMO lo hiciste hace tu cerebro más fuerte! 💪', fr: "Savoir COMMENT tu as trouvé rend ton cerveau plus fort ! 💪" },
    skipLabel: { en: 'Next →', hi: 'आगे →', es: 'Siguiente →', fr: 'Suivant →' },
    doneLabel: { en: 'Done! ✓', hi: 'हो गया! ✓', es: '¡Listo! ✓', fr: 'Terminé ! ✓' },
    options: [
      { id: 'knew', emoji: '💡', label: { en: 'I knew it!', hi: 'मुझे पता था!', es: '¡Lo sabía!', fr: 'Je le savais !' } },
      { id: 'guessed', emoji: '🎯', label: { en: 'I guessed — and it worked!', hi: 'मैंने अंदाज़ा लगाया — और काम कर गया!', es: '¡Adiviné y funcionó!', fr: "J'ai deviné — et ça a marché !" } },
      { id: 'figured', emoji: '🔍', label: { en: 'I figured it out', hi: 'मैंने हल किया', es: 'Lo resolví', fr: "J'ai trouvé" } },
    ],
  },

  // ── 8-10: strategy awareness. How did you remember the word? ───────────────
  strategy: {
    title: { en: 'How did you remember the words?', hi: 'तुमने शब्द कैसे याद रखे?', es: '¿Cómo recordaste las palabras?', fr: 'Comment as-tu retenu les mots ?' },
    subtitle: { en: 'Knowing your strategy helps you learn faster.', hi: 'अपनी रणनीति जानना तेज़ी से सीखने में मदद करता है।', es: 'Conocer tu estrategia te ayuda a aprender más rápido.', fr: 'Connaître ta stratégie aide à apprendre plus vite.' },
    celebrate: { en: 'Great thinking! Knowing your strategy makes you stronger! 💪', hi: 'बढ़िया सोच! अपनी रणनीति जानना तुम्हें मज़बूत बनाता है! 💪', es: '¡Buen pensamiento! ¡Conocer tu estrategia te hace más fuerte! 💪', fr: 'Bien pensé ! Connaître ta stratégie te rend plus fort ! 💪' },
    skipLabel: { en: 'Skip', hi: 'छोड़ें', es: 'Saltar', fr: 'Passer' },
    doneLabel: { en: 'Done! ✓', hi: 'हो गया! ✓', es: '¡Listo! ✓', fr: 'Terminé ! ✓' },
    options: [
      { id: 'sound', emoji: '🔊', label: { en: 'I sounded it out', hi: 'मैंने आवाज़ से पहचाना', es: 'Lo pronuncié', fr: "Je l'ai prononcé" } },
      { id: 'remember', emoji: '🧠', label: { en: 'I remembered from before', hi: 'मुझे पहले से याद था', es: 'Lo recordé de antes', fr: "Je m'en souvenais" } },
      { id: 'picture', emoji: '🖼️', label: { en: 'The picture helped', hi: 'तस्वीर से मदद मिली', es: 'La imagen me ayudó', fr: "L'image m'a aidé" } },
      { id: 'meaning', emoji: '🤔', label: { en: 'I worked out the meaning', hi: 'मैंने अर्थ निकाला', es: 'Deduje el significado', fr: "J'ai déduit le sens" } },
    ],
  },

  // ── 11-17: written reflection, increasing depth by age. ────────────────────
  text: {
    title: { en: 'What helped you remember these words?', hi: 'इन शब्दों को याद रखने में किसने मदद की?', es: '¿Qué te ayudó a recordar estas palabras?', fr: "Qu'est-ce qui t'a aidé à retenir ces mots ?" },
    subtitle: { en: 'A sentence or two is plenty.', hi: 'एक-दो वाक्य काफ़ी हैं।', es: 'Una o dos frases bastan.', fr: 'Une ou deux phrases suffisent.' },
    celebrate: { en: 'Reflecting on your learning is what experts do. 🌟', hi: 'अपनी सीख पर सोचना — यही विशेषज्ञ करते हैं। 🌟', es: 'Reflexionar sobre tu aprendizaje es lo que hacen los expertos. 🌟', fr: "Réfléchir à ton apprentissage, c'est ce que font les experts. 🌟" },
    skipLabel: { en: 'Skip', hi: 'छोड़ें', es: 'Saltar', fr: 'Passer' },
    doneLabel: { en: 'Done! ✓', hi: 'हो गया! ✓', es: '¡Listo! ✓', fr: 'Terminé ! ✓' },
    options: [],
    placeholder: { en: 'I remembered them by…', hi: 'मैंने इन्हें याद रखा…', es: 'Las recordé…', fr: 'Je les ai retenus en…' },
  },
};

export interface ResolvedReflectionContent {
  readonly title: string;
  readonly subtitle: string;
  readonly celebrate: string;
  readonly skipLabel: string;
  readonly doneLabel: string;
  readonly options: readonly ReflectionOption[];
  readonly placeholder?: string;
}

/** Resolve a reflection content pack into the active support language. */
export function resolveReflectionContent(
  mode: ReflectionMode,
  lang: string,
): ResolvedReflectionContent {
  const pack = CONTENT[mode];
  return {
    title: tField(pack.title, lang),
    subtitle: tField(pack.subtitle, lang),
    celebrate: tField(pack.celebrate, lang),
    skipLabel: tField(pack.skipLabel, lang),
    doneLabel: tField(pack.doneLabel, lang),
    options: pack.options.map(o => ({ id: o.id, emoji: o.emoji, label: tField(o.label, lang) })),
    placeholder: pack.placeholder ? tField(pack.placeholder, lang) : undefined,
  };
}
