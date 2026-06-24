// @languagebee-mode
/**
 * LanguageBee — Bee Café scenario content (Phase 2, DATA layer).
 *
 * Authored roleplay copy for the pure `engine/beeCafe.ts`. Two language axes:
 *   - the café/Bee NARRATION (prompt + reactions) is in the child's SUPPORT
 *     language (the comfort language);
 *   - the PHRASE the child says is in the TARGET language they're learning.
 *
 * Authored target+support languages: English & Spanish (`ContentLang`). For an
 * unsupported target language `buildBeeCafeScenario` returns null so the UI can
 * show a friendly "coming soon in this language" — never a broken/empty scene.
 * Support-language narration falls back to English when the support language has
 * no authored copy yet (narration only — the child still practises the target).
 *
 * Pure data + a pure builder. No React, no storage. Mirrors the `data/` content
 * pattern (localized strings resolved for the active session languages).
 */
import type { CEFRLevel, TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { BeeCafeScenario, ChoiceWarmth } from '../engine/beeCafe';

/** Languages this content is authored in (both target phrases and narration). */
export type ContentLang = 'en' | 'es';

const SUPPORTED: readonly ContentLang[] = ['en', 'es'] as const;

interface ChoiceContent {
  readonly id: string;
  readonly conceptId: string;
  readonly warmth: ChoiceWarmth;
  /** Target-language phrase the child says. */
  readonly phrase: Record<ContentLang, string>;
}

interface BeatContent {
  readonly id: string;
  /** Support-language situation narration. */
  readonly prompt: Record<ContentLang, string>;
  /** Support-language café reaction per warmth (all kind — no dead-ends). */
  readonly reactions: Record<ChoiceWarmth, Record<ContentLang, string>>;
  readonly choices: readonly ChoiceContent[];
}

interface ScenarioContent {
  readonly id: string;
  readonly theme: 'order' | 'greet' | 'travel';
  readonly minCefr: CEFRLevel;
  readonly beats: readonly BeatContent[];
}

/** Starter scene: Bee orders a warm cocoa — greet → order → customize → thank. */
const CAFE_ORDER: ScenarioContent = {
  id: 'cafe-order',
  theme: 'order',
  minCefr: 'A1',
  beats: [
    {
      id: 'greet',
      prompt: {
        en: 'Bee steps up to the cozy café counter. The barista smiles. What does Bee say first?',
        es: 'Bee llega al mostrador del acogedor café. El camarero sonríe. ¿Qué dice Bee primero?',
      },
      reactions: {
        warm: {
          en: "The barista beams. 'Good morning to you too — what a lovely greeting!'",
          es: "El camarero sonríe. '¡Buenos días a ti también, qué saludo tan bonito!'",
        },
        neutral: {
          en: "The barista nods warmly. 'Hello there!'",
          es: "El camarero asiente con cariño. '¡Hola!'",
        },
        shy: {
          en: "The barista smiles gently. 'Take your time — hello to you too!'",
          es: "El camarero sonríe con calma. 'Tranquilo, ¡hola a ti también!'",
        },
      },
      choices: [
        { id: 'greet-warm', conceptId: 'cafe-greet', warmth: 'warm', phrase: { en: 'Hello! Good morning!', es: '¡Hola! ¡Buenos días!' } },
        { id: 'greet-neutral', conceptId: 'cafe-greet', warmth: 'neutral', phrase: { en: 'Hi.', es: 'Hola.' } },
        { id: 'greet-shy', conceptId: 'cafe-greet', warmth: 'shy', phrase: { en: '…um, hello.', es: '…eh, hola.' } },
      ],
    },
    {
      id: 'order',
      prompt: {
        en: "The barista asks, 'What would you like?' Bee really wants a warm cocoa.",
        es: 'El camarero pregunta: «¿Qué te gustaría?» Bee tiene muchas ganas de un cacao caliente.',
      },
      reactions: {
        warm: {
          en: "'One cocoa, coming right up!' the barista cheers.",
          es: "'¡Un cacao, marchando!' anima el camarero.",
        },
        neutral: {
          en: "'A cocoa it is,' the barista notes it down.",
          es: "'Un cacao, perfecto,' lo apunta el camarero.",
        },
        shy: {
          en: "'A cocoa? Great choice!' the barista reassures Bee.",
          es: "'¿Un cacao? ¡Buena elección!' anima el camarero a Bee.",
        },
      },
      choices: [
        { id: 'order-warm', conceptId: 'cafe-order', warmth: 'warm', phrase: { en: "I'd like a cocoa, please!", es: 'Quiero un cacao, ¡por favor!' } },
        { id: 'order-neutral', conceptId: 'cafe-order', warmth: 'neutral', phrase: { en: 'A cocoa.', es: 'Un cacao.' } },
        { id: 'order-shy', conceptId: 'cafe-order', warmth: 'shy', phrase: { en: 'Maybe… a cocoa?', es: '¿Quizás… un cacao?' } },
      ],
    },
    {
      id: 'customize',
      prompt: {
        en: "'Would you like marshmallows on top?' Bee loves marshmallows.",
        es: '«¿Quieres nubes de azúcar encima?» A Bee le encantan las nubes.',
      },
      reactions: {
        warm: {
          en: "'Lots of marshmallows it is!' The barista piles them high.",
          es: "'¡Muchas nubes, marchando!' El camarero pone un montón.",
        },
        neutral: {
          en: "'Marshmallows added,' the barista smiles.",
          es: "'Nubes añadidas,' sonríe el camarero.",
        },
        shy: {
          en: "'A few marshmallows, just right,' the barista nods kindly.",
          es: "'Unas pocas nubes, perfecto,' asiente el camarero con cariño.",
        },
      },
      choices: [
        { id: 'customize-warm', conceptId: 'cafe-customize', warmth: 'warm', phrase: { en: 'Yes please, lots of marshmallows!', es: '¡Sí, por favor, muchas nubes!' } },
        { id: 'customize-neutral', conceptId: 'cafe-customize', warmth: 'neutral', phrase: { en: 'Yes, marshmallows.', es: 'Sí, nubes.' } },
        { id: 'customize-shy', conceptId: 'cafe-customize', warmth: 'shy', phrase: { en: 'Um, a few marshmallows?', es: 'Eh, ¿unas pocas nubes?' } },
      ],
    },
    {
      id: 'thank',
      prompt: {
        en: 'The cocoa is ready, topped with marshmallows. The barista hands it over.',
        es: 'El cacao está listo, con nubes encima. El camarero se lo da a Bee.',
      },
      reactions: {
        warm: {
          en: "'You're so welcome! Enjoy, Bee!' the barista waves.",
          es: "'¡De nada! ¡Que lo disfrutes, Bee!' se despide el camarero.",
        },
        neutral: {
          en: "'You're welcome! Enjoy.' the barista smiles.",
          es: "'¡De nada! Que aproveche,' sonríe el camarero.",
        },
        shy: {
          en: "'Of course — enjoy your cocoa!' the barista says warmly.",
          es: "'Claro, ¡que disfrutes tu cacao!' dice el camarero con cariño.",
        },
      },
      choices: [
        { id: 'thank-warm', conceptId: 'cafe-thanks', warmth: 'warm', phrase: { en: 'Thank you so much!', es: '¡Muchas gracias!' } },
        { id: 'thank-neutral', conceptId: 'cafe-thanks', warmth: 'neutral', phrase: { en: 'Thanks.', es: 'Gracias.' } },
        { id: 'thank-shy', conceptId: 'cafe-thanks', warmth: 'shy', phrase: { en: '…thank you.', es: '…gracias.' } },
      ],
    },
  ],
};

/** The authored scenes (one for now; extend by adding to this list). */
const SCENARIOS: readonly ScenarioContent[] = [CAFE_ORDER];

function asContentLang(lang: string): ContentLang | null {
  return SUPPORTED.includes(lang as ContentLang) ? (lang as ContentLang) : null;
}

/** True when a playable Bee Café scene exists for this target language. */
export function hasBeeCafeContent(targetLanguage: string): boolean {
  return asContentLang(targetLanguage) !== null;
}

/**
 * Resolve the starter Bee Café scenario for the active session languages.
 * Returns null when the target language has no authored content yet (UI shows a
 * friendly "coming soon in this language"). Narration falls back to English when
 * the support language is not yet authored.
 */
export function buildBeeCafeScenario(
  targetLanguage: string,
  supportLanguage: string,
): BeeCafeScenario | null {
  const target = asContentLang(targetLanguage);
  if (!target) return null;
  const support = asContentLang(supportLanguage) ?? 'en';
  const content = SCENARIOS[0];

  return {
    id: content.id,
    theme: content.theme,
    targetLanguage: targetLanguage as TargetLanguage,
    minCefr: content.minCefr,
    beats: content.beats.map((beat) => ({
      id: beat.id,
      prompt: beat.prompt[support],
      choices: beat.choices.map((choice) => ({
        id: choice.id,
        conceptId: choice.conceptId,
        warmth: choice.warmth,
        phrase: choice.phrase[target],
      })),
      consequenceByWarmth: {
        warm: { warmth: 'warm', reaction: beat.reactions.warm[support] },
        neutral: { warmth: 'neutral', reaction: beat.reactions.neutral[support] },
        shy: { warmth: 'shy', reaction: beat.reactions.shy[support] },
      },
    })),
  };
}
