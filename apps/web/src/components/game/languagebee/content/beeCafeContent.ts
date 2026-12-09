// @languagebee-mode
/**
 * LanguageBee — Bee Café scenario CONTENT catalog (Phase 2, DATA layer).
 *
 * Catalog-driven roleplay copy for the pure `engine/beeCafe.ts`. A scenario is
 * picked from `SCENARIO_CATALOG` by four axes (BEE_CAFE_ADAPTIVE_SPEC §7):
 *   - context     — Café / School / Birthday party / … (open, data-driven)
 *   - CEFR tier    — the pack's level; the selector serves the best fit ≤ the
 *                    child's current level
 *   - age band     — packs declare the bands they're written for
 *   - language pair — target phrases + support narration, authored per pack
 *
 * Two language axes per beat:
 *   - the NARRATION (prompt + reactions) is in the child's SUPPORT language;
 *   - the PHRASE the child says is in the TARGET language they're learning.
 *
 * Authored target+support languages: English & Spanish (`ContentLang`). When no
 * pack matches the requested target language `buildBeeCafeScenario` returns null
 * so the UI can show a friendly "coming soon" — never a broken/empty scene.
 * Support-language narration falls back to English when the support language has
 * no authored copy yet (narration only — the child still practises the target).
 *
 * Pure data + pure selector/builder. No React, no storage, no `Date`/random.
 *
 * ⚠️ HOW TO ADD A SCENARIO (Café variant, School, Birthday, …):
 *   1. Author a `ScenarioPack` below (context, cefr tier, ageBands, languages,
 *      beats). Keep trailing beats droppable — the engine trims from the END to
 *      fit the attention-span cap (§17 / SPEC §5).
 *   2. Add it to `SCENARIO_CATALOG`. No engine or selector change is needed.
 */
import type { AgeBand, CEFRLevel, MistakeType, TargetLanguage } from '@pequemente/shared/types/languagebee';
import { CEFR_LEVELS_ORDER } from '../types/languageBeeLanguage';
import type { BeeCafeScenario, ChoiceWarmth } from '../engine/beeCafe';

/** Languages this content is authored in (both target phrases and narration). */
export type ContentLang = 'en' | 'es';

const SUPPORTED: readonly ContentLang[] = ['en', 'es'] as const;

/**
 * Scenario context id — open, data-driven (NOT a closed union, §24). New
 * contexts are pure catalog additions. The constants below are the seeded set.
 */
export type ScenarioContextId = string;

export const SCENARIO_CONTEXT = {
  cafe: 'cafe',
  school: 'school',
  birthday: 'birthday',
} as const;

/**
 * An off-target choice outcome, authored as pure data. When present, the engine
 * treats the choice as a kind miss: it offers one gentle retry, then plants a
 * Mistake-Garden signal of `mistakeType` (Commandment #4 — never a red "wrong").
 * Absent ⇒ the choice is on-target. Authored by the outer content AI.
 */
interface ChoiceContentOutcome {
  readonly kind: 'off-target';
  readonly mistakeType: MistakeType;
  /** Support-language gentle repair narration shown in place of the warmth reaction. */
  readonly repair: Record<ContentLang, string>;
}

interface ChoiceContent {
  readonly id: string;
  readonly conceptId: string;
  readonly warmth: ChoiceWarmth;
  /** Target-language phrase the child says. */
  readonly phrase: Record<ContentLang, string>;
  /** Off-target marker — absent for the goal-fit choices the outer AI also authors. */
  readonly outcome?: ChoiceContentOutcome;
}

interface BeatContent {
  readonly id: string;
  /** Support-language situation narration. */
  readonly prompt: Record<ContentLang, string>;
  /** Support-language café reaction per warmth (all kind — no dead-ends). */
  readonly reactions: Record<ChoiceWarmth, Record<ContentLang, string>>;
  readonly choices: readonly ChoiceContent[];
}

/**
 * One authored scenario pack: a context, at a CEFR tier, for a set of age bands
 * and language pairs. The unit the selector chooses between.
 */
export interface ScenarioPack {
  readonly id: string;
  readonly context: ScenarioContextId;
  /** CEFR tier this pack targets — also its availability floor. */
  readonly cefr: CEFRLevel;
  /** Age bands this pack is written for (eligibility filter). */
  readonly ageBands: readonly AgeBand[];
  /** Target/support languages this pack is authored in. */
  readonly languages: readonly ContentLang[];
  readonly beats: readonly BeatContent[];
}

const ALL_BANDS: readonly AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'] as const;

/** Starter scene: Bee orders a warm cocoa — greet → order → customize → thank. */
const CAFE_ORDER_A1: ScenarioPack = {
  id: 'cafe-order',
  context: SCENARIO_CONTEXT.cafe,
  cefr: 'A1',
  ageBands: ALL_BANDS,
  languages: SUPPORTED,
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
        { id: 'order-warm', conceptId: 'cafe-order', warmth: 'warm', phrase: { en: "I'd like a cocoa, please!", es: '¡Me gustaría un cacao, por favor!' } },
        { id: 'order-neutral', conceptId: 'cafe-order', warmth: 'neutral', phrase: { en: 'A cocoa.', es: 'Un cacao.' } },
        { id: 'order-shy', conceptId: 'cafe-order', warmth: 'shy', phrase: { en: 'Maybe… a cocoa?', es: '¿Quizás… un cacao?' } },
        {
          id: 'order-juice',
          conceptId: 'cafe-order-wrong-item',
          warmth: 'shy',
          phrase: { en: 'I want a juice, please.', es: 'Quiero un zumo, por favor.' },
          outcome: {
            kind: 'off-target',
            mistakeType: 'comprehension',
            repair: {
              en: 'Bee peeks at the warm drinks. Today Bee dreams of a cozy cocoa — you can try again or keep it.',
              es: 'Bee mira las bebidas calientes. Hoy Bee sueña con un cacao calentito. Puedes intentarlo otra vez o quedarte con esto.',
            },
          },
        },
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

/** Age bands A2 content targets — never 3–5 (A2 is above the pre-reader band). */
const A2_BANDS: readonly AgeBand[] = ['6-7', '8-10', '11-13', '14-18'] as const;

/**
 * Café Order A2 (Spain Spanish): the A1 café story scaled up — Bee greets, orders
 * a warm drink WITH one polite adjustment, confirms it back, then thanks & leaves.
 * Beats: greet → order → confirm → thank. Same `context: 'cafe'` family as the A1
 * pack; the selector serves this to a child whose level has reached A2 (BEE_CAFE
 * §7). One authored off-target lives in the `order` beat (Commandment #4 repair).
 *
 * NOTE: the approved authoring JSON carried per-beat `intent` + choices only; the
 * support-language `prompt` narration and per-warmth `reactions` below are authored
 * here to satisfy the BeatContent shape, in the same kind, shame-free A1 voice.
 */
const CAFE_ORDER_A2: ScenarioPack = {
  id: 'cafe-order-a2',
  context: SCENARIO_CONTEXT.cafe,
  cefr: 'A2',
  ageBands: A2_BANDS,
  languages: SUPPORTED,
  beats: [
    {
      id: 'greet',
      prompt: {
        en: 'Bee steps into a cozy little café in Spain. The barista looks up and smiles. What does Bee say first?',
        es: 'Bee entra en un acogedor café en España. El camarero levanta la vista y sonríe. ¿Qué dice Bee primero?',
      },
      reactions: {
        warm: {
          en: "The barista smiles warmly. 'Good morning! Lovely to see you!'",
          es: "El camarero sonríe con cariño. '¡Buenos días! ¡Qué alegría verte!'",
        },
        neutral: {
          en: "'Good morning!' the barista nods.",
          es: "'¡Buenos días!' asiente el camarero.",
        },
        shy: {
          en: "'Take your time — good morning to you!' the barista says gently.",
          es: "'Tranquilo, ¡buenos días a ti también!' dice el camarero con calma.",
        },
      },
      choices: [
        { id: 'greet-warm', conceptId: 'cafe-greet', warmth: 'warm', phrase: { en: 'Good morning! How are you?', es: '¡Buenos días! ¿Qué tal?' } },
        { id: 'greet-neutral', conceptId: 'cafe-greet', warmth: 'neutral', phrase: { en: 'Hello.', es: 'Hola.' } },
        { id: 'greet-shy', conceptId: 'cafe-greet', warmth: 'shy', phrase: { en: 'Um… good morning.', es: 'Eh… buenos días.' } },
      ],
    },
    {
      id: 'order',
      prompt: {
        en: "The barista asks, 'What would you like today?' Bee wants a warm cocoa, just the way Bee likes it.",
        es: 'El camarero pregunta: «¿Qué te gustaría hoy?» Bee quiere un cacao caliente, como a Bee le gusta.',
      },
      reactions: {
        warm: {
          en: "'A small cocoa with warm milk — perfect!' the barista smiles.",
          es: "'Un cacao pequeño con leche caliente, ¡perfecto!' sonríe el camarero.",
        },
        neutral: {
          en: "'A small cocoa, got it,' the barista notes it down.",
          es: "'Un cacao pequeño, perfecto,' lo apunta el camarero.",
        },
        shy: {
          en: "'A small cocoa, not too sweet — great choice!' the barista reassures Bee.",
          es: "'Un cacao pequeño, con poco azúcar, ¡buena elección!' anima el camarero a Bee.",
        },
      },
      choices: [
        { id: 'order-warm', conceptId: 'cafe-order', warmth: 'warm', phrase: { en: 'A small cocoa with extra warm milk, please!', es: 'Un cacao pequeño con leche caliente, ¡por favor!' } },
        { id: 'order-neutral', conceptId: 'cafe-order', warmth: 'neutral', phrase: { en: 'A small cocoa with less sugar, please.', es: 'Un cacao pequeño con menos azúcar, por favor.' } },
        { id: 'order-shy', conceptId: 'cafe-order', warmth: 'shy', phrase: { en: 'Um… a small cocoa, not too sweet?', es: 'Eh… ¿un cacao pequeño, con poco azúcar?' } },
        {
          id: 'order-iced-lemonade',
          conceptId: 'cafe-order-wrong-item',
          warmth: 'shy',
          phrase: { en: 'An iced lemonade, please.', es: 'Una limonada con hielo, por favor.' },
          outcome: {
            kind: 'off-target',
            mistakeType: 'comprehension',
            repair: {
              en: 'Bee feels a little cold today and is dreaming of a warm cocoa. You can try again or keep it.',
              es: 'Bee tiene un poco de frío hoy y sueña con un cacao caliente. Puedes intentarlo otra vez o quedarte con esto.',
            },
          },
        },
      ],
    },
    {
      id: 'confirm',
      prompt: {
        en: "The barista repeats the order: 'A small cocoa with warm milk, yes?' Bee checks it's right.",
        es: 'El camarero repite el pedido: «Un cacao pequeño con leche caliente, ¿verdad?» Bee comprueba que está bien.',
      },
      reactions: {
        warm: {
          en: "'Wonderful! It'll be ready soon!' the barista beams.",
          es: "'¡Estupendo! ¡Estará listo enseguida!' sonríe el camarero.",
        },
        neutral: {
          en: "'Great, coming up,' the barista nods.",
          es: "'Genial, marchando,' asiente el camarero.",
        },
        shy: {
          en: "'Perfect — just a moment,' the barista says kindly.",
          es: "'Perfecto, un momentito,' dice el camarero con cariño.",
        },
      },
      choices: [
        { id: 'confirm-warm', conceptId: 'cafe-confirm', warmth: 'warm', phrase: { en: "Yes, that's perfect, thank you!", es: 'Sí, perfecto, ¡gracias!' } },
        { id: 'confirm-neutral', conceptId: 'cafe-confirm', warmth: 'neutral', phrase: { en: "Yes, that's right.", es: 'Sí, eso es.' } },
        { id: 'confirm-shy', conceptId: 'cafe-confirm', warmth: 'shy', phrase: { en: "Um… yes, that's it.", es: 'Eh… sí, eso mismo.' } },
      ],
    },
    {
      id: 'thank',
      prompt: {
        en: 'The cocoa is ready and smells delicious. The barista hands it to Bee.',
        es: 'El cacao está listo y huele de maravilla. El camarero se lo da a Bee.',
      },
      reactions: {
        warm: {
          en: "'You're so welcome! See you soon, Bee!' the barista waves.",
          es: "'¡De nada! ¡Hasta pronto, Bee!' se despide el camarero.",
        },
        neutral: {
          en: "'You're welcome! Enjoy,' the barista smiles.",
          es: "'¡De nada! Que aproveche,' sonríe el camarero.",
        },
        shy: {
          en: "'Of course — enjoy your cocoa!' the barista says warmly.",
          es: "'Claro, ¡que disfrutes tu cacao!' dice el camarero con cariño.",
        },
      },
      choices: [
        { id: 'thank-warm', conceptId: 'cafe-thanks', warmth: 'warm', phrase: { en: 'Thank you so much! Goodbye!', es: '¡Muchas gracias! ¡Hasta luego!' } },
        { id: 'thank-neutral', conceptId: 'cafe-thanks', warmth: 'neutral', phrase: { en: 'Thank you. Goodbye.', es: 'Gracias. Hasta luego.' } },
        { id: 'thank-shy', conceptId: 'cafe-thanks', warmth: 'shy', phrase: { en: '…thank you. Bye.', es: '…gracias. Hasta luego.' } },
      ],
    },
  ],
};

/**
 * Café Order B1: the café family's top tier. Bee greets, orders with a small
 * adjustment, confirms, thanks, then handles a small real-world choice
 * (here vs. takeaway). Five beats; the trailing beats trim for younger bands.
 * Spanish keeps the café-family convention "el camarero" (EN: "barista").
 */
const CAFE_ORDER_B1: ScenarioPack = {
  id: 'cafe-order-b1',
  context: SCENARIO_CONTEXT.cafe,
  cefr: 'B1',
  ageBands: A2_BANDS,
  languages: SUPPORTED,
  beats: [
    {
      id: 'greet',
      prompt: {
        en: 'Bee enters a warm café in Spain.',
        es: 'Bee entra en una cafetería acogedora en España.',
      },
      reactions: {
        warm: { en: 'The barista smiles at Bee.', es: 'El camarero sonríe a Bee.' },
        neutral: { en: 'The barista is ready to listen.', es: 'El camarero está listo para escuchar.' },
        shy: { en: 'The barista waits kindly.', es: 'El camarero espera con amabilidad.' },
      },
      choices: [
        { id: 'greet-warm', conceptId: 'cafe-greet', warmth: 'warm', phrase: { en: 'Good morning! How are you today?', es: '¡Buenos días! ¿Qué tal hoy?' } },
        { id: 'greet-neutral', conceptId: 'cafe-greet', warmth: 'neutral', phrase: { en: 'Good morning.', es: 'Buenos días.' } },
        { id: 'greet-shy', conceptId: 'cafe-greet', warmth: 'shy', phrase: { en: 'Hi… good morning.', es: 'Hola… buenos días.' } },
      ],
    },
    {
      id: 'order',
      prompt: {
        en: 'Bee wants a warm drink for the table.',
        es: 'Bee quiere una bebida caliente para la mesa.',
      },
      reactions: {
        warm: { en: 'The barista writes the order.', es: 'El camarero apunta el pedido.' },
        neutral: { en: 'The café feels calm.', es: 'La cafetería está tranquila.' },
        shy: { en: 'Bee speaks softly and clearly.', es: 'Bee habla bajito y claro.' },
      },
      choices: [
        { id: 'order-warm', conceptId: 'cafe-order', warmth: 'warm', phrase: { en: 'I would like a warm cacao, please, but with little sugar.', es: 'Quisiera un cacao caliente, por favor, pero con poco azúcar.' } },
        { id: 'order-neutral', conceptId: 'cafe-order', warmth: 'neutral', phrase: { en: 'A warm cacao with little sugar, please.', es: 'Un cacao caliente con poco azúcar, por favor.' } },
        { id: 'order-shy', conceptId: 'cafe-order', warmth: 'shy', phrase: { en: 'A cacao, please… with little sugar.', es: 'Un cacao, por favor… con poco azúcar.' } },
      ],
    },
    {
      id: 'confirm',
      prompt: {
        en: 'The barista repeats the order.',
        es: 'El camarero repite el pedido.',
      },
      reactions: {
        warm: { en: 'The order is clear.', es: 'El pedido queda claro.' },
        neutral: { en: 'The barista checks the cup.', es: 'El camarero revisa la taza.' },
        shy: { en: 'Bee nods gently.', es: 'Bee asiente con calma.' },
      },
      choices: [
        { id: 'confirm-warm', conceptId: 'cafe-confirm', warmth: 'warm', phrase: { en: 'Yes, that is right. Thank you.', es: 'Sí, eso está bien. Gracias.' } },
        { id: 'confirm-neutral', conceptId: 'cafe-confirm', warmth: 'neutral', phrase: { en: 'Yes, a warm cacao with little sugar.', es: 'Sí, un cacao caliente con poco azúcar.' } },
        { id: 'confirm-shy', conceptId: 'cafe-confirm', warmth: 'shy', phrase: { en: "Yes… that's it.", es: 'Sí… eso es.' } },
      ],
    },
    {
      id: 'thank',
      prompt: {
        en: 'Bee wants to be polite.',
        es: 'Bee quiere ser amable.',
      },
      reactions: {
        warm: { en: 'The barista feels happy to help.', es: 'El camarero se alegra de ayudar.' },
        neutral: { en: 'The barista prepares the cacao.', es: 'El camarero prepara el cacao.' },
        shy: { en: 'Bee smiles softly.', es: 'Bee sonríe con suavidad.' },
      },
      choices: [
        { id: 'thank-warm', conceptId: 'cafe-thanks', warmth: 'warm', phrase: { en: 'Thank you very much. It smells great.', es: 'Muchas gracias. Huele genial.' } },
        { id: 'thank-neutral', conceptId: 'cafe-thanks', warmth: 'neutral', phrase: { en: 'Thank you.', es: 'Gracias.' } },
        { id: 'thank-shy', conceptId: 'cafe-thanks', warmth: 'shy', phrase: { en: 'Thanks… it looks nice.', es: 'Gracias… tiene buena pinta.' } },
      ],
    },
    {
      id: 'small-problem',
      prompt: {
        en: 'The barista asks if Bee wants it here or takeaway.',
        es: 'El camarero pregunta si Bee lo quiere para tomar aquí o para llevar.',
      },
      reactions: {
        warm: { en: 'The barista waits with the cup.', es: 'El camarero espera con la taza.' },
        neutral: { en: 'Bee looks at the table.', es: 'Bee mira la mesa.' },
        shy: { en: 'Bee thinks for a moment.', es: 'Bee piensa un momento.' },
      },
      choices: [
        { id: 'small-problem-warm', conceptId: 'cafe-small-problem', warmth: 'warm', phrase: { en: 'For here, please, because I will sit with my friend.', es: 'Para tomar aquí, por favor, porque voy a sentarme con mi amigo.' } },
        { id: 'small-problem-neutral', conceptId: 'cafe-small-problem', warmth: 'neutral', phrase: { en: 'For here, please.', es: 'Para tomar aquí, por favor.' } },
        { id: 'small-problem-shy', conceptId: 'cafe-small-problem', warmth: 'shy', phrase: { en: 'Here, please… at the table.', es: 'Aquí, por favor… en la mesa.' } },
        {
          id: 'small-problem-large',
          conceptId: 'cafe-small-problem-wrong-item',
          warmth: 'neutral',
          phrase: { en: 'A large cacao, please.', es: 'Un cacao grande, por favor.' },
          outcome: {
            kind: 'off-target',
            mistakeType: 'comprehension',
            repair: {
              en: 'The barista is asking where Bee will drink it. You can try again or keep it.',
              es: 'El camarero pregunta dónde tomará Bee el cacao. Puedes probar otra vez o seguir.',
            },
          },
        },
      ],
    },
  ],
};

/**
 * School Day A1: Bee needs a pencil and asks a classmate for help.
 * Beats: ask → receive → thank. The trailing thank-you beat is droppable so the
 * scene stays coherent when `cappedBeats` trims for the 3–5 / 5–7 bands.
 */
const SCHOOL_PENCIL_A1: ScenarioPack = {
  id: 'school-pencil',
  context: SCENARIO_CONTEXT.school,
  cefr: 'A1',
  ageBands: ALL_BANDS,
  languages: SUPPORTED,
  beats: [
    {
      id: 'ask',
      prompt: {
        en: "It's drawing time but Bee has no pencil. A friendly classmate sits nearby. What does Bee say?",
        es: 'Es hora de dibujar, pero Bee no tiene lápiz. Un compañero amable está al lado. ¿Qué dice Bee?',
      },
      reactions: {
        warm: {
          en: "'Of course! Here you go!' the classmate smiles and reaches into their pencil case.",
          es: "'¡Claro! ¡Toma!' sonríe el compañero y busca en su estuche.",
        },
        neutral: {
          en: "'Sure, one second.' the classmate looks for a spare pencil.",
          es: "'Vale, un momento.' el compañero busca un lápiz de sobra.",
        },
        shy: {
          en: "'No worries, take your time — here's a pencil.' the classmate says kindly.",
          es: "'Tranquilo, sin prisa, aquí tienes un lápiz.' dice el compañero con cariño.",
        },
      },
      choices: [
        { id: 'ask-warm', conceptId: 'school-pencil-ask', warmth: 'warm', phrase: { en: 'Do you have a pencil, please?', es: '¿Tienes un lápiz, por favor?' } },
        { id: 'ask-neutral', conceptId: 'school-pencil-ask', warmth: 'neutral', phrase: { en: 'I need a pencil.', es: 'Necesito un lápiz.' } },
        { id: 'ask-shy', conceptId: 'school-pencil-ask', warmth: 'shy', phrase: { en: 'Um… a pencil?', es: 'Eh… ¿un lápiz?' } },
        {
          id: 'ask-eraser',
          conceptId: 'school-pencil-wrong-item',
          warmth: 'neutral',
          phrase: { en: 'Do you have an eraser, please?', es: '¿Tienes una goma, por favor?' },
          outcome: {
            kind: 'off-target',
            mistakeType: 'comprehension',
            repair: {
              en: 'Bee needs a pencil for drawing today. You can try again or keep it.',
              es: 'Bee necesita un lápiz para dibujar hoy. Puedes probar otra vez o seguir.',
            },
          },
        },
      ],
    },
    {
      id: 'receive',
      prompt: {
        en: 'The classmate holds out a bright yellow pencil for Bee to take.',
        es: 'El compañero le ofrece a Bee un lápiz amarillo y brillante.',
      },
      reactions: {
        warm: {
          en: "'Anytime! We help each other here.' the classmate beams.",
          es: "'¡Cuando quieras! Aquí nos ayudamos.' sonríe el compañero.",
        },
        neutral: {
          en: "'There you go.' the classmate nods.",
          es: "'Ahí tienes.' asiente el compañero.",
        },
        shy: {
          en: "'It's okay — happy to share.' the classmate says gently.",
          es: "'No pasa nada, me alegra compartir.' dice el compañero con calma.",
        },
      },
      choices: [
        { id: 'receive-warm', conceptId: 'school-pencil-take', warmth: 'warm', phrase: { en: 'You are so kind!', es: '¡Eres muy amable!' } },
        { id: 'receive-neutral', conceptId: 'school-pencil-take', warmth: 'neutral', phrase: { en: 'Great, thanks.', es: 'Genial, gracias.' } },
        { id: 'receive-shy', conceptId: 'school-pencil-take', warmth: 'shy', phrase: { en: 'Oh… okay.', es: 'Ah… vale.' } },
      ],
    },
    {
      id: 'thank',
      prompt: {
        en: 'Bee has the pencil now and is ready to draw. What does Bee say to the classmate?',
        es: 'Ahora Bee tiene el lápiz y está listo para dibujar. ¿Qué le dice al compañero?',
      },
      reactions: {
        warm: {
          en: "'You're welcome! Have fun drawing!' the classmate waves.",
          es: "'¡De nada! ¡Que te diviertas dibujando!' se despide el compañero.",
        },
        neutral: {
          en: "'You're welcome.' the classmate smiles.",
          es: "'De nada.' sonríe el compañero.",
        },
        shy: {
          en: "'Of course — enjoy!' the classmate says warmly.",
          es: "'Claro, ¡que lo disfrutes!' dice el compañero con cariño.",
        },
      },
      choices: [
        { id: 'thank-warm', conceptId: 'school-thanks', warmth: 'warm', phrase: { en: 'Thank you very much!', es: '¡Muchas gracias!' } },
        { id: 'thank-neutral', conceptId: 'school-thanks', warmth: 'neutral', phrase: { en: 'Thanks.', es: 'Gracias.' } },
        { id: 'thank-shy', conceptId: 'school-thanks', warmth: 'shy', phrase: { en: '…thank you.', es: '…gracias.' } },
      ],
    },
  ],
};

/**
 * Birthday Party A1: Bee greets the birthday friend and gives a little gift.
 * Beats: greet → give gift → thank-for-having-me. The trailing beat is droppable
 * so trimming for younger bands keeps the scene coherent.
 */
const BIRTHDAY_GIFT_A1: ScenarioPack = {
  id: 'birthday-gift',
  context: SCENARIO_CONTEXT.birthday,
  cefr: 'A1',
  ageBands: ALL_BANDS,
  languages: SUPPORTED,
  beats: [
    {
      id: 'greet',
      prompt: {
        en: "Bee arrives at Mia's birthday party. There are balloons everywhere and Mia runs over smiling. What does Bee say?",
        es: 'Bee llega a la fiesta de cumpleaños de Mía. Hay globos por todas partes y Mía se acerca sonriendo. ¿Qué dice Bee?',
      },
      reactions: {
        warm: {
          en: "'Thank you, Bee! I'm so happy you came!' Mia gives a big hug.",
          es: "'¡Gracias, Bee! ¡Qué feliz me hace que vinieras!' Mía le da un gran abrazo.",
        },
        neutral: {
          en: "'Thanks for coming!' Mia smiles.",
          es: "'¡Gracias por venir!' sonríe Mía.",
        },
        shy: {
          en: "'Aw, thank you! Come on in.' Mia says kindly.",
          es: "'¡Ay, gracias! Pasa, pasa.' dice Mía con cariño.",
        },
      },
      choices: [
        { id: 'greet-warm', conceptId: 'birthday-greet', warmth: 'warm', phrase: { en: 'Happy birthday!', es: '¡Feliz cumpleaños!' } },
        { id: 'greet-neutral', conceptId: 'birthday-greet', warmth: 'neutral', phrase: { en: 'Happy birthday, Mia.', es: 'Feliz cumpleaños, Mía.' } },
        { id: 'greet-shy', conceptId: 'birthday-greet', warmth: 'shy', phrase: { en: 'Um… happy birthday.', es: 'Eh… feliz cumpleaños.' } },
      ],
    },
    {
      id: 'gift',
      prompt: {
        en: 'Bee is holding a little wrapped present. Bee holds it out for Mia.',
        es: 'Bee lleva un pequeño regalo envuelto. Bee se lo ofrece a Mía.',
      },
      reactions: {
        warm: {
          en: "'For me? Thank you so much, Bee!' Mia's eyes light up.",
          es: "'¿Para mí? ¡Muchas gracias, Bee!' a Mía le brillan los ojos.",
        },
        neutral: {
          en: "'Oh, thank you!' Mia takes the gift.",
          es: "'¡Oh, gracias!' Mía toma el regalo.",
        },
        shy: {
          en: "'That's so sweet, thank you.' Mia says softly.",
          es: "'Qué detalle, gracias.' dice Mía en voz bajita.",
        },
      },
      choices: [
        { id: 'gift-warm', conceptId: 'birthday-gift', warmth: 'warm', phrase: { en: 'This is for you!', es: '¡Esto es para ti!' } },
        { id: 'gift-neutral', conceptId: 'birthday-gift', warmth: 'neutral', phrase: { en: 'This is for you.', es: 'Esto es para ti.' } },
        { id: 'gift-shy', conceptId: 'birthday-gift', warmth: 'shy', phrase: { en: 'Um… for you.', es: 'Eh… para ti.' } },
      ],
    },
    {
      id: 'thank',
      prompt: {
        en: 'Mia invites Bee to join the games and cake. What does Bee say?',
        es: 'Mía invita a Bee a los juegos y a la tarta. ¿Qué dice Bee?',
      },
      reactions: {
        warm: {
          en: "'Yay! Let's play together!' Mia cheers.",
          es: "'¡Bien! ¡Vamos a jugar juntos!' anima Mía.",
        },
        neutral: {
          en: "'Great, let's go!' Mia smiles.",
          es: "'¡Genial, vamos!' sonríe Mía.",
        },
        shy: {
          en: "'No rush — come whenever you like!' Mia says warmly.",
          es: "'Sin prisa, ¡ven cuando quieras!' dice Mía con cariño.",
        },
      },
      choices: [
        { id: 'thank-warm', conceptId: 'birthday-thanks', warmth: 'warm', phrase: { en: 'Thank you for inviting me!', es: '¡Gracias por invitarme!' } },
        { id: 'thank-neutral', conceptId: 'birthday-thanks', warmth: 'neutral', phrase: { en: 'Thanks!', es: '¡Gracias!' } },
        { id: 'thank-shy', conceptId: 'birthday-thanks', warmth: 'shy', phrase: { en: '…thank you.', es: '…gracias.' } },
      ],
    },
  ],
};

/** The authored scenario catalog. Add packs here to grow the experience. */
export const SCENARIO_CATALOG: readonly ScenarioPack[] = [
  CAFE_ORDER_A1,
  CAFE_ORDER_A2,
  CAFE_ORDER_B1,
  SCHOOL_PENCIL_A1,
  BIRTHDAY_GIFT_A1,
];

function asContentLang(lang: string): ContentLang | null {
  return SUPPORTED.includes(lang as ContentLang) ? (lang as ContentLang) : null;
}

function cefrRank(level: CEFRLevel): number {
  return CEFR_LEVELS_ORDER.indexOf(level);
}

/** True when at least one playable Bee Café pack exists for this target language. */
export function hasBeeCafeContent(targetLanguage: string): boolean {
  const target = asContentLang(targetLanguage);
  return target !== null && SCENARIO_CATALOG.some((pack) => pack.languages.includes(target));
}

/** Axes the selector narrows the catalog by. All optional — sensible defaults. */
export interface BeeCafeSelectOptions {
  /** Child's current CEFR level. The selector serves the best pack ≤ this. */
  readonly cefrLevel?: CEFRLevel;
  /** Child's age band — packs not written for it are excluded. */
  readonly ageBand?: AgeBand;
  /** Preferred context (Café / School / Birthday …). Falls back gracefully. */
  readonly context?: ScenarioContextId;
}

/**
 * Pick the best-fit scenario pack for a target language and the given axes.
 *
 * Filter: authored for the target language, CEFR tier ≤ the child's level, and
 * written for the child's age band. From the survivors, prefer the requested
 * context (falling back to all if none match), then the HIGHEST CEFR tier within
 * reach (the closest appropriate challenge); ties resolve to the first authored
 * pack (deterministic — no randomness). Returns null when nothing fits.
 */
export function selectScenarioPack(
  target: ContentLang,
  options: BeeCafeSelectOptions = {},
): ScenarioPack | null {
  const { cefrLevel, ageBand, context } = options;
  const ceiling = cefrLevel ? cefrRank(cefrLevel) : Number.POSITIVE_INFINITY;

  const candidates = SCENARIO_CATALOG.filter(
    (pack) =>
      pack.languages.includes(target) &&
      cefrRank(pack.cefr) <= ceiling &&
      (ageBand === undefined || pack.ageBands.includes(ageBand)),
  );
  if (candidates.length === 0) return null;

  const inContext = context ? candidates.filter((pack) => pack.context === context) : [];
  const pool = inContext.length > 0 ? inContext : candidates;

  return pool.reduce((best, pack) => (cefrRank(pack.cefr) > cefrRank(best.cefr) ? pack : best));
}

/** Materialize an authored pack into an engine-ready, localized scenario.
 *  Exported as the pure inverse of pack selection so the content→engine mapping
 *  (including authored off-target outcomes) is unit-testable without the catalog. */
export function toScenario(
  pack: ScenarioPack,
  target: ContentLang,
  support: ContentLang,
  targetLanguage: TargetLanguage,
): BeeCafeScenario {
  return {
    id: pack.id,
    context: pack.context,
    targetLanguage,
    minCefr: pack.cefr,
    beats: pack.beats.map((beat) => ({
      id: beat.id,
      prompt: beat.prompt[support],
      choices: beat.choices.map((choice) => ({
        id: choice.id,
        conceptId: choice.conceptId,
        warmth: choice.warmth,
        phrase: choice.phrase[target],
        ...(choice.outcome
          ? {
              outcome: {
                kind: 'off-target' as const,
                mistakeType: choice.outcome.mistakeType,
                repair: choice.outcome.repair[support],
              },
            }
          : {}),
      })),
      consequenceByWarmth: {
        warm: { warmth: 'warm', reaction: beat.reactions.warm[support] },
        neutral: { warmth: 'neutral', reaction: beat.reactions.neutral[support] },
        shy: { warmth: 'shy', reaction: beat.reactions.shy[support] },
      },
    })),
  };
}

/**
 * Resolve the best-fit Bee Café scenario for the active session languages and
 * (optionally) the child's CEFR level, age band, and preferred context.
 *
 * Returns null when no pack is authored for the target language yet (UI shows a
 * friendly "coming soon"). Narration falls back to English when the support
 * language is not yet authored.
 */
export function buildBeeCafeScenario(
  targetLanguage: string,
  supportLanguage: string,
  options: BeeCafeSelectOptions = {},
): BeeCafeScenario | null {
  const target = asContentLang(targetLanguage);
  if (!target) return null;
  const support = asContentLang(supportLanguage) ?? 'en';

  const pack = selectScenarioPack(target, options);
  if (!pack) return null;

  return toScenario(pack, target, support, targetLanguage as TargetLanguage);
}
